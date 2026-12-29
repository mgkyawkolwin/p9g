import { inject, injectable } from "inversify";
import { and, asc, count, eq, inArray, like, ne, or } from "drizzle-orm";
import { TYPES } from "@/core/types";
import type { IDatabaseClient } from "@/lib/db/IDatabase";
import type { MySqlDbType } from "@/core/db/mysql/MySqlDatabase";
import { CustomError } from "@/lib/errors";
import { v4 as uuidv4 } from "uuid";
import SessionUser from "../models/dto/SessionUser";
import { employeeHistoryFileTable, employeeHistoryTable, employeeIdCardTable, employeeTable, userTable } from "../orms/drizzle/mysql/schema";
import IEmployeeService, { EmployeeDetail, EmployeeFileInput, EmployeeIdCardImageInput, EmployeeIdCardImageSide, EmployeeInput } from "./contracts/IEmployeeService";

const MAX_FILES_PER_HISTORY = 20;

@injectable()
export default class EmployeeService implements IEmployeeService {
  constructor(@inject(TYPES.IDatabase) private readonly dbClient: IDatabaseClient<MySqlDbType>) {}

  async employeeFindMany(pageIndex: number, pageSize: number, search: string) {
    const safePageSize = Math.min(Math.max(pageSize, 1), 100);
    const conditions = search.trim()
      ? or(
          like(employeeTable.name, `%${search.trim()}%`),
          like(employeeTable.employeeCode, `%${search.trim()}%`)
        )
      : undefined;
    const [{ total }] = await this.dbClient.db.select({ total: count() })
      .from(employeeTable)
      .where(conditions);
    const employees = await this.dbClient.db.select({
      id: employeeTable.id,
      employeeCode: employeeTable.employeeCode,
      userId: employeeTable.userId,
      userName: userTable.userName,
      name: employeeTable.name,
      department: employeeTable.department,
      position: employeeTable.position,
      joinedDate: employeeTable.joinedDate,
      isActive: employeeTable.isActive
    })
      .from(employeeTable)
      .leftJoin(userTable, eq(userTable.id, employeeTable.userId))
      .where(conditions)
      .orderBy(asc(employeeTable.name))
      .limit(safePageSize)
      .offset((Math.max(pageIndex, 1) - 1) * safePageSize);

    return { employees, records: Number(total) };
  }

  async employeeFindById(id: string): Promise<EmployeeDetail | null> {
    const [employee] = await this.dbClient.db.select({
      id: employeeTable.id,
      employeeCode: employeeTable.employeeCode,
      userId: employeeTable.userId,
      userName: userTable.userName,
      name: employeeTable.name,
      dateOfBirth: employeeTable.dateOfBirth,
      gender: employeeTable.gender,
      phone: employeeTable.phone,
      email: employeeTable.email,
      currentAddress: employeeTable.currentAddress,
      permanentAddress: employeeTable.permanentAddress,
      highestEducationLevel: employeeTable.highestEducationLevel,
      nationality: employeeTable.nationality,
      religion: employeeTable.religion,
      emergencyContactName: employeeTable.emergencyContactName,
      emergencyContactPhone: employeeTable.emergencyContactPhone,
      department: employeeTable.department,
      position: employeeTable.position,
      salary: employeeTable.salary,
      overtimeRate: employeeTable.overtimeRate,
      employmentType: employeeTable.employmentType,
      contractType: employeeTable.contractType,
      joinedDate: employeeTable.joinedDate,
      isActive: employeeTable.isActive
    })
      .from(employeeTable)
      .leftJoin(userTable, eq(userTable.id, employeeTable.userId))
      .where(eq(employeeTable.id, id));
    if (!employee) return null;

    const histories = await this.dbClient.db.select()
      .from(employeeHistoryTable)
      .where(eq(employeeHistoryTable.employeeId, id))
      .orderBy(asc(employeeHistoryTable.createdAtUTC));
    const idCards = await this.dbClient.db.select({
      id: employeeIdCardTable.id,
      idType: employeeIdCardTable.idType,
      idNumber: employeeIdCardTable.idNumber,
      issueDate: employeeIdCardTable.issueDate,
      expiryDate: employeeIdCardTable.expiryDate,
      issuingCountry: employeeIdCardTable.issuingCountry,
      frontImageFileName: employeeIdCardTable.frontImageFileName,
      frontImageSize: employeeIdCardTable.frontImageSize,
      backImageFileName: employeeIdCardTable.backImageFileName,
      backImageSize: employeeIdCardTable.backImageSize
    }).from(employeeIdCardTable)
      .where(eq(employeeIdCardTable.employeeId, id))
      .orderBy(asc(employeeIdCardTable.createdAtUTC));
    const historyIds = histories.map(history => history.id);
    const files = historyIds.length
      ? await this.dbClient.db.select({
          id: employeeHistoryFileTable.id,
          historyId: employeeHistoryFileTable.historyId,
          fileName: employeeHistoryFileTable.fileName,
          storageName: employeeHistoryFileTable.storageName,
          contentType: employeeHistoryFileTable.contentType,
          fileSize: employeeHistoryFileTable.fileSize,
          createdAtUTC: employeeHistoryFileTable.createdAtUTC
        }).from(employeeHistoryFileTable)
          .where(inArray(employeeHistoryFileTable.historyId, historyIds))
          .orderBy(asc(employeeHistoryFileTable.createdAtUTC))
      : [];

    return {
      ...employee,
      idCards: idCards.map(card => ({
        id: card.id,
        idType: card.idType,
        idNumber: card.idNumber,
        issueDate: card.issueDate,
        expiryDate: card.expiryDate,
        issuingCountry: card.issuingCountry,
        frontImage: card.frontImageFileName && card.frontImageSize !== null
          ? { fileName: card.frontImageFileName, fileSize: card.frontImageSize }
          : null,
        backImage: card.backImageFileName && card.backImageSize !== null
          ? { fileName: card.backImageFileName, fileSize: card.backImageSize }
          : null
      })),
      histories: histories.map(history => ({
        id: history.id,
        historyType: history.historyType,
        institution: history.institution,
        schoolType: history.schoolType,
        title: history.title,
        award: history.award,
        fieldOfStudy: history.fieldOfStudy,
        department: history.department,
        lastDrawnSalary: history.lastDrawnSalary,
        employmentType: history.employmentType,
        contractType: history.contractType,
        startDate: history.startDate,
        endDate: history.endDate,
        description: history.description,
        files: files.filter(file => file.historyId === history.id)
          .map(({ historyId: _historyId, storageName: _storageName, ...file }) => file)
      }))
    };
  }

  async employeeGetUsers() {
    return this.dbClient.db.select({
      id: userTable.id,
      userName: userTable.userName,
      name: userTable.name,
      email: userTable.email
    }).from(userTable).orderBy(asc(userTable.name));
  }

  async employeeSave(id: string | null, employee: EmployeeInput, sessionUser: SessionUser) {
    const duplicateCode = await this.dbClient.db.select({ id: employeeTable.id })
      .from(employeeTable)
      .where(id
        ? and(eq(employeeTable.employeeCode, employee.employeeCode), ne(employeeTable.id, id))
        : eq(employeeTable.employeeCode, employee.employeeCode));
    if (duplicateCode.length) throw new CustomError("Employee code already exists.");

    if (employee.userId) {
      const duplicateUser = await this.dbClient.db.select({ id: employeeTable.id })
        .from(employeeTable)
        .where(id
          ? and(eq(employeeTable.userId, employee.userId), ne(employeeTable.id, id))
          : eq(employeeTable.userId, employee.userId));
      if (duplicateUser.length) throw new CustomError("This system user is already linked to another employee.");
      const [user] = await this.dbClient.db.select({ id: userTable.id }).from(userTable).where(eq(userTable.id, employee.userId));
      if (!user) throw new CustomError("Selected system user was not found.");
    }

    const employeeId = id ?? uuidv4();
    const now = new Date();
    const deletedStorageNames = await this.dbClient.db.transaction(async tx => {
      if (id) {
        const [existing] = await tx.select({ id: employeeTable.id }).from(employeeTable).where(eq(employeeTable.id, id));
        if (!existing) throw new CustomError("Employee was not found.");
        await tx.update(employeeTable).set({
          employeeCode: employee.employeeCode,
          userId: employee.userId ?? null,
          name: employee.name,
          dateOfBirth: employee.dateOfBirth ?? null,
          gender: employee.gender ?? null,
          phone: employee.phone ?? null,
          email: employee.email ?? null,
          currentAddress: employee.currentAddress ?? null,
          permanentAddress: employee.permanentAddress ?? null,
          highestEducationLevel: employee.highestEducationLevel ?? null,
          nationality: employee.nationality ?? null,
          religion: employee.religion ?? null,
          emergencyContactName: employee.emergencyContactName ?? null,
          emergencyContactPhone: employee.emergencyContactPhone ?? null,
          department: employee.department ?? null,
          position: employee.position ?? null,
          salary: employee.salary ?? null,
          overtimeRate: employee.overtimeRate ?? null,
          employmentType: employee.employmentType ?? null,
          contractType: employee.contractType ?? null,
          joinedDate: employee.joinedDate ?? null,
          isActive: employee.isActive,
          updatedAtUTC: now,
          updatedBy: sessionUser.id
        }).where(eq(employeeTable.id, id));
      } else {
        await tx.insert(employeeTable).values({
          id: employeeId,
          employeeCode: employee.employeeCode,
          userId: employee.userId ?? null,
          name: employee.name,
          dateOfBirth: employee.dateOfBirth ?? null,
          gender: employee.gender ?? null,
          phone: employee.phone ?? null,
          email: employee.email ?? null,
          currentAddress: employee.currentAddress ?? null,
          permanentAddress: employee.permanentAddress ?? null,
          highestEducationLevel: employee.highestEducationLevel ?? null,
          nationality: employee.nationality ?? null,
          religion: employee.religion ?? null,
          emergencyContactName: employee.emergencyContactName ?? null,
          emergencyContactPhone: employee.emergencyContactPhone ?? null,
          department: employee.department ?? null,
          position: employee.position ?? null,
          salary: employee.salary ?? null,
          overtimeRate: employee.overtimeRate ?? null,
          employmentType: employee.employmentType ?? null,
          contractType: employee.contractType ?? null,
          joinedDate: employee.joinedDate ?? null,
          isActive: employee.isActive,
          createdAtUTC: now,
          createdBy: sessionUser.id,
          updatedAtUTC: now,
          updatedBy: sessionUser.id
        });
      }

      const existingHistories = id
        ? await tx.select({ id: employeeHistoryTable.id }).from(employeeHistoryTable).where(eq(employeeHistoryTable.employeeId, employeeId))
        : [];
      const requestedIds = new Set(employee.histories.flatMap(history => history.id ? [history.id] : []));
      const removedIds = existingHistories.map(history => history.id).filter(historyId => !requestedIds.has(historyId));
      const removedFiles = removedIds.length
        ? await tx.select({ storageName: employeeHistoryFileTable.storageName })
          .from(employeeHistoryFileTable)
          .where(inArray(employeeHistoryFileTable.historyId, removedIds))
        : [];
      if (removedIds.length) {
        await tx.delete(employeeHistoryTable).where(inArray(employeeHistoryTable.id, removedIds));
      }

      for (const history of employee.histories) {
        const historyId = history.id ?? uuidv4();
        const fields = {
          historyType: history.historyType,
          institution: history.institution,
          schoolType: history.schoolType ?? null,
          title: history.title,
          award: history.award ?? null,
          fieldOfStudy: history.fieldOfStudy ?? null,
          department: history.department ?? null,
          lastDrawnSalary: history.lastDrawnSalary ?? null,
          employmentType: history.employmentType ?? null,
          contractType: history.contractType ?? null,
          startDate: history.startDate ?? null,
          endDate: history.endDate ?? null,
          description: history.description ?? null,
          updatedAtUTC: now,
          updatedBy: sessionUser.id
        };
        const existing = history.id
          ? await tx.select({ id: employeeHistoryTable.id })
            .from(employeeHistoryTable)
            .where(and(eq(employeeHistoryTable.id, history.id), eq(employeeHistoryTable.employeeId, employeeId)))
          : [];
        if (history.id && !existing.length) {
          const [idInUse] = await tx.select({ id: employeeHistoryTable.id }).from(employeeHistoryTable).where(eq(employeeHistoryTable.id, history.id));
          if (idInUse) throw new CustomError("History entry does not belong to this employee.");
        }
        if (existing.length) {
          await tx.update(employeeHistoryTable).set(fields).where(eq(employeeHistoryTable.id, historyId));
        } else {
          await tx.insert(employeeHistoryTable).values({
            id: historyId,
            employeeId,
            ...fields,
            createdAtUTC: now,
            createdBy: sessionUser.id
          });
        }
      }

      const existingIdCards = id
        ? await tx.select({ id: employeeIdCardTable.id }).from(employeeIdCardTable).where(eq(employeeIdCardTable.employeeId, employeeId))
        : [];
      const requestedIdCardIds = new Set(employee.idCards.flatMap(card => card.id ? [card.id] : []));
      const removedIdCardIds = existingIdCards.map(card => card.id).filter(cardId => !requestedIdCardIds.has(cardId));
      const removedIdCardImages = removedIdCardIds.length
        ? await tx.select({
            front: employeeIdCardTable.frontImageStorageName,
            back: employeeIdCardTable.backImageStorageName
          }).from(employeeIdCardTable).where(inArray(employeeIdCardTable.id, removedIdCardIds))
        : [];
      if (removedIdCardIds.length)
        await tx.delete(employeeIdCardTable).where(inArray(employeeIdCardTable.id, removedIdCardIds));

      for (const card of employee.idCards) {
        const cardId = card.id ?? uuidv4();
        const existing = card.id
          ? await tx.select({ id: employeeIdCardTable.id }).from(employeeIdCardTable)
            .where(and(eq(employeeIdCardTable.id, card.id), eq(employeeIdCardTable.employeeId, employeeId)))
          : [];
        if (card.id && !existing.length) {
          const [idInUse] = await tx.select({ id: employeeIdCardTable.id }).from(employeeIdCardTable)
            .where(eq(employeeIdCardTable.id, card.id));
          if (idInUse) throw new CustomError("ID card entry does not belong to this employee.");
        }
        const fields = {
          idType: card.idType,
          idNumber: card.idNumber,
          issueDate: card.issueDate ?? null,
          expiryDate: card.expiryDate ?? null,
          issuingCountry: card.issuingCountry ?? null,
          updatedAtUTC: now,
          updatedBy: sessionUser.id
        };
        if (existing.length) {
          await tx.update(employeeIdCardTable).set(fields).where(eq(employeeIdCardTable.id, cardId));
        } else {
          await tx.insert(employeeIdCardTable).values({
            id: cardId,
            employeeId,
            ...fields,
            createdAtUTC: now,
            createdBy: sessionUser.id
          });
        }
      }

      return [
        ...removedFiles.map(file => file.storageName),
        ...removedIdCardImages.flatMap(image => [image.front, image.back].filter((storageName): storageName is string => !!storageName))
      ];
    });

    return { employeeId, deletedStorageNames };
  }

  async employeeAddFiles(historyId: string, files: EmployeeFileInput[], sessionUser: SessionUser): Promise<void> {
    const [history] = await this.dbClient.db.select({ id: employeeHistoryTable.id }).from(employeeHistoryTable)
      .where(eq(employeeHistoryTable.id, historyId));
    if (!history) throw new CustomError("History entry was not found.");

    const [{ total }] = await this.dbClient.db.select({ total: count() })
      .from(employeeHistoryFileTable)
      .where(eq(employeeHistoryFileTable.historyId, historyId));
    if (Number(total) + files.length > MAX_FILES_PER_HISTORY)
      throw new CustomError(`A history entry can have no more than ${MAX_FILES_PER_HISTORY} files.`);

    if (files.length) {
      await this.dbClient.db.insert(employeeHistoryFileTable).values(files.map(file => ({
        ...file,
        historyId,
        createdAtUTC: new Date(),
        createdBy: sessionUser.id
      })));
    }
  }

  async employeeFindFile(id: string) {
    const [file] = await this.dbClient.db.select({
      id: employeeHistoryFileTable.id,
      historyId: employeeHistoryFileTable.historyId,
      fileName: employeeHistoryFileTable.fileName,
      storageName: employeeHistoryFileTable.storageName,
      contentType: employeeHistoryFileTable.contentType,
      fileSize: employeeHistoryFileTable.fileSize
    }).from(employeeHistoryFileTable).where(eq(employeeHistoryFileTable.id, id));
    return file ?? null;
  }

  async employeeDeleteFile(id: string): Promise<string | null> {
    const file = await this.employeeFindFile(id);
    if (!file) return null;
    await this.dbClient.db.delete(employeeHistoryFileTable).where(eq(employeeHistoryFileTable.id, id));
    return file.storageName;
  }

  async employeeUpdateIdCardImages(
    idCardId: string,
    images: Partial<Record<EmployeeIdCardImageSide, EmployeeIdCardImageInput>>,
    removeImages: EmployeeIdCardImageSide[],
    sessionUser: SessionUser
  ): Promise<string[]> {
    const [card] = await this.dbClient.db.select({
      frontStorageName: employeeIdCardTable.frontImageStorageName,
      backStorageName: employeeIdCardTable.backImageStorageName
    }).from(employeeIdCardTable).where(eq(employeeIdCardTable.id, idCardId));
    if (!card) throw new CustomError("ID card entry was not found.");

    const updates: {
      frontImageFileName?: string | null;
      frontImageStorageName?: string | null;
      frontImageContentType?: string | null;
      frontImageSize?: number | null;
      backImageFileName?: string | null;
      backImageStorageName?: string | null;
      backImageContentType?: string | null;
      backImageSize?: number | null;
      updatedAtUTC: Date;
      updatedBy: string;
    } = { updatedAtUTC: new Date(), updatedBy: sessionUser.id };
    const deletedStorageNames: string[] = [];

    for (const side of ["front", "back"] as const) {
      const image = images[side];
      const shouldRemove = removeImages.includes(side) && !image;
      if (!image && !shouldRemove) continue;

      const existingStorageName = side === "front" ? card.frontStorageName : card.backStorageName;
      if (existingStorageName) deletedStorageNames.push(existingStorageName);
      const prefix = side === "front" ? "frontImage" : "backImage";
      updates[`${prefix}FileName`] = image?.fileName ?? null;
      updates[`${prefix}StorageName`] = image?.storageName ?? null;
      updates[`${prefix}ContentType`] = image?.contentType ?? null;
      updates[`${prefix}Size`] = image?.fileSize ?? null;
    }

    if (deletedStorageNames.length || images.front || images.back) {
      await this.dbClient.db.update(employeeIdCardTable).set(updates).where(eq(employeeIdCardTable.id, idCardId));
    }
    return deletedStorageNames;
  }

  async employeeFindIdCardImage(idCardId: string, side: EmployeeIdCardImageSide): Promise<EmployeeIdCardImageInput | null> {
    const [card] = await this.dbClient.db.select({
      frontImageFileName: employeeIdCardTable.frontImageFileName,
      frontImageStorageName: employeeIdCardTable.frontImageStorageName,
      frontImageContentType: employeeIdCardTable.frontImageContentType,
      frontImageSize: employeeIdCardTable.frontImageSize,
      backImageFileName: employeeIdCardTable.backImageFileName,
      backImageStorageName: employeeIdCardTable.backImageStorageName,
      backImageContentType: employeeIdCardTable.backImageContentType,
      backImageSize: employeeIdCardTable.backImageSize
    }).from(employeeIdCardTable).where(eq(employeeIdCardTable.id, idCardId));
    if (!card) return null;

    const image = side === "front"
      ? { fileName: card.frontImageFileName, storageName: card.frontImageStorageName, contentType: card.frontImageContentType, fileSize: card.frontImageSize }
      : { fileName: card.backImageFileName, storageName: card.backImageStorageName, contentType: card.backImageContentType, fileSize: card.backImageSize };
    if (!image.fileName || !image.storageName || !image.contentType || image.fileSize === null) return null;
    return {
      fileName: image.fileName,
      storageName: image.storageName,
      contentType: image.contentType,
      fileSize: image.fileSize
    };
  }
}
