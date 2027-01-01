import { injectable, inject } from 'inversify';

import c from '@/lib/loggers/console/ConsoleLogger';
import { PagerParams, SearchFormFields, TYPES } from '@/core/types';
import SessionUser from '../models/dto/SessionUser';
import type IRepository from '@/lib/repositories/IRepository';
import PrepaidPackage from '../models/domain/PrepaidPackage';
import type IPrepaidPackageService from './contracts/IPrepaidPackageService';
import { and, asc, desc, eq, gte, inList, like, lte, type AnyCondition } from '@/lib/transformers/types';
import { CustomError } from '@/lib/errors';
import Customer from '../models/domain/Customer';
import PrepaidEntity from '../models/entity/PrepaidEntity';
import { HttpStatusCode } from '@/core/constants';
import type { IDatabaseClient } from '@/lib/db/IDatabase';
import PrepaidPackagePayment from '../models/domain/PrepaidPackagePayment';
import Reservation from '../models/domain/Reservation';
import type { TransactionType } from '@/core/db/mysql/MySqlDatabase';
import { configTable, customerTable, packagePaymentTable, packageUsageTable, prepaidPackageTable, prepaidTable, reservationCustomerTable, reservationTable } from '@/core/orms/drizzle/mysql/schema';
import { and as drizzleAnd, count as drizzleCount, desc as drizzleDesc, eq as drizzleEq, inArray as drizzleInArray, like as drizzleLike, or as drizzleOr, sql, sum as drizzleSum } from 'drizzle-orm';
import { alias } from 'drizzle-orm/mysql-core';
import type { PrepaidPackageCustomerSummary, PrepaidPackageUsageHistory } from './contracts/IPrepaidPackageService';

const getPackageStatus = (daysUsed: number, noOfDays: number): PrepaidPackage['packageStatus'] =>
    daysUsed === 0 ? 'New' : daysUsed >= noOfDays ? 'Finished' : 'In Use';

const getPaymentStatus = (balance: number): PrepaidPackage['paymentStatus'] =>
    balance === 0 ? 'Paid' : 'Unpaid';


@injectable()
export default class PrepaidPackageService implements IPrepaidPackageService {

    constructor(
        @inject(TYPES.ICustomerRepository) private customerRepository: IRepository<Customer>,
        @inject(TYPES.IPrepaidRepository) private prepaidRepository: IRepository<PrepaidEntity>,
        @inject(TYPES.IPrepaidPackageRepository) private prepaidPackageRepository: IRepository<PrepaidPackage>,
        @inject(TYPES.IDatabase) private readonly dbClient: IDatabaseClient<any>
    ) {

    }

    async createPackageUsage(reservation: Reservation, sessionUser: SessionUser, tx: TransactionType): Promise<void> {
        c.fs('PrepaidPackageService > createPackageUsage');

        if (!reservation.prepaidCode?.trim()) {
            c.fe('Prepaid code not provided. Existing the function.');
            return;
        }

        if (reservation.reservationType !== 'MEMBER') {
            c.fe('Only member reservations can use prepaid packages.');
            return;
        }

        if (!reservation.prepaidPackage) {
            throw new CustomError('Prepaid package type is required to use a prepaid package.');
        }
        if (!reservation.id) throw new CustomError('Reservation id is required to create package usage.');

        const checkInDate = reservation.checkInDate;
        const checkOutDate = reservation.checkOutDate;
        if (!(checkInDate instanceof Date) || Number.isNaN(checkInDate.getTime()) ||
            !(checkOutDate instanceof Date) || Number.isNaN(checkOutDate.getTime()) ||
            checkOutDate < checkInDate) {
            throw new CustomError('Valid reservation dates are required to use a prepaid package.');
        }

        const days = Number(reservation.noOfDays);
        const pax = Number(reservation.noOfGuests);
        if (!Number.isInteger(days) || days <= 0 || !Number.isInteger(pax) || pax <= 0) {
            throw new CustomError('Positive reservation days and guest count are required to use a prepaid package.');
        }
        const totalDaysToDeduct = days * pax;

        const customers = await tx.select({ customerId: reservationCustomerTable.customerId })
            .from(reservationCustomerTable)
            .where(drizzleEq(reservationCustomerTable.reservationId, reservation.id));
        const customerIds = [...new Set(customers.map(({ customerId }) => customerId))].sort();
        if (customerIds.length === 0) {
            throw new CustomError('At least one reservation customer is required to use a prepaid package.');
        }

        const [prepaidPackage] = await tx.select().from(prepaidPackageTable)
            .where(drizzleEq(prepaidPackageTable.id, reservation.prepaidCode.trim()))
            .for('update');
        if (!prepaidPackage) throw new CustomError('Prepaid package not found.');

        const [prepaid] = await tx.select().from(prepaidTable)
            .where(drizzleEq(prepaidTable.value, reservation.prepaidPackage));
        if (!prepaid) throw new CustomError('Prepaid package type not found.');
        if (prepaidPackage.prepaidPackageTypeId !== prepaid.id) {
            throw new CustomError('Prepaid code and prepaid package type mismatched.');
        }

        const effectiveEndDate = new Date(prepaidPackage.effectiveEndDate);
        if (Number.isNaN(effectiveEndDate.getTime()) || effectiveEndDate < checkOutDate) {
            throw new CustomError('Prepaid package expires before the reservation check-out date.');
        }

        const packageDays = Number(prepaidPackage.noOfDays);
        const daysUsed = Number(prepaidPackage.daysUsed ?? 0);
        if (!Number.isInteger(packageDays) || packageDays <= 0 || !Number.isInteger(daysUsed) || daysUsed < 0 || daysUsed > packageDays) {
            throw new CustomError('Prepaid package has an invalid day balance.');
        }
        if (packageDays - daysUsed < totalDaysToDeduct) {
            throw new CustomError(`Insufficient total prepaid package days. Required: ${totalDaysToDeduct}, Available: ${Math.max(0, packageDays - daysUsed)}.`);
        }

        const daysPerCustomer = Math.floor(totalDaysToDeduct / customerIds.length);
        let remainingDays = totalDaysToDeduct % customerIds.length;
        const usageRecords = customerIds.map((customerId) => {
            const usageDays = daysPerCustomer + (remainingDays-- > 0 ? 1 : 0);
            return {
                reservationId: reservation.id,
                customerId,
                prepaidPackageId: prepaidPackage.id,
                startDate: checkInDate,
                endDate: checkOutDate,
                days: usageDays,
                createdBy: sessionUser.id,
                updatedBy: sessionUser.id
            };
        }).filter(({ days: usageDays }) => usageDays > 0);

        const updatedDaysUsed = daysUsed + totalDaysToDeduct;
        await tx.update(prepaidPackageTable)
            .set({
                daysUsed: sql`${prepaidPackageTable.daysUsed} + ${totalDaysToDeduct}`,
                packageStatus: sql<string>`CASE
                    WHEN ${prepaidPackageTable.daysUsed} + ${totalDaysToDeduct} <= 0 THEN 'New'
                    WHEN ${prepaidPackageTable.daysUsed} + ${totalDaysToDeduct} >= ${prepaidPackageTable.noOfDays} THEN 'Finished'
                    ELSE 'In Use'
                END`,
                updatedAtUTC: new Date(),
                updatedBy: sessionUser.id
            })
            .where(drizzleEq(prepaidPackageTable.id, prepaidPackage.id));

        if (usageRecords.length > 0) await tx.insert(packageUsageTable).values(usageRecords);
        c.d(`Created package usage for ${usageRecords.length} customer(s), ${updatedDaysUsed} total days used`);
        c.fe('PrepaidPackageService > createPackageUsage');
    }

    async cancelPackageUsage(reservation: Reservation, sessionUser: SessionUser, tx: TransactionType): Promise<void> {
        this.clearPackageUsage(reservation, sessionUser, tx);
        return;
        
        c.fs('PrepaidPackageService > cancelPackageUsage');
        if (!reservation.id) throw new CustomError('Reservation is required to restore prepaid package usage.');

        const usages = await tx.select().from(packageUsageTable)
            .where(drizzleEq(packageUsageTable.reservationId, reservation.id));
        if (usages.length === 0) {
            c.fe('PrepaidPackageService > cancelPackageUsage');
            return;
        }

        const prepaidPackageId = usages[0].prepaidPackageId;
        const daysToRestore = usages.reduce((total, usage) => total + Number(usage.days), 0);
        const [prepaidPackage] = await tx.select().from(prepaidPackageTable)
            .where(drizzleEq(prepaidPackageTable.id, prepaidPackageId));
        if (!prepaidPackage) throw new CustomError('Prepaid package for reservation usage was not found.');

        const restoredDaysUsed = Number(prepaidPackage.daysUsed) - daysToRestore;
        await tx.update(prepaidPackageTable)
            .set({
                daysUsed: restoredDaysUsed,
                packageStatus: getPackageStatus(restoredDaysUsed, Number(prepaidPackage.noOfDays)),
                updatedAtUTC: new Date(),
                updatedBy: sessionUser.id
            })
            .where(drizzleEq(prepaidPackageTable.id, prepaidPackageId));
        c.fe('PrepaidPackageService > cancelPackageUsage');
    }

    async clearPackageUsage(reservation: Reservation, sessionUser: SessionUser, tx: TransactionType): Promise<void> {
        c.fs('PrepaidPackageService > clearPackageUsage');
        if (!reservation.id) throw new CustomError('Reservation is required to clear prepaid package usage.');

        const usages = await tx.select().from(packageUsageTable)
            .where(drizzleEq(packageUsageTable.reservationId, reservation.id));
        if (usages.length === 0) {
            c.fe('PrepaidPackageService > clearPackageUsage');
            return;
        }

        const prepaidPackageId = usages[0].prepaidPackageId;
        let daysToRestore = 0;
        for (const usage of usages) {
            const usageDays = Number(usage.days);
            if (usage.prepaidPackageId !== prepaidPackageId || !Number.isInteger(usageDays) || usageDays <= 0) {
                throw new CustomError('Reservation has invalid prepaid package usage history.');
            }
            daysToRestore += usageDays;
        }

        const [prepaidPackage] = await tx.select().from(prepaidPackageTable)
            .where(drizzleEq(prepaidPackageTable.id, prepaidPackageId))
            .for('update');
        if (!prepaidPackage) throw new CustomError('Prepaid package for reservation usage was not found.');

        const noOfDays = Number(prepaidPackage.noOfDays);
        const daysUsed = Number(prepaidPackage.daysUsed);
        if (!Number.isInteger(noOfDays) || noOfDays <= 0 || !Number.isInteger(daysUsed) ||
            daysUsed < daysToRestore || daysUsed > noOfDays) {
            throw new CustomError('Prepaid package has an invalid day balance for usage restoration.');
        }

        const restoredDaysUsed = daysUsed - daysToRestore;
        await tx.update(prepaidPackageTable)
            .set({
                daysUsed: restoredDaysUsed,
                packageStatus: getPackageStatus(restoredDaysUsed, noOfDays),
                updatedAtUTC: new Date(),
                updatedBy: sessionUser.id
            })
            .where(drizzleEq(prepaidPackageTable.id, prepaidPackageId));
        await tx.delete(packageUsageTable)
            .where(drizzleEq(packageUsageTable.reservationId, reservation.id));
        c.fe('PrepaidPackageService > clearPackageUsage');
    }

    async updatePackageUsage(reservation: Reservation, sessionUser: SessionUser, tx: TransactionType): Promise<void> {
        c.fs('PrepaidPackageService > updatePackageUsage');
        if (reservation.reservationStatus === 'CCL') {
            await this.cancelPackageUsage(reservation, sessionUser, tx);
            c.fe('PrepaidPackageService > updatePackageUsage');
            return;
        }

        if (!reservation.id) throw new CustomError('Reservation id is required to update package usage.');
        if (reservation.reservationType !== 'MEMBER' || !reservation.prepaidCode?.trim() || !reservation.prepaidPackage) {
            await this.clearPackageUsage(reservation, sessionUser, tx);
            c.fe('PrepaidPackageService > updatePackageUsage');
            return;
        }

        await this.clearPackageUsage(reservation, sessionUser, tx);
        await this.createPackageUsage(reservation, sessionUser, tx);
        c.fe('PrepaidPackageService > updatePackageUsage');
    }


    async prepaidPackageCreate(prepaidPackage: PrepaidPackage, sessionUser: SessionUser): Promise<PrepaidPackage> {
        c.fs('PrepaidPackageService > prepaidPackageCreate');
        c.d(prepaidPackage);

        if (!sessionUser?.id) throw new CustomError('Invalid session user.');
        if (!prepaidPackage?.customerId) throw new CustomError('Customer is required.');
        if (!prepaidPackage?.prepaidPackageTypeId) throw new CustomError('Prepaid package type is required.');

        const customer = await this.customerRepository.findById(prepaidPackage.customerId);
        if (!customer) throw new CustomError('Customer not found.');

        const packageType = await this.prepaidRepository.findById(prepaidPackage.prepaidPackageTypeId);
        if (!packageType) throw new CustomError('Prepaid package type not found.');

        prepaidPackage.paidAmount = 0;
        prepaidPackage.balance = Number(prepaidPackage.price ?? 0) - prepaidPackage.paidAmount;
        prepaidPackage.paymentStatus = getPaymentStatus(prepaidPackage.balance);
        prepaidPackage.packageStatus = getPackageStatus(Number(prepaidPackage.daysUsed ?? 0), Number(prepaidPackage.noOfDays ?? 0));
        prepaidPackage.createdAtUTC = new Date();
        prepaidPackage.createdBy = sessionUser.id;
        prepaidPackage.updatedAtUTC = new Date();
        prepaidPackage.updatedBy = sessionUser.id;

        const created = await this.prepaidPackageRepository.create(prepaidPackage);
        c.fe('PrepaidPackageService > prepaidPackageCreate');
        return created;
    }


    async prepaidPackageUpdate(id: string, prepaidPackage: PrepaidPackage, sessionUser: SessionUser): Promise<PrepaidPackage> {
        c.fs('PrepaidPackageService > prepaidPackageUpdate');
        c.d(prepaidPackage);

        if (!sessionUser?.id) throw new CustomError('Invalid session user.');
        const existingPackage = await this.prepaidPackageRepository.findById(id);
        if (!existingPackage) {
            throw new CustomError('Prepaid package not found.', HttpStatusCode.NotFound);
        }

        if (!prepaidPackage?.customerId) throw new CustomError('Customer is required.');
        if (!prepaidPackage?.prepaidPackageTypeId) throw new CustomError('Prepaid package type is required.');

        const customer = await this.customerRepository.findById(prepaidPackage.customerId);
        if (!customer) throw new CustomError('Customer not found.');

        const packageType = await this.prepaidRepository.findById(prepaidPackage.prepaidPackageTypeId);
        if (!packageType) throw new CustomError('Prepaid package type not found.');

        prepaidPackage.id = id;
        const [paymentTotal] = await this.dbClient.db.select({ total: drizzleSum(packagePaymentTable.amount) })
            .from(packagePaymentTable)
            .where(drizzleEq(packagePaymentTable.prepaidPackageId, id));
        prepaidPackage.paidAmount = Number(paymentTotal?.total ?? 0);
        prepaidPackage.balance = Number(prepaidPackage.price ?? 0) - prepaidPackage.paidAmount;
        prepaidPackage.paymentStatus = getPaymentStatus(prepaidPackage.balance);
        prepaidPackage.daysUsed = Number(existingPackage.daysUsed ?? 0);
        prepaidPackage.packageStatus = getPackageStatus(prepaidPackage.daysUsed, Number(prepaidPackage.noOfDays ?? 0));
        prepaidPackage.updatedAtUTC = new Date();
        prepaidPackage.updatedBy = sessionUser.id;

        await this.prepaidPackageRepository.update(id, prepaidPackage);
        c.fe('PrepaidPackageService > prepaidPackageUpdate');
        return prepaidPackage;
    }


    async prepaidPackageFindMany(pagerParams: PagerParams, sessionUser: SessionUser, searchFormFields: SearchFormFields = {}): Promise<[PrepaidPackage[], number]> {
        c.fs('PrepaidPackageService > prepaidPackageFindMany');
        c.d(pagerParams);
        c.d(sessionUser);

        const pageIndex = pagerParams.pageIndex ?? 1;
        const pageSize = pagerParams.pageSize ?? 10;
        const offset = (pageIndex - 1) * pageSize;

        const conditions: AnyCondition[] = [];

        if (searchFormFields.searchId) {
            conditions.push(like('prepaidPackage.id', `%${searchFormFields.searchId}%`));
        }
        if (searchFormFields.searchCustomerName) {
            const customerPattern = `%${searchFormFields.searchCustomerName}%`;
            const matchedCustomers = await this.dbClient.db.select({ id: customerTable.id })
                .from(customerTable)
                .where(drizzleOr(drizzleLike(customerTable.name, customerPattern), drizzleLike(customerTable.englishName, customerPattern)));

            if (matchedCustomers.length === 0) {
                c.fe('PrepaidPackageService > prepaidPackageFindMany');
                return [[], 0];
            }
            conditions.push(inList('prepaidPackage.customerId', matchedCustomers.map(x => x.id)));
        }
        if (searchFormFields.searchPrepaidPackageTypeId) {
            conditions.push(eq('prepaidPackage.prepaidPackageTypeId', searchFormFields.searchPrepaidPackageTypeId));
        }
        if (searchFormFields.searchPaymentStatus) {
            conditions.push(eq('prepaidPackage.paymentStatus', searchFormFields.searchPaymentStatus));
        }
        if (searchFormFields.searchPackageStatus) {
            conditions.push(eq('prepaidPackage.packageStatus', searchFormFields.searchPackageStatus));
        }
        if (searchFormFields.searchRemark) {
            conditions.push(like('prepaidPackage.remark', `%${searchFormFields.searchRemark}%`));
        }
        if (searchFormFields.searchEffectiveFrom) {
            conditions.push(gte('prepaidPackage.effectiveStartDate', new Date(`${searchFormFields.searchEffectiveFrom} 00:00:00.000`)));
        }
        if (searchFormFields.searchEffectiveUntil) {
            conditions.push(lte('prepaidPackage.effectiveEndDate', new Date(`${searchFormFields.searchEffectiveUntil} 00:00:00.000`)));
        }

        const [packages, total] = await this.prepaidPackageRepository.findMany(
            and(...conditions),
            desc('prepaidPackage.createdAtUTC'),
            offset,
            pageSize
        );

        if (packages.length > 0) {
            const customerIds = Array.from(new Set(packages.map(x => x.customerId).filter(Boolean)));
            const packageTypeIds = Array.from(new Set(packages.map(x => x.prepaidPackageTypeId).filter(Boolean)));

            const [customers] = customerIds.length > 0
                ? await this.customerRepository.findMany(inList('id', customerIds))
                : [[], 0];

            const [packageTypes] = packageTypeIds.length > 0
                ? await this.prepaidRepository.findMany(inList('id', packageTypeIds))
                : [[], 0];

            const paymentTotals = await this.dbClient.db.select({
                prepaidPackageId: packagePaymentTable.prepaidPackageId,
                total: drizzleSum(packagePaymentTable.amount)
            })
                .from(packagePaymentTable)
                .where(drizzleInArray(packagePaymentTable.prepaidPackageId, packages.map(item => item.id)))
                .groupBy(packagePaymentTable.prepaidPackageId);

            const customerMap = new Map(customers.map(x => [x.id, x]));
            const packageTypeMap = new Map(packageTypes.map(x => [x.id, x]));
            const paymentTotalMap = new Map<string, number>();
            paymentTotals.forEach(item => paymentTotalMap.set(item.prepaidPackageId, Number(item.total ?? 0)));

            packages.forEach(item => {
                const customer = customerMap.get(item.customerId);
                const packageType = packageTypeMap.get(item.prepaidPackageTypeId);

                item.paidAmount = paymentTotalMap.get(item.id) ?? 0;
                item.customerName = customer?.name ?? '';
                item.customerEnglishName = customer?.englishName ?? '';
                item.prepaidPackageTypeText = packageType?.text ?? '';
            });
        }

        c.fe('PrepaidPackageService > prepaidPackageFindMany');
        return [packages, total];
    }


    async prepaidPackageTypeFindMany(sessionUser: SessionUser): Promise<PrepaidEntity[]> {
        c.fs('PrepaidPackageService > prepaidPackageTypeFindMany');

        const [packageTypes] = await this.prepaidRepository.findMany(
            undefined,
            asc('text')
        );

        c.fe('PrepaidPackageService > prepaidPackageTypeFindMany');
        return packageTypes;
    }


    async prepaidPackageUsageFindMany(id: string, pagerParams: PagerParams, sessionUser: SessionUser): Promise<[PrepaidPackageUsageHistory[], number]> {
        c.fs('PrepaidPackageService > prepaidPackageUsageFindMany');

        const prepaidPackage = await this.prepaidPackageRepository.findById(id);
        if (!prepaidPackage) {
            throw new CustomError('Prepaid package not found.', HttpStatusCode.NotFound);
        }

        const pageIndex = pagerParams.pageIndex ?? 1;
        const pageSize = pagerParams.pageSize ?? 10;
        const offset = (pageIndex - 1) * pageSize;
        const condition = drizzleEq(packageUsageTable.prepaidPackageId, id);
        const reservationStatusAlias = alias(configTable, 'packageUsageReservationStatus');
        const reservationTypeAlias = alias(configTable, 'packageUsageReservationType');
        const [usages, totalRows] = await Promise.all([
            this.dbClient.db.select({
                reservationId: packageUsageTable.reservationId,
            reservationStatusText: reservationStatusAlias.text,
            reservationTypeText: reservationTypeAlias.text,
            prepaidPackageTypeText: prepaidTable.text,
            location: reservationTable.location,
                customerEnglishName: customerTable.englishName,
                customerName: customerTable.name,
                startDate: packageUsageTable.startDate,
                endDate: packageUsageTable.endDate,
                days: packageUsageTable.days,
            })
                .from(packageUsageTable)
                .innerJoin(customerTable, drizzleEq(packageUsageTable.customerId, customerTable.id))
                .innerJoin(reservationTable, drizzleEq(packageUsageTable.reservationId, reservationTable.id))
                .leftJoin(reservationStatusAlias, drizzleEq(reservationTable.reservationStatusId, reservationStatusAlias.id))
                .leftJoin(reservationTypeAlias, drizzleEq(reservationTable.reservationTypeId, reservationTypeAlias.id))
                .innerJoin(prepaidPackageTable, drizzleEq(packageUsageTable.prepaidPackageId, prepaidPackageTable.id))
                .innerJoin(prepaidTable, drizzleEq(prepaidPackageTable.prepaidPackageTypeId, prepaidTable.id))
                .where(condition)
                .orderBy(drizzleDesc(packageUsageTable.startDate))
                .limit(pageSize)
                .offset(offset),
            this.dbClient.db.select({ count: drizzleCount() })
                .from(packageUsageTable)
                .where(condition)
        ]);

        c.fe('PrepaidPackageService > prepaidPackageUsageFindMany');
        return [usages, Number(totalRows[0]?.count ?? 0)];
    }


    async prepaidPackageCustomerSummaryFindMany(id: string, sessionUser: SessionUser): Promise<PrepaidPackageCustomerSummary[]> {
        const prepaidPackage = await this.prepaidPackageRepository.findById(id);
        if (!prepaidPackage) {
            throw new CustomError('Prepaid package not found.', HttpStatusCode.NotFound);
        }

        const usageTotals = await this.dbClient.db.select({
            customerId: packageUsageTable.customerId,
            name: customerTable.name,
            englishName: customerTable.englishName,
            totalDaysUsed: drizzleSum(packageUsageTable.days)
        })
            .from(packageUsageTable)
            .innerJoin(customerTable, drizzleEq(packageUsageTable.customerId, customerTable.id))
            .where(drizzleEq(packageUsageTable.prepaidPackageId, id))
            .groupBy(packageUsageTable.customerId, customerTable.name, customerTable.englishName);

        return usageTotals.map(item => ({
            customerId: item.customerId,
            name: item.name,
            englishName: item.englishName,
            totalDaysUsed: Number(item.totalDaysUsed ?? 0)
        }));
    }


    async prepaidPackagePaymentFindMany(id: string, sessionUser: SessionUser): Promise<PrepaidPackagePayment[]> {
        const prepaidPackage = await this.prepaidPackageRepository.findById(id);
        if (!prepaidPackage) {
            throw new CustomError('Prepaid package not found.', HttpStatusCode.NotFound);
        }

        return this.dbClient.db.select().from(packagePaymentTable)
            .where(drizzleEq(packagePaymentTable.prepaidPackageId, id))
            .orderBy(drizzleDesc(packagePaymentTable.paymentDateTimeUTC));
    }


    async prepaidPackagePaymentCreate(id: string, payment: PrepaidPackagePayment, sessionUser: SessionUser): Promise<PrepaidPackagePayment> {
        if (!sessionUser?.id) throw new CustomError('Invalid session user.');
        const paymentRecord = Object.assign(new PrepaidPackagePayment(), payment, {
            prepaidPackageId: id,
            createdAtUTC: new Date(),
            createdBy: sessionUser.id,
            updatedAtUTC: new Date(),
            updatedBy: sessionUser.id
        });

        await this.dbClient.db.transaction(async (tx) => {
            const [prepaidPackage] = await tx.select({
                id: prepaidPackageTable.id,
                price: prepaidPackageTable.price,
                daysUsed: prepaidPackageTable.daysUsed,
                noOfDays: prepaidPackageTable.noOfDays
            })
                .from(prepaidPackageTable)
                .where(drizzleEq(prepaidPackageTable.id, id))
                .for('update');

            if (!prepaidPackage) throw new CustomError('Prepaid package not found.', HttpStatusCode.NotFound);

            await tx.insert(packagePaymentTable).values({
                id: paymentRecord.id,
                prepaidPackageId: id,
                amount: paymentRecord.amount,
                paymentDateTimeUTC: paymentRecord.paymentDateTimeUTC,
                currency: paymentRecord.currency,
                paymentMode: paymentRecord.paymentMode,
                remark: paymentRecord.remark,
                description: paymentRecord.description,
                createdAtUTC: paymentRecord.createdAtUTC,
                createdBy: paymentRecord.createdBy,
                updatedAtUTC: paymentRecord.updatedAtUTC,
                updatedBy: paymentRecord.updatedBy
            });

            const [paymentTotal] = await tx.select({ total: drizzleSum(packagePaymentTable.amount) })
                .from(packagePaymentTable)
                .where(drizzleEq(packagePaymentTable.prepaidPackageId, id));

            const balance = Number(prepaidPackage.price ?? 0) - Number(paymentTotal?.total ?? 0);
            await tx.update(prepaidPackageTable)
                .set({
                    balance,
                    paymentStatus: getPaymentStatus(balance),
                    packageStatus: getPackageStatus(Number(prepaidPackage.daysUsed ?? 0), Number(prepaidPackage.noOfDays ?? 0)),
                    updatedAtUTC: new Date(),
                    updatedBy: sessionUser.id
                })
                .where(drizzleEq(prepaidPackageTable.id, id));
        });

        return paymentRecord;
    }


    async prepaidPackagePaymentUpdate(id: string, paymentId: string, payment: PrepaidPackagePayment, sessionUser: SessionUser): Promise<PrepaidPackagePayment> {
        if (!sessionUser?.id) throw new CustomError('Invalid session user.');

        const paymentRecord = Object.assign(new PrepaidPackagePayment(), payment, {
            id: paymentId,
            prepaidPackageId: id,
            updatedAtUTC: new Date(),
            updatedBy: sessionUser.id
        });

        await this.dbClient.db.transaction(async (tx) => {
            const [prepaidPackage] = await tx.select({
                id: prepaidPackageTable.id,
                price: prepaidPackageTable.price,
                daysUsed: prepaidPackageTable.daysUsed,
                noOfDays: prepaidPackageTable.noOfDays
            })
                .from(prepaidPackageTable)
                .where(drizzleEq(prepaidPackageTable.id, id))
                .for('update');

            if (!prepaidPackage) throw new CustomError('Prepaid package not found.', HttpStatusCode.NotFound);

            const [existingPayment] = await tx.select({ id: packagePaymentTable.id })
                .from(packagePaymentTable)
                .where(drizzleAnd(
                    drizzleEq(packagePaymentTable.id, paymentId),
                    drizzleEq(packagePaymentTable.prepaidPackageId, id)
                ));

            if (!existingPayment) throw new CustomError('Package payment not found.', HttpStatusCode.NotFound);

            await tx.update(packagePaymentTable)
                .set({
                    amount: paymentRecord.amount,
                    paymentDateTimeUTC: paymentRecord.paymentDateTimeUTC,
                    currency: paymentRecord.currency,
                    paymentMode: paymentRecord.paymentMode,
                    remark: paymentRecord.remark,
                    description: paymentRecord.description,
                    updatedAtUTC: paymentRecord.updatedAtUTC,
                    updatedBy: paymentRecord.updatedBy
                })
                .where(drizzleEq(packagePaymentTable.id, paymentId));

            const [paymentTotal] = await tx.select({ total: drizzleSum(packagePaymentTable.amount) })
                .from(packagePaymentTable)
                .where(drizzleEq(packagePaymentTable.prepaidPackageId, id));

            const balance = Number(prepaidPackage.price ?? 0) - Number(paymentTotal?.total ?? 0);
            await tx.update(prepaidPackageTable)
                .set({
                    balance,
                    paymentStatus: getPaymentStatus(balance),
                    packageStatus: getPackageStatus(Number(prepaidPackage.daysUsed ?? 0), Number(prepaidPackage.noOfDays ?? 0)),
                    updatedAtUTC: new Date(),
                    updatedBy: sessionUser.id
                })
                .where(drizzleEq(prepaidPackageTable.id, id));
        });

        return paymentRecord;
    }


    async prepaidPackagePaymentDelete(id: string, paymentId: string, sessionUser: SessionUser): Promise<void> {
        if (!sessionUser?.id) throw new CustomError('Invalid session user.');

        await this.dbClient.db.transaction(async (tx) => {
            const [prepaidPackage] = await tx.select({
                id: prepaidPackageTable.id,
                price: prepaidPackageTable.price,
                daysUsed: prepaidPackageTable.daysUsed,
                noOfDays: prepaidPackageTable.noOfDays
            })
                .from(prepaidPackageTable)
                .where(drizzleEq(prepaidPackageTable.id, id))
                .for('update');

            if (!prepaidPackage) throw new CustomError('Prepaid package not found.', HttpStatusCode.NotFound);

            const [existingPayment] = await tx.select({ id: packagePaymentTable.id })
                .from(packagePaymentTable)
                .where(drizzleAnd(
                    drizzleEq(packagePaymentTable.id, paymentId),
                    drizzleEq(packagePaymentTable.prepaidPackageId, id)
                ));

            if (!existingPayment) throw new CustomError('Package payment not found.', HttpStatusCode.NotFound);

            await tx.delete(packagePaymentTable)
                .where(drizzleEq(packagePaymentTable.id, paymentId));

            const [paymentTotal] = await tx.select({ total: drizzleSum(packagePaymentTable.amount) })
                .from(packagePaymentTable)
                .where(drizzleEq(packagePaymentTable.prepaidPackageId, id));

            const balance = Number(prepaidPackage.price ?? 0) - Number(paymentTotal?.total ?? 0);
            await tx.update(prepaidPackageTable)
                .set({
                    balance,
                    paymentStatus: getPaymentStatus(balance),
                    packageStatus: getPackageStatus(Number(prepaidPackage.daysUsed ?? 0), Number(prepaidPackage.noOfDays ?? 0)),
                    updatedAtUTC: new Date(),
                    updatedBy: sessionUser.id
                })
                .where(drizzleEq(prepaidPackageTable.id, id));
        });
    }
}