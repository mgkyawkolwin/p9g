import { Container } from 'inversify';
import "reflect-metadata";
import '@/lib/extensions/dateextensions';

import IUserService from '@/core/services/contracts/IUserService';
import UserService from '@/core/services/UserService';
import { IDatabaseClient } from '@/lib/db/IDatabase';
import { MySqlDatabaseClient, MySqlDbType } from '@/core/db/mysql/MySqlDatabase';
import { TYPES } from '@/core/types';
import IAuthService from '../../core/services/contracts/IAuthService';
import AuthService from '../../core/services/AuthService';
import ICustomerService from '../../core/services/contracts/ICustomerService';
import CustomerService from '../../core/services/CustomerService';
import IPrepaidPackageService from '../services/contracts/IPrepaidPackageService';
import PrepaidPackageService from '../services/PrepaidPackageService';
import IReservationRepository from '@/core/repositories/contracts/IReservationRepository';
import ICustomerRepository from '@/core/repositories/contracts/ICustomerRepository';
import CustomerRepository from '@/core/repositories/drizzle/CustomerRepository';
import ReservationRepository from '@/core/repositories/drizzle/ReservationRepository';
import ReservationService from '@/core/services/ReservationService';
import IReservationService from '@/core/services/contracts/IReservationService';
import IReportRepository from '@/core/repositories/contracts/IReportRepository';
import ReportRepository from '@/core/repositories/drizzle/ReportRepository';
import IReportService from '@/core/services/contracts/IReportService';
import ReportService from '@/core/services/ReportService';
import ILogService from '@/core/services/contracts/ILogService';
import LogService from '@/core/services/LogService';
import { billTable, configTable, customerTable, feedbackTable, invoiceTable, simpleInvoiceItemTable, bookingInvoiceItemTable, logErrorTable, mediaTable, paymentTable, pookieConfigTable, pookieDeviceTable, pookieTable, prepaidPackageTable, prepaidTable, promotionTable, reservationCustomerTable, reservationTable, roomChargeTable, roomRateTable, roomReservationTable, roomTable, roomTypeTable, taskTable, userTable } from '@/core/orms/drizzle/mysql/schema';
import { Repository } from '@/lib/repositories/drizzle/Repository';
import IRepository from '@/lib/repositories/IRepository';
import CustomMapper from '@/lib/mappers/custommapper/CustomMapper';
import IMapper from '@/lib/mappers/IMapper';
import RoomReservation from '@/core/models/domain/RoomReservation';
import RoomChargeEntity from '@/core/models/entity/RoomChargeEntity';
import RoomCharge from '@/core/models/domain/RoomCharge';
import Room from '@/core/models/domain/Room';
import Customer from '@/core/models/domain/Customer';
import Bill from '@/core/models/domain/Bill';
import User from '@/core/models/domain/User';
import IQueryTranformer from '@/lib/transformers/IQueryTransformer';
import CustomerEntity from '@/core/models/entity/CustomerEntity';
import BillEntity from '@/core/models/entity/BillEntity';
import RoomEntity from '@/core/models/entity/RoomEntity';
import RoomReservationEntity from '@/core/models/entity/RoomReservationEntity';
import UserEntity from '@/core/models/entity/UserEntity';
import PrepaidPackage from '@/core/models/domain/PrepaidPackage';
import PrepaidPackageEntity from '@/core/models/entity/PrepaidPackageEntity';
import LogError from '@/core/models/domain/LogError';
import LogErrorEntity from '@/core/models/entity/LogErrorEntity';
import Config from '@/core/models/domain/Config';
import ConfigEntity from '@/core/models/entity/ConfigEntity';
import Payment from '@/core/models/domain/Payment';
import PaymentEntity from '@/core/models/entity/PaymentEntity';
import ReservationCustomer from '@/core/models/domain/ReservationCustomer';
import ReservationCustomerEntity from '@/core/models/entity/ReservationCustomerEntity';
import RoomRate from '@/core/models/domain/RoomRate';
import RoomRateEntity from '@/core/models/entity/RoomRateEntity';
import RoomType from '@/core/models/domain/RoomType';
import RoomTypeEntity from '@/core/models/entity/RoomTypeEntity';
import PrepaidEntity from '@/core/models/entity/PrepaidEntity';
import PromotionEntity from '@/core/models/entity/PromotionEntity';
import { DrizzleQueryTransformer } from '@/lib/transformers/drizzle/DrizzleQueryTransformer';
import { eq, SQL } from 'drizzle-orm';
import { MySqlSelect } from 'drizzle-orm/mysql-core';
import { CacheRepositoryDecorator } from '@/lib/repositories/CacheRepositoryDecorator';
import LruCacheAdapter from '@/lib/cache/lru/LruCacheAdapter';
import ICacheAdapter from '@/lib/cache/ICacheAdapter';
import CacheReportRepositoryDecorator from '../repositories/cacherepositories/CacheReportRepositoryDecorator';
import CacheReservationRepositoryDecorator from '../repositories/cacherepositories/CacheReservationRepositoryDecorator';
import NoCacheAdapter from '@/lib/cache/NoCacheAdapter';
import PookieService from '../services/PookieService';
import IPookieService from '../services/contracts/IPookieService';
import PookieTimeTable from '../models/domain/PookieTimeTable';
import PookieTimeTableEntity from '../models/entity/PookieTimeTableEntity';
import PookieConfigEntity from '../models/entity/PookieConfigEntity';
import PookieConfig from '../models/domain/PookieConfig';
import PookieDeviceEntity from '../models/entity/PookieDeviceEntity';
import PookieDevice from '../models/domain/PookieDevice';
import IFeedbackService from '../services/contracts/IFeedbackService';
import FeedbackService from '../services/FeedbackService';
import Feedback from '../models/domain/Feedback';
import FeedbackEntity from '../models/entity/FeedbackEntity';
import ITaskService from '../services/contracts/ITaskService';
import TaskService from '../services/TaskService';
import Task from '../models/domain/Task';
import TaskEntity from '../models/entity/TaskEntity';
import MediaService from '../services/MediaService';
import IMediaService from '../services/contracts/IMediaService';
import Media from '../models/domain/Media';
import MediaEntity from '../models/entity/MediaEntity';
import Invoice from '../models/domain/Invoice';
import InvoiceEntity from '../models/entity/InvoiceEntity';
import SimpleInvoiceItem from '../models/domain/SimpleInvoiceItem';
import SimpleInvoiceItemEntity from '../models/entity/SimpleInvoiceItemEntity';
import BookingInvoiceItem from '../models/domain/BookingInvoiceItem';
import BookingInvoiceItemEntity from '../models/entity/BookingInvoiceItemEntity';
import IInvoiceService from '../services/contracts/IInvoiceService';
import InvoiceService from '../services/InvoiceService';
import IEmployeeService from '../services/contracts/IEmployeeService';
import EmployeeService from '../services/EmployeeService';
import ICaddyService from '../services/contracts/ICaddyService';
import CaddyService from '../services/CaddyService';

// create a DI container
const container = new Container();

// Bind as singleton
container.bind<ICacheAdapter>(TYPES.ICacheAdapter).toDynamicValue(context => new NoCacheAdapter()).inSingletonScope();
container.bind<IDatabaseClient<MySqlDbType>>(TYPES.IDatabase).to(MySqlDatabaseClient).inSingletonScope();
container.bind<IMapper>(TYPES.IMapper).to(CustomMapper).inSingletonScope();
container.bind<IQueryTranformer>(TYPES.IQueryTransformer).to(DrizzleQueryTransformer).inSingletonScope();

// Bind Services
container.bind<IAuthService>(TYPES.IAuthService).to(AuthService).inRequestScope();
container.bind<ICustomerService>(TYPES.ICustomerService).to(CustomerService).inRequestScope();
container.bind<IEmployeeService>(TYPES.IEmployeeService).to(EmployeeService).inRequestScope();
container.bind<ICaddyService>(TYPES.ICaddyService).to(CaddyService).inRequestScope();
container.bind<IFeedbackService>(TYPES.IFeedbackService).to(FeedbackService).inRequestScope();
container.bind<ITaskService>(TYPES.ITaskService).to(TaskService).inRequestScope();
container.bind<IInvoiceService>(TYPES.IInvoiceService).to(InvoiceService).inRequestScope();
container.bind<ILogService>(TYPES.ILogService).to(LogService).inRequestScope();
container.bind<IMediaService>(TYPES.IMediaService).to(MediaService).inRequestScope();
container.bind<IPookieService>(TYPES.IPookieService).to(PookieService).inRequestScope();
container.bind<IPrepaidPackageService>(TYPES.IPrepaidPackageService).to(PrepaidPackageService).inRequestScope();
container.bind<IReportService>(TYPES.IReportService).to(ReportService).inRequestScope();
container.bind<IReservationService>(TYPES.IReservationService).to(ReservationService).inRequestScope();
container.bind<IUserService>(TYPES.IUserService).to(UserService).inRequestScope();
// Pickup/dropoff report is provided by ReportService; no separate binding required

// Bind Repositories
container.bind<IRepository<Bill>>(TYPES.IBillRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(
            context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            billTable,
            { ...billTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            Bill,
            BillEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "bill",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<Config>>(TYPES.IConfigRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(
            context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            configTable,
            { ...configTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            Config,
            ConfigEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "config",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<ICustomerRepository>(TYPES.ICustomerRepository).toDynamicValue(context => {
    return new CustomerRepository(
        context.get<IDatabaseClient<any>>(TYPES.IDatabase),
        context.get<IMapper>(TYPES.IMapper),
        context.get<IQueryTranformer>(TYPES.IQueryTransformer)
    );
}).inRequestScope();

container.bind<IRepository<Feedback>>(TYPES.IFeedbackRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            feedbackTable,
            { ...feedbackTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            Feedback,
            FeedbackEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "feedback",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<Task>>(TYPES.ITaskRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            taskTable,
            { ...taskTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            Task,
            TaskEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "task",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<Invoice>>(TYPES.IInvoiceRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            invoiceTable,
            { ...invoiceTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            Invoice,
            InvoiceEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "invoice",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<SimpleInvoiceItem>>(TYPES.ISimpleInvoiceItemRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            simpleInvoiceItemTable,
            { ...simpleInvoiceItemTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            SimpleInvoiceItem,
            SimpleInvoiceItemEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "simpleInvoiceItem",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<BookingInvoiceItem>>(TYPES.IBookingInvoiceItemRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            bookingInvoiceItemTable,
            { ...bookingInvoiceItemTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            BookingInvoiceItem,
            BookingInvoiceItemEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "bookingInvoiceItem",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<LogError>>(TYPES.ILogRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            logErrorTable,
            { ...logErrorTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            LogError,
            LogErrorEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "log",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<Media>>(TYPES.IMediaRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(
            context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            mediaTable,
            { ...mediaTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            Media,
            MediaEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "media",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<Payment>>(TYPES.IPaymentRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            paymentTable,
            { ...paymentTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            Payment,
            PaymentEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "payment",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<PookieConfigEntity>>(TYPES.IPookieConfigRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            pookieConfigTable,
            { ...pookieConfigTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            PookieConfig,
            PookieConfigEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "pookieConfig",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<PookieDeviceEntity>>(TYPES.IPookieDeviceRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            pookieDeviceTable,
            { ...pookieDeviceTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            PookieDevice,
            PookieDeviceEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "pookieDevice",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<PookieTimeTableEntity>>(TYPES.IPookieRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            pookieTable,
            { ...pookieTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            PookieTimeTable,
            PookieTimeTableEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "pookieTimeTable",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<PrepaidEntity>>(TYPES.IPrepaidRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            prepaidTable,
            { ...prepaidTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            PrepaidEntity,
            PrepaidEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "prepaid",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<PrepaidPackage>>(TYPES.IPrepaidPackageRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            prepaidPackageTable,
            {
                ...prepaidPackageTable,
                customerEnglishName: customerTable.englishName,
                customerName: customerTable.name,
                prepaidPackageTypeText: prepaidTable.text
            },
            (q) => q
                .innerJoin(customerTable, eq(customerTable.id, prepaidPackageTable.customerId))
                .innerJoin(prepaidTable, eq(prepaidTable.id, prepaidPackageTable.prepaidPackageTypeId)),
            context.get<IMapper>(TYPES.IMapper),
            PrepaidPackage,
            PrepaidPackageEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "prepaidPackage",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<PromotionEntity>>(TYPES.IPromotionRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            promotionTable,
            { ...promotionTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            PromotionEntity,
            PromotionEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "promition",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IReportRepository>(TYPES.IReportRepository).toDynamicValue(context => {
    return new CacheReportRepositoryDecorator(
        new ReportRepository(context.get<IDatabaseClient<any>>(TYPES.IDatabase)),
        "report",
        new NoCacheAdapter() //report needs special handling, will use cache later
    );
}).inRequestScope();

container.bind<IReservationRepository>(TYPES.IReservationRepository).toDynamicValue(context => {
    return new CacheReservationRepositoryDecorator(
        new ReservationRepository(
            context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            context.get<IMapper>(TYPES.IMapper),
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "reservation",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<ReservationCustomer>>(TYPES.IReservationCustomerRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            reservationCustomerTable,
            { ...reservationCustomerTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            ReservationCustomer,
            ReservationCustomerEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "reservationCustomer",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<Room>>(TYPES.IRoomRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(
            context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            roomTable,
            { ...roomTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            Room,
            RoomEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "room",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<RoomCharge>>(TYPES.IRoomChargeRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(
            context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            roomChargeTable,
            {
                ...roomChargeTable,
                roomNo: roomTable.roomNo,
                roomType: roomTypeTable.roomType,
                roomTypeText: roomTypeTable.roomTypeText
            },
            (q) => {
                return q.innerJoin(roomTypeTable, eq(roomTypeTable.id, roomChargeTable.roomTypeId))
                    .innerJoin(roomTable, eq(roomTable.id, roomChargeTable.roomId));
            },
            context.get<IMapper>(TYPES.IMapper),
            RoomCharge,
            RoomChargeEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "roomCharge",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<RoomRate>>(TYPES.IRoomRateRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(
            context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            roomRateTable,
            { ...roomRateTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            RoomRate,
            RoomRateEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "roomRate",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<RoomReservation>>(TYPES.IRoomReservationRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(
            context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            roomReservationTable,
            {
                ...roomReservationTable,
                roomNo: roomTable.roomNo,
                roomType: roomTypeTable.roomType,
                roomTypeId: roomTypeTable.id
            },
            (q: MySqlSelect) => {
                return q.innerJoin(roomTable, eq(roomTable.id, roomReservationTable.roomId))
                    .innerJoin(roomTypeTable, eq(roomTypeTable.id, roomTable.roomTypeId));
            },
            context.get<IMapper>(TYPES.IMapper),
            RoomReservation,
            RoomReservationEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "roomReservation",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<User>>(TYPES.IUserRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(
            context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            userTable,
            { ...userTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            User,
            UserEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "user",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

container.bind<IRepository<RoomType>>(TYPES.IRoomTypeRepository).toDynamicValue(context => {
    return new CacheRepositoryDecorator(
        new Repository(
            context.get<IDatabaseClient<any>>(TYPES.IDatabase),
            roomTypeTable,
            { ...roomTypeTable },
            (q) => q,
            context.get<IMapper>(TYPES.IMapper),
            RoomType,
            RoomTypeEntity,
            context.get<IQueryTranformer>(TYPES.IQueryTransformer)
        ),
        "roomType",
        context.get<ICacheAdapter>(TYPES.ICacheAdapter)
    )
}).inRequestScope();

export { container };