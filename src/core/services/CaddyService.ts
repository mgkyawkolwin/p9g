import { inject, injectable } from "inversify";
import { and, asc, eq, gte, isNotNull, lt, or } from "drizzle-orm";
import { alias } from "drizzle-orm/mysql-core";
import { v4 as uuidv4 } from "uuid";
import { TYPES } from "@/core/types";
import type { IDatabaseClient } from "@/lib/db/IDatabase";
import type { MySqlDbType } from "@/core/db/mysql/MySqlDatabase";
import { CADDY_ASSIGNMENT_DEFAULT_PRICES, HttpStatusCode } from "@/core/constants";
import { CustomError } from "@/lib/errors";
import { caddyAssignmentTable, caddyTable, userTable } from "@/core/orms/drizzle/mysql/schema";
import SessionUser from "@/core/models/dto/SessionUser";
import ICaddyService, { CaddyAssignmentInput, CaddyAssignmentRow, CaddyListRow } from "./contracts/ICaddyService";

@injectable()
export default class CaddyService implements ICaddyService {
  constructor(@inject(TYPES.IDatabase) private readonly dbClient: IDatabaseClient<MySqlDbType>) {}

  async caddyFindAll(location: string): Promise<CaddyListRow[]> {
    const createdByUser = alias(userTable, "caddyCreatedByUser");
    const updatedByUser = alias(userTable, "caddyUpdatedByUser");

    return this.dbClient.db.select({
      id: caddyTable.id,
      caddy_no: caddyTable.caddy_no,
      caddy_name: caddyTable.caddy_name,
      is_active: caddyTable.is_active,
      createdAtUTC: caddyTable.createdAtUTC,
      createdBy: caddyTable.createdBy,
      createdByName: createdByUser.name,
      updatedAtUTC: caddyTable.updatedAtUTC,
      updatedBy: caddyTable.updatedBy,
      updatedByName: updatedByUser.name
    })
      .from(caddyTable)
      .leftJoin(createdByUser, eq(createdByUser.id, caddyTable.createdBy))
      .leftJoin(updatedByUser, eq(updatedByUser.id, caddyTable.updatedBy))
      .where(eq(caddyTable.location, location))
      .orderBy(asc(caddyTable.caddy_no), asc(caddyTable.caddy_name));
  }

  async caddyFindForDate(location: string, assignmentDate: string): Promise<CaddyAssignmentRow[]> {
    const rows = await this.dbClient.db.select({
      caddy_id: caddyTable.id,
      caddy_no: caddyTable.caddy_no,
      caddy_name: caddyTable.caddy_name,
      korea_caddy_morning: caddyAssignmentTable.korea_caddy_morning,
      korea_caddy_morning_price: caddyAssignmentTable.korea_caddy_morning_price,
      korea_caddy_evening: caddyAssignmentTable.korea_caddy_evening,
      korea_caddy_evening_price: caddyAssignmentTable.korea_caddy_evening_price,
      thai_caddy: caddyAssignmentTable.thai_caddy,
      thai_caddy_price: caddyAssignmentTable.thai_caddy_price,
      forecaddy: caddyAssignmentTable.forecaddy,
      forecaddy_price: caddyAssignmentTable.forecaddy_price,
      m130: caddyAssignmentTable.m130,
      m130_body_price: caddyAssignmentTable.m130_body_price,
      m130_foot_price: caddyAssignmentTable.m130_foot_price,
      m300: caddyAssignmentTable.m300,
      m300_body_price: caddyAssignmentTable.m300_body_price,
      m300_foot_price: caddyAssignmentTable.m300_foot_price,
      m600: caddyAssignmentTable.m600,
      m600_body_price: caddyAssignmentTable.m600_body_price,
      m600_foot_price: caddyAssignmentTable.m600_foot_price,
      m730: caddyAssignmentTable.m730,
      m730_body_price: caddyAssignmentTable.m730_body_price,
      m730_foot_price: caddyAssignmentTable.m730_foot_price,
      total_caddy: caddyAssignmentTable.total_caddy,
      total_massage: caddyAssignmentTable.total_massage,
      total: caddyAssignmentTable.total,
      remark: caddyAssignmentTable.remark
    })
      .from(caddyTable)
      .leftJoin(caddyAssignmentTable, and(
        eq(caddyAssignmentTable.caddy_id, caddyTable.id),
        eq(caddyAssignmentTable.assignment_date, assignmentDate),
        eq(caddyAssignmentTable.location, location)
      ))
      .where(and(
        eq(caddyTable.location, location),
        or(isNotNull(caddyAssignmentTable.id), eq(caddyTable.is_active, true))
      ))
      .orderBy(asc(caddyTable.caddy_no), asc(caddyTable.caddy_name));

    return rows.map(row => ({
      ...row,
      assignment_date: assignmentDate,
      korea_caddy_morning_price: row.korea_caddy_morning_price ?? CADDY_ASSIGNMENT_DEFAULT_PRICES.korea_caddy_morning_price,
      korea_caddy_evening_price: row.korea_caddy_evening_price ?? CADDY_ASSIGNMENT_DEFAULT_PRICES.korea_caddy_evening_price,
      thai_caddy_price: row.thai_caddy_price ?? CADDY_ASSIGNMENT_DEFAULT_PRICES.thai_caddy_price,
      forecaddy_price: row.forecaddy_price ?? CADDY_ASSIGNMENT_DEFAULT_PRICES.forecaddy_price,
      korea_caddy_morning: row.korea_caddy_morning ?? false,
      korea_caddy_evening: row.korea_caddy_evening ?? false,
      thai_caddy: row.thai_caddy ?? false,
      forecaddy: row.forecaddy ?? false,
      m130: row.m130 ?? null,
      m130_body_price: row.m130_body_price ?? CADDY_ASSIGNMENT_DEFAULT_PRICES.m130_body_price,
      m130_foot_price: row.m130_foot_price ?? CADDY_ASSIGNMENT_DEFAULT_PRICES.m130_foot_price,
      m300: row.m300 ?? null,
      m300_body_price: row.m300_body_price ?? CADDY_ASSIGNMENT_DEFAULT_PRICES.m300_body_price,
      m300_foot_price: row.m300_foot_price ?? CADDY_ASSIGNMENT_DEFAULT_PRICES.m300_foot_price,
      m600: row.m600 ?? null,
      m600_body_price: row.m600_body_price ?? CADDY_ASSIGNMENT_DEFAULT_PRICES.m600_body_price,
      m600_foot_price: row.m600_foot_price ?? CADDY_ASSIGNMENT_DEFAULT_PRICES.m600_foot_price,
      m730: row.m730 ?? null,
      m730_body_price: row.m730_body_price ?? CADDY_ASSIGNMENT_DEFAULT_PRICES.m730_body_price,
      m730_foot_price: row.m730_foot_price ?? CADDY_ASSIGNMENT_DEFAULT_PRICES.m730_foot_price,
      total_caddy: row.total_caddy ?? 0,
      total_massage: row.total_massage ?? 0,
      total: row.total ?? 0,
      remark: row.remark ?? ""
    }));
  }

  async caddyFindForDateRange(location: string, fromDate: string, untilDate: string): Promise<CaddyAssignmentRow[]> {
    return this.dbClient.db.select({
      caddy_id: caddyAssignmentTable.caddy_id,
      assignment_date: caddyAssignmentTable.assignment_date,
      caddy_no: caddyTable.caddy_no,
      caddy_name: caddyTable.caddy_name,
      korea_caddy_morning: caddyAssignmentTable.korea_caddy_morning,
      korea_caddy_morning_price: caddyAssignmentTable.korea_caddy_morning_price,
      korea_caddy_evening: caddyAssignmentTable.korea_caddy_evening,
      korea_caddy_evening_price: caddyAssignmentTable.korea_caddy_evening_price,
      thai_caddy: caddyAssignmentTable.thai_caddy,
      thai_caddy_price: caddyAssignmentTable.thai_caddy_price,
      forecaddy: caddyAssignmentTable.forecaddy,
      forecaddy_price: caddyAssignmentTable.forecaddy_price,
      m130: caddyAssignmentTable.m130,
      m130_body_price: caddyAssignmentTable.m130_body_price,
      m130_foot_price: caddyAssignmentTable.m130_foot_price,
      m300: caddyAssignmentTable.m300,
      m300_body_price: caddyAssignmentTable.m300_body_price,
      m300_foot_price: caddyAssignmentTable.m300_foot_price,
      m600: caddyAssignmentTable.m600,
      m600_body_price: caddyAssignmentTable.m600_body_price,
      m600_foot_price: caddyAssignmentTable.m600_foot_price,
      m730: caddyAssignmentTable.m730,
      m730_body_price: caddyAssignmentTable.m730_body_price,
      m730_foot_price: caddyAssignmentTable.m730_foot_price,
      total_caddy: caddyAssignmentTable.total_caddy,
      total_massage: caddyAssignmentTable.total_massage,
      total: caddyAssignmentTable.total,
      remark: caddyAssignmentTable.remark
    })
      .from(caddyAssignmentTable)
      .innerJoin(caddyTable, eq(caddyTable.id, caddyAssignmentTable.caddy_id))
      .where(and(
        eq(caddyAssignmentTable.location, location),
        gte(caddyAssignmentTable.assignment_date, fromDate),
        lt(caddyAssignmentTable.assignment_date, untilDate)
      ))
      .orderBy(asc(caddyTable.caddy_name), asc(caddyAssignmentTable.assignment_date), asc(caddyTable.caddy_no));
  }

  async caddyCreate(input: { caddy_no: string; caddy_name: string; is_active: boolean }, sessionUser: SessionUser): Promise<{ id: string }> {
    const location = sessionUser.location;
    if (!location) throw new CustomError("Location is required.", HttpStatusCode.BadRequest);

    const [existing] = await this.dbClient.db.select({ id: caddyTable.id })
      .from(caddyTable)
      .where(and(eq(caddyTable.location, location), eq(caddyTable.caddy_no, input.caddy_no)))
      .limit(1);
    if (existing) throw new CustomError("A caddy with this number already exists at this location.", HttpStatusCode.BadRequest);

    const id = uuidv4();
    await this.dbClient.db.insert(caddyTable).values({
      id,
      caddy_no: input.caddy_no,
      caddy_name: input.caddy_name,
      location,
      is_active: input.is_active,
      createdBy: sessionUser.id,
      updatedBy: sessionUser.id
    });
    return { id };
  }

  async caddyUpdate(id: string, input: { caddy_no: string; caddy_name: string; is_active: boolean }, sessionUser: SessionUser): Promise<void> {
    const location = sessionUser.location;
    if (!location) throw new CustomError("Location is required.", HttpStatusCode.BadRequest);

    const [caddy] = await this.dbClient.db.select({ id: caddyTable.id })
      .from(caddyTable)
      .where(and(eq(caddyTable.id, id), eq(caddyTable.location, location)))
      .limit(1);
    if (!caddy) throw new CustomError("Caddy was not found at this location.", HttpStatusCode.NotFound);

    const [duplicate] = await this.dbClient.db.select({ id: caddyTable.id })
      .from(caddyTable)
      .where(and(eq(caddyTable.location, location), eq(caddyTable.caddy_no, input.caddy_no)))
      .limit(1);
    if (duplicate && duplicate.id !== id)
      throw new CustomError("A caddy with this number already exists at this location.", HttpStatusCode.BadRequest);

    await this.dbClient.db.update(caddyTable)
      .set({
        caddy_no: input.caddy_no,
        caddy_name: input.caddy_name,
        is_active: input.is_active,
        updatedAtUTC: new Date(),
        updatedBy: sessionUser.id
      })
      .where(and(eq(caddyTable.id, id), eq(caddyTable.location, location)));
  }

  async caddySaveAssignment(input: CaddyAssignmentInput, sessionUser: SessionUser): Promise<void> {
    const location = sessionUser.location;
    if (!location) throw new CustomError("Location is required.", HttpStatusCode.BadRequest);

    const [caddy] = await this.dbClient.db.select({ id: caddyTable.id })
      .from(caddyTable)
      .where(and(eq(caddyTable.id, input.caddy_id), eq(caddyTable.location, location)))
      .limit(1);
    if (!caddy) throw new CustomError("Caddy was not found at this location.", HttpStatusCode.BadRequest);

    const updatedAtUTC = new Date();
    await this.dbClient.db.insert(caddyAssignmentTable).values({
      id: uuidv4(),
      ...input,
      location,
      createdBy: sessionUser.id,
      updatedBy: sessionUser.id
    }).onDuplicateKeyUpdate({
      set: {
        ...input,
        location,
        updatedAtUTC,
        updatedBy: sessionUser.id
      }
    });
  }
}
