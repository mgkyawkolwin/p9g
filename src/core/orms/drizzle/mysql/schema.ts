import { relations } from "drizzle-orm";
import { binary, boolean, char, date, datetime, decimal, int, mysqlTable, smallint, tinyint, varchar, text, mysqlEnum, bigint } from "drizzle-orm/mysql-core";
import { v4 as uuidv4 } from 'uuid';


export const billTable = mysqlTable("bill", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  dateUTC: datetime("dateUTC"),
  paymentMode: varchar("paymentMode", { length: 10 }).notNull(),
  paymentType: varchar("paymentType", { length: 10 }).notNull(),
  reservationId: char("reservationId").notNull().references(() => reservationTable.id, { onDelete: 'set null' }),
  itemName: varchar("itemName", { length: 100 }).notNull(),
  unitPrice: decimal("unitPrice").notNull(),
  quantity: tinyint("quantity").notNull(),
  amount: decimal("amount").notNull(),
  isPaid: boolean("isPaid").notNull(),
  paidOnUTC: datetime("paidOnUTC"),
  currency: char("currency", { length: 3 }),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});


export const configTable = mysqlTable("config", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  group: varchar("group", { length: 50 }).notNull(),
  value: varchar("value", { length: 50 }).notNull(),
  text: varchar("text", { length: 50 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const customerTable = mysqlTable("customer", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  name: varchar("name", { length: 255 }),
  englishName: varchar("englishName", { length: 255 }).notNull(),
  dob: varchar("dob", { length: 50 }),
  passport: varchar("passport", { length: 50 }),
  nationalId: varchar("nationalId", { length: 50 }),
  gender: varchar("gender", { length: 10 }),
  address: varchar("address", { length: 255 }),
  remarks: varchar("remarks", { length: 1024 }),
  country: varchar("country", { length: 50 }),
  phone: varchar("phone", { length: 50 }),
  email: varchar("email", { length: 50 }),
  emergencyContactName: varchar("emergencyContactName", { length: 255 }),
  emergencyContactPhone: varchar("emergencyContactPhone", { length: 50 }),
  emergencyContactRelation: varchar("emergencyContactRelation", { length: 100 }),
  companyName: varchar("companyName", { length: 255 }),
  position: varchar("position", { length: 255 }),
  handicap: varchar("handicap", { length: 255 }),
  homeClub: varchar("homeClub", { length: 255 }),
  yearsPlaying: varchar("yearsPlaying", { length: 255 }),
  playingHand: varchar("playingHand", { length: 255 }),
  caddiePreference: varchar("caddiePreference", { length: 255 }),
  numberOfPlayers: varchar("numberOfPlayers", { length: 255 }),
  bookingChannel: varchar("bookingChannel", { length: 255 }),
  visitPurpose: varchar("visitPurpose", { length: 255 }),
  membershipStatus: varchar("membershipStatus", { length: 255 }),
  membershipNo: varchar("membershipNo", { length: 255 }),
  introducedBy: varchar("introducedBy", { length: 255 }),
  interestedInMembership: varchar("interestedInMembership", { length: 255 }),
  foodAllergy: varchar("foodAllergy", { length: 255 }),
  drink: varchar("drink", { length: 255 }),
  preferredTeeTime: varchar("preferredTeeTime", { length: 100 }),
  language: varchar("language", { length: 100 }),
  specialNote: varchar("specialNote", { length: 1024 }),
  medicalConditions: varchar("medicalConditions", { length: 1024 }),
  pacemakerStent: varchar("pacemakerStent", { length: 255 }),
  regularMedication: varchar("regularMedication", { length: 1024 }),
  drugAllergy: varchar("drugAllergy", { length: 1024 }),
  walkingTheCourse: varchar("walkingTheCourse", { length: 255 }),
  dizzyShortOfBreathWhenWalking: varchar("dizzyShortOfBreathWhenWalking", { length: 255 }),
  doctorNamePhone: varchar("doctorNamePhone", { length: 255 }),
  visitedMyanmarBefore: varchar("visitedMyanmarBefore", { length: 255 }),
  myanmarVisitNo: varchar("myanmarVisitNo", { length: 255 }),
  previousMyanmarVisit: varchar("previousMyanmarVisit", { length: 1024 }),
  myanmarInterest: varchar("myanmarInterest", { length: 1024 }),
  myanmarPlacesToVisit: varchar("myanmarPlacesToVisit", { length: 1024 }),
  isBlackListed: boolean("isBlackListed").default(false).notNull(),
  isDeleted: boolean("isDeleted").default(false).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const feedbackTable = mysqlTable("feedback", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  reservationId: char("reservationId", { length: 36 }).notNull().references(() => reservationTable.id, { onDelete: 'restrict' } ),
  customerId: char("customerId", { length: 36 }).references(() => customerTable.id, { onDelete: 'restrict' } ),
  feedback: text("feedback"),
  isTaskCreated: boolean("isTaskCreated").notNull().default(false),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const taskTable = mysqlTable("task", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  reservationId: char("reservationId", { length: 36 }).references(() => reservationTable.id, { onDelete: 'restrict' } ),
  customerId: char("customerId", { length: 36 }).references(() => customerTable.id, { onDelete: 'restrict' } ),
  location: varchar("location", { length: 50 }),
  description: text("description").notNull(),
  department: varchar("department", { length: 50 }),
  status: varchar("status", { length: 50 }).notNull(),
  remark: varchar("remark", { length: 255 }),
  targetCompletionDateTime: datetime("targetCompletionDateTime", { mode: 'date', fsp: 3 }),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const logErrorTable = mysqlTable("logError", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  userId: char("userId", { length: 36 }),
  datetime: datetime("datetime").notNull(),
  detail: varchar("detail", { length: 500 }).notNull()
});

export const invoiceTable = mysqlTable("invoice", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  invoiceNumber: varchar("invoiceNumber", { length: 50 }).notNull(),
  invoiceDate: datetime("invoiceDate", { mode: 'date', fsp: 3 }).notNull(),
  agentName: varchar("agentName", { length: 255 }),
  customerName: varchar("customerName", { length: 255 }).notNull(),
  pax: varchar("pax", { length: 50 }),
  depositKWR: decimal("depositKWR").notNull().default("0"),
  depositTHB: decimal("depositTHB").notNull().default("0"),
  depositUSD: decimal("depositUSD").notNull().default("0"),
  totalAmountKWR: decimal("totalAmountKWR").notNull().default("0"),
  totalAmountTHB: decimal("totalAmountTHB").notNull().default("0"),
  totalAmountUSD: decimal("totalAmountUSD").notNull().default("0"),
  dueAmountKWR: decimal("dueAmountKWR").notNull().default("0"),
  dueAmountTHB: decimal("dueAmountTHB").notNull().default("0"),
  dueAmountUSD: decimal("dueAmountUSD").notNull().default("0"),
  status: varchar("status", { length: 20 }).notNull(),
  included: varchar("included", { length: 1000 }),
  notIncluded: text("notIncluded"),
  note: varchar("note", { length: 1000 }),
  bookingSource: varchar("bookingSource", { length: 50 }),
  bookingPerson: varchar("bookingPerson", { length: 50 }),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
}, (table) => {
    return {
        charset: 'utf8mb4',
        collate: 'utf8mb4_unicode_ci',
    };
});

export const simpleInvoiceItemTable = mysqlTable("simpleInvoiceItem", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  invoiceId: char("invoiceId", { length: 36 }).notNull().references(() => invoiceTable.id, { onDelete: 'cascade' }),
  description: varchar("description", { length: 500 }).notNull(),
  amountKWR: decimal("amountKWR").notNull().default("0"),
  amountTHB: decimal("amountTHB").notNull().default("0"),
  amountUSD: decimal("amountUSD").notNull().default("0"),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const bookingInvoiceItemTable = mysqlTable("bookingInvoiceItem", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  invoiceId: char("invoiceId", { length: 36 }).notNull().references(() => invoiceTable.id, { onDelete: 'cascade' }),
  description: varchar("description", { length: 500 }).notNull(),
  location: varchar("location", { length: 255 }),
  startDate: datetime("startDate", { mode: 'date', fsp: 3 }),
  endDate: datetime("endDate", { mode: 'date', fsp: 3 }),
  pax: smallint("pax").notNull().default(0),
  rateKWR: decimal("rateKWR").notNull().default("0"),
  rateTHB: decimal("rateTHB").notNull().default("0"),
  rateUSD: decimal("rateUSD").notNull().default("0"),
  amountKWR: decimal("amountKWR").notNull().default("0"),
  amountTHB: decimal("amountTHB").notNull().default("0"),
  amountUSD: decimal("amountUSD").notNull().default("0"),
  noOfRooms: smallint("noOfRooms").notNull().default(0),
  noOfDays: smallint("noOfDays").notNull().default(0),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const mediaTable = mysqlTable("media", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  reservationId: char("reservationId", { length: 36 }).references(() => reservationTable.id, { onDelete: 'restrict' } ),
  mediaGroupId: char("mediaGroupId", { length: 36 }).notNull().references(() => configTable.id, { onDelete: 'restrict' } ),
  customerId: char("customerId", { length: 36 }).references(() => customerTable.id, { onDelete: 'set null' } ),
  url: varchar("url", { length: 500 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const paymentTable = mysqlTable("payment", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  reservationId: char("reservationId", { length: 36 }).notNull(),
  paymentDateUTC: datetime("paymentDateUTC").notNull(),
  paymentType: varchar("paymentType", { length: 10 }).notNull(),
  amount: decimal("amount").notNull(),
  amountInCurrency: decimal("amountInCurrency").notNull(),
  currency: char("currency", { length: 3 }).notNull(),
  paymentMode: varchar("paymentMode", { length: 10 }).notNull(),
  remark: varchar("remark", { length: 200 }),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const pookieTable = mysqlTable("pookie", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  date: datetime("date", { mode: 'date', fsp: 3 }).notNull(),
  hole: varchar("hole", { length: 10 }).notNull(),
  isBusy: boolean("isBusy").notNull(),
  location: varchar("location", { length: 10 }).notNull(),
  noOfPeople: tinyint("noOfPeople").notNull(),
  rooms: varchar("rooms", { length: 50 }).notNull(),
  time: datetime("time", { mode: 'date', fsp: 3 }).notNull(),
  rowVersion: char("rowVersion", { length: 36 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const pookieConfigTable = mysqlTable("pookieConfig", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  contactUrl: varchar("contactUrl", {length: 500}).notNull(),
  key: char("key", {length: 36}).notNull(),
  version: varchar("version", {length: 10}).notNull(),
  seeResultUntil: int("seeResultUntil").notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const pookieDeviceTable = mysqlTable("pookieDevice", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  deviceId: varchar("deviceId", {length: 50}).notNull(),
  isBlocked: boolean("isBlocked").notNull(),
  lastRequestAtUTC: datetime("lastRequestAtUTC", { mode: 'date', fsp: 3 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const prepaidTable = mysqlTable("prepaid", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  value: varchar("value", { length: 50 }).notNull(),
  text: varchar("text", { length: 50 }).notNull(),
  days: int("days").notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const prepaidPackageTable = mysqlTable("prepaidPackage", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  customerId: char("customerId", { length: 36 }).notNull().references(() => customerTable.id, { onDelete: 'restrict' }),
  effectiveStartDate: datetime("effectiveStartDate", { mode: 'date', fsp: 3 }).notNull(),
  effectiveEndDate: datetime("effectiveEndDate", { mode: 'date', fsp: 3 }).notNull(),
  noOfDays: smallint("noOfDays").notNull(),
  daysUsed: smallint("daysUsed").notNull().default(0),
  packageStatus: varchar("packageStatus", { length: 10 }).notNull().default("New"),
  price: decimal("price").notNull().default("0"),
  paidAmount: decimal("paidAmount").notNull().default("0"),
  paymentStatus: varchar("paymentStatus", { length: 10 }).notNull().default("Unpaid"),
  remark: varchar("remark", { length: 500 }),
  prepaidPackageTypeId: char("prepaidPackageTypeId", { length: 36 }).notNull().references(() => prepaidTable.id),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const packagePaymentTable = mysqlTable("packagePayment", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  prepaidPackageId: char("prepaidPackageId", { length: 36 }).notNull().references(() => prepaidPackageTable.id, { onDelete: 'cascade' }),
  amount: decimal("amount").notNull(),
  paymentDateTimeUTC: datetime("paymentDateTimeUTC", { mode: 'date', fsp: 3 }).notNull(),
  currency: char("currency", { length: 3 }).notNull(),
  paymentMode: varchar("paymentMode", { length: 10 }).notNull().default("CASH"),
  remark: varchar("remark", { length: 500 }),
  description: varchar("description", { length: 200 }),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const promotionTable = mysqlTable("promotion", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  value: varchar("value", { length: 50 }).notNull(),
  text: varchar("text", { length: 50 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const reservationTable = mysqlTable("reservation", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  reservationTypeId: char("reservationTypeId", { length: 36 }).notNull().references(() => configTable.id),
  invoiceStatusId: char("invoiceStatusId", { length: 36 }).notNull().references(() => configTable.id),
  invoiceNumber: varchar("invoiceNumber", { length: 10 }),
  tourCompany: varchar("tourCompany", { length: 100 }),
  arrivalDateTime: datetime("arrivalDateTime"),
  arrivalFlight: varchar("arrivalFlight", { length: 50 }),
  bookingSource: varchar("bookingSource", { length: 50}),
  departureDateTime: datetime("departureDateTime"),
  departureFlight: varchar("departureFlight", { length: 50 }),
  checkInDate: datetime("checkInDate"),
  checkOutDate: datetime("checkOutDate"),
  noOfDays: smallint("noOfDays"),
  depositAmount: int("depositAmount"),
  depositAmountInCurrency: int("depositAmountInCurrency"),
  depositCurrency: char("depositCurrency", { length: 3 }),
  depositDateUTC: date("depositDateUTC"),
  depositPaymentMode: varchar("depositPaymentMode", { length: 10 }),
  roomNo: varchar("roomNo", { length: 10 }),
  isSingleOccupancy: boolean("isSingleOccupancy"),
  noOfGuests: tinyint("noOfGuests"),
  pickUpTypeId: char("pickUpTypeId", { length: 36 }).references(() => configTable.id),
  pickUpFee: tinyint("pickUpFee"),
  pickUpFeeCurrency: char("pickUpFeeCurrency", { length: 3 }),
  pickUpFeePaidOnUTC: datetime("pickUpFeePaidOnUTC"),
  pickUpCarNo: varchar("pickUpCarNo", { length: 10 }),
  pickUpDriver: varchar("pickUpDriver", { length: 50 }),
  prepaidCode: char('prepaidCode', { length: 36 }),
  prepaidPackageId: char("prepaidPackageId", { length: 36 }).references(() => prepaidTable.id),
  promotionPackageId: char("promotionPackageId", { length: 36 }).references(() => promotionTable.id),
  dropOffTypeId: char("dropOffTypeId", { length: 36 }).references(() => configTable.id),
  dropOffFee: tinyint("dropOffFee"),
  dropOffFeeCurrency: char("dropOffFeeCurrency", { length: 3 }),
  dropOffFeePaidOnUTC: datetime("dropOffFeePaidOnUTC"),
  dropOffCarNo: varchar("dropOffCarNo", { length: 10 }),
  dropOffDriver: varchar("dropOffDriver", { length: 50 }),
  reservationStatusId: char("reservationStatusId", { length: 36 }).notNull().references(() => configTable.id),
  remark: varchar("remark", { length: 500 }),
  paymentRemark: varchar("paymentRemark", { length: 500 }),
  totalAmount: decimal("totalAmount"),
  paidAmount: decimal("paidAmount"),
  discountAmount: decimal("discountAmount"),
  tax: decimal("tax"),
  taxAmount: decimal("taxAmount"),
  pickupRemark: varchar("pickupRemark", { length: 500 }),
  dropOffRemark: varchar("dropOffRemark", { length: 500 }),
  netAmount: decimal("netAmount"),
  dueAmount: decimal("dueAmount"),
  golfCart: varchar("golfCart", { length: 20 }),
  // feedback: text("feedback"),
  location: varchar("location", { length: 10 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const reservationLogTable = mysqlTable("reservation_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  reservationTypeId: char("reservationTypeId", { length: 36 }).notNull().references(() => configTable.id),
  invoiceStatusId: char("invoiceStatusId", { length: 36 }).notNull().references(() => configTable.id),
  invoiceNumber: varchar("invoiceNumber", { length: 10 }),
  tourCompany: varchar("tourCompany", { length: 100 }),
  arrivalDateTime: datetime("arrivalDateTime"),
  arrivalFlight: varchar("arrivalFlight", { length: 50 }),
  bookingSource: varchar("bookingSource", { length: 50}),
  departureDateTime: datetime("departureDateTime"),
  departureFlight: varchar("departureFlight", { length: 50 }),
  checkInDate: datetime("checkInDate"),
  checkOutDate: datetime("checkOutDate"),
  noOfDays: smallint("noOfDays"),
  depositAmount: int("depositAmount"),
  depositAmountInCurrency: int("depositAmountInCurrency"),
  depositCurrency: char("depositCurrency", { length: 3 }),
  depositDateUTC: date("depositDateUTC"),
  depositPaymentMode: varchar("depositPaymentMode", { length: 10 }),
  roomNo: varchar("roomNo", { length: 10 }),
  isSingleOccupancy: boolean("isSingleOccupancy"),
  noOfGuests: tinyint("noOfGuests"),
  pickUpTypeId: char("pickUpTypeId", { length: 36 }).references(() => configTable.id),
  pickUpFee: tinyint("pickUpFee"),
  pickUpFeeCurrency: char("pickUpFeeCurrency", { length: 3 }),
  pickUpFeePaidOnUTC: datetime("pickUpFeePaidOnUTC"),
  pickUpCarNo: varchar("pickUpCarNo", { length: 10 }),
  pickUpDriver: varchar("pickUpDriver", { length: 50 }),
  prepaidCode: char('prepaidCode', { length: 36 }),
  prepaidPackageId: char("prepaidPackageId", { length: 36 }).references(() => prepaidTable.id),
  promotionPackageId: char("promotionPackageId", { length: 36 }).references(() => promotionTable.id),
  dropOffTypeId: char("dropOffTypeId", { length: 36 }).references(() => configTable.id),
  dropOffFee: tinyint("dropOffFee"),
  dropOffFeeCurrency: char("dropOffFeeCurrency", { length: 3 }),
  dropOffFeePaidOnUTC: datetime("dropOffFeePaidOnUTC"),
  dropOffCarNo: varchar("dropOffCarNo", { length: 10 }),
  dropOffDriver: varchar("dropOffDriver", { length: 50 }),
  reservationStatusId: char("reservationStatusId", { length: 36 }).notNull().references(() => configTable.id),
  remark: varchar("remark", { length: 500 }),
  paymentRemark: varchar("paymentRemark", { length: 500 }),
  totalAmount: decimal("totalAmount"),
  paidAmount: decimal("paidAmount"),
  discountAmount: decimal("discountAmount"),
  tax: decimal("tax"),
  taxAmount: decimal("taxAmount"),
  pickupRemark: varchar("pickupRemark", { length: 500 }),
  dropOffRemark: varchar("dropOffRemark", { length: 500 }),
  netAmount: decimal("netAmount"),
  dueAmount: decimal("dueAmount"),
  golfCart: varchar("golfCart", { length: 20 }),
  // feedback: text("feedback"),
  location: varchar("location", { length: 10 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const reservationCustomerTable = mysqlTable("reservationCustomer", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  reservationId: char("reservationId", { length: 36 }).notNull().references(() => reservationTable.id, { onDelete: 'set null' }),
  customerId: char("customerId", { length: 36 }).notNull().references(() => customerTable.id, { onDelete: 'set null' }),
  tdacStatusId: char("tdacStatusId", { length: 36 }).notNull().references(() => configTable.id, { onDelete: 'set null' }),
  // tdacFileUrl: varchar("tdacFileUrl", {length: 50}),
  baggageTransfer: varchar("baggageTransfer", { length: 10 }),
  visaRequired: boolean("visaRequired").default(false).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const packageUsageTable = mysqlTable("packageUsage", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  reservationId: char("reservationId", { length: 36 }).notNull().references(() => reservationTable.id, { onDelete: 'cascade' }),
  customerId: char("customerId", { length: 36 }).notNull().references(() => customerTable.id, { onDelete: 'restrict' }),
  prepaidPackageId: char("prepaidPackageId", { length: 36 }).notNull().references(() => prepaidPackageTable.id, { onDelete: 'restrict' }),
  startDate: datetime("startDate", { mode: 'date', fsp: 3 }).notNull(),
  endDate: datetime("endDate", { mode: 'date', fsp: 3 }).notNull(),
  days: smallint("days").notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const roomTable = mysqlTable("room", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  roomNo: varchar("roomNo", { length: 50 }).notNull().references(() => roomTypeTable.id),
  roomTypeId: char("roomTypeId", { length: 36 }).notNull(),
  isAvailable: boolean("isAvailable").default(true).notNull(),
  location: varchar("location", { length: 10 }),
  zone: varchar("zone", { length: 10 }).notNull(),
  bedType: varchar("bedType", { length: 10 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const roomChargeTable = mysqlTable("roomCharge", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  reservationId: char("reservationId", { length: 36 }).notNull().references(() => reservationTable.id, { onDelete: 'set null' }),
  startDate: datetime("startDate"),
  endDate: datetime("endDate"),
  roomId: char("roomId"),
  roomTypeId: char("roomTypeId", { length: 36 }).notNull(),
  roomRate: decimal("roomRate").notNull(),
  roomSurcharge: decimal("roomSurcharge").notNull(),
  singleRate: decimal("singleRate").notNull(),
  seasonSurcharge: decimal("seasonSurcharge").notNull(),
  extraBedRate: decimal("extraBedRate").notNull(),
  totalRate: decimal("totalRate").notNull(),
  noOfDays: tinyint("noOfDays").notNull(),
  totalAmount: decimal("totalAmount").notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const roomChargeLogTable = mysqlTable("roomCharge_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  reservationId: char("reservationId", { length: 36 }).notNull().references(() => reservationTable.id, { onDelete: 'set null' }),
  startDate: datetime("startDate"),
  endDate: datetime("endDate"),
  roomId: char("roomId"),
  roomTypeId: char("roomTypeId", { length: 36 }).notNull(),
  roomRate: decimal("roomRate").notNull(),
  roomSurcharge: decimal("roomSurcharge").notNull(),
  singleRate: decimal("singleRate").notNull(),
  seasonSurcharge: decimal("seasonSurcharge").notNull(),
  extraBedRate: decimal("extraBedRate").notNull(),
  totalRate: decimal("totalRate").notNull(),
  noOfDays: tinyint("noOfDays").notNull(),
  totalAmount: decimal("totalAmount").notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const roomReservationTable = mysqlTable("roomReservation", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  roomId: char("roomId", { length: 36 }).notNull().references(() => roomTable.id),
  reservationId: char("reservationId", { length: 36 }).notNull().references(() => reservationTable.id),
  noOfExtraBed: tinyint().default(0),
  checkInDate: datetime("checkInDate", { mode: 'date', fsp: 3 }).notNull(),
  checkOutDate: datetime("checkOutDate", { mode: 'date', fsp: 3 }).notNull(),
  isSingleOccupancy: boolean("isSingleOccupancy"),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const roomRateTable = mysqlTable("roomRate", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  roomTypeId: char("roomTypeId", { length: 36 }).notNull(),
  roomRate: decimal("roomRate").notNull(),
  singleRate: decimal("singleRate").notNull(),
  roomSurcharge: decimal("roomSurcharge").notNull(),
  seasonSurcharge: decimal("seasonSurcharge").notNull(),
  extraBedRate: decimal("extraBedRate").notNull(),
  month: tinyint("month").notNull(),
  location: varchar("location", { length: 10 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const roomTypeTable = mysqlTable("roomType", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  roomType: varchar("roomType", { length: 50 }).notNull(),
  roomTypeText: varchar("roomTypeText", { length: 50 }).notNull(),
  maxOccupancy: tinyint("maxOccupancy"),
  isDoubleBed: binary("isDoubleBed"),
  location: varchar("location", { length: 10 }),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const userTable = mysqlTable("user", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  userName: varchar("userName", { length: 255 }).notNull().unique(),
  email: varchar("email", { length: 255 }).unique(),
  password: varchar('password', { length: 100 }).notNull(),
  //role: varchar("role", { length: 50 }).$type<"ADMIN" | "MANAGER" | "USER">().default("USER"),
  role: varchar("role", { length: 50 }).notNull(),
  location: varchar("location", { length: 10 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const versionTable = mysqlTable("version", {
  id: char("id", { length: 36 }).$defaultFn(uuidv4).primaryKey(),
  version: varchar("version", { length: 10 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull()
});

export const billLogTable = mysqlTable("bill_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  dateUTC: datetime("dateUTC"),
  paymentMode: varchar("paymentMode", { length: 10 }).notNull(),
  paymentType: varchar("paymentType", { length: 10 }).notNull(),
  reservationId: char("reservationId").notNull(),
  itemName: varchar("itemName", { length: 100 }).notNull(),
  unitPrice: decimal("unitPrice").notNull(),
  quantity: tinyint("quantity").notNull(),
  amount: decimal("amount").notNull(),
  isPaid: boolean("isPaid").notNull(),
  paidOnUTC: datetime("paidOnUTC"),
  currency: char("currency", { length: 3 }),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const configLogTable = mysqlTable("config_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  group: varchar("group", { length: 50 }).notNull(),
  value: varchar("value", { length: 50 }).notNull(),
  text: varchar("text", { length: 50 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const customerLogTable = mysqlTable("customer_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  name: varchar("name", { length: 255 }),
  englishName: varchar("englishName", { length: 255 }).notNull(),
  dob: varchar("dob", { length: 50 }),
  passport: varchar("passport", { length: 50 }),
  nationalId: varchar("nationalId", { length: 50 }),
  gender: varchar("gender", { length: 10 }),
  address: varchar("address", { length: 255 }),
  remarks: varchar("remarks", { length: 1024 }),
  country: varchar("country", { length: 50 }),
  phone: varchar("phone", { length: 50 }),
  email: varchar("email", { length: 50 }),
  emergencyContactName: varchar("emergencyContactName", { length: 255 }),
  emergencyContactPhone: varchar("emergencyContactPhone", { length: 50 }),
  emergencyContactRelation: varchar("emergencyContactRelation", { length: 100 }),
  companyName: varchar("companyName", { length: 255 }),
  position: varchar("position", { length: 255 }),
  handicap: varchar("handicap", { length: 255 }),
  homeClub: varchar("homeClub", { length: 255 }),
  yearsPlaying: varchar("yearsPlaying", { length: 255 }),
  playingHand: varchar("playingHand", { length: 255 }),
  caddiePreference: varchar("caddiePreference", { length: 255 }),
  numberOfPlayers: varchar("numberOfPlayers", { length: 255 }),
  bookingChannel: varchar("bookingChannel", { length: 255 }),
  visitPurpose: varchar("visitPurpose", { length: 255 }),
  membershipStatus: varchar("membershipStatus", { length: 255 }),
  membershipNo: varchar("membershipNo", { length: 255 }),
  introducedBy: varchar("introducedBy", { length: 255 }),
  interestedInMembership: varchar("interestedInMembership", { length: 255 }),
  foodAllergy: varchar("foodAllergy", { length: 255 }),
  drink: varchar("drink", { length: 255 }),
  preferredTeeTime: varchar("preferredTeeTime", { length: 100 }),
  language: varchar("language", { length: 100 }),
  specialNote: varchar("specialNote", { length: 1024 }),
  medicalConditions: varchar("medicalConditions", { length: 1024 }),
  pacemakerStent: varchar("pacemakerStent", { length: 255 }),
  regularMedication: varchar("regularMedication", { length: 1024 }),
  drugAllergy: varchar("drugAllergy", { length: 1024 }),
  walkingTheCourse: varchar("walkingTheCourse", { length: 255 }),
  dizzyShortOfBreathWhenWalking: varchar("dizzyShortOfBreathWhenWalking", { length: 255 }),
  doctorNamePhone: varchar("doctorNamePhone", { length: 255 }),
  visitedMyanmarBefore: varchar("visitedMyanmarBefore", { length: 255 }),
  myanmarVisitNo: varchar("myanmarVisitNo", { length: 255 }),
  previousMyanmarVisit: varchar("previousMyanmarVisit", { length: 1024 }),
  myanmarInterest: varchar("myanmarInterest", { length: 1024 }),
  myanmarPlacesToVisit: varchar("myanmarPlacesToVisit", { length: 1024 }),
  isBlackListed: boolean("isBlackListed").default(false).notNull(),
  isDeleted: boolean("isDeleted").default(false).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const feedbackLogTable = mysqlTable("feedback_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  reservationId: char("reservationId", { length: 36 }).notNull(),
  customerId: char("customerId", { length: 36 }),
  feedback: text("feedback"),
  isTaskCreated: boolean("isTaskCreated").notNull().default(false),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const taskLogTable = mysqlTable("task_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  reservationId: char("reservationId", { length: 36 }),
  customerId: char("customerId", { length: 36 }),
  description: text("description").notNull(),
  department: varchar("department", { length: 50 }),
  status: varchar("status", { length: 50 }).notNull(),
  remark: varchar("remark", { length: 255 }),
  targetCompletionDateTime: datetime("targetCompletionDateTime", { mode: 'date', fsp: 3 }),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const invoiceLogTable = mysqlTable("invoice_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  invoiceNumber: varchar("invoiceNumber", { length: 50 }).notNull(),
  invoiceDate: datetime("invoiceDate", { mode: 'date', fsp: 3 }).notNull(),
  agentName: varchar("agentName", { length: 255 }),
  customerName: varchar("customerName", { length: 255 }).notNull(),
  pax: varchar("pax", { length: 50 }),
  depositKWR: decimal("depositKWR").notNull().default("0"),
  depositTHB: decimal("depositTHB").notNull().default("0"),
  depositUSD: decimal("depositUSD").notNull().default("0"),
  totalAmountKWR: decimal("totalAmountKWR").notNull().default("0"),
  totalAmountTHB: decimal("totalAmountTHB").notNull().default("0"),
  totalAmountUSD: decimal("totalAmountUSD").notNull().default("0"),
  dueAmountKWR: decimal("dueAmountKWR").notNull().default("0"),
  dueAmountTHB: decimal("dueAmountTHB").notNull().default("0"),
  dueAmountUSD: decimal("dueAmountUSD").notNull().default("0"),
  status: varchar("status", { length: 20 }).notNull(),
  included: varchar("included", { length: 1000 }),
  notIncluded: text("notIncluded"),
  note: varchar("note", { length: 1000 }),
  bookingSource: varchar("bookingSource", { length: 50 }),
  bookingPerson: varchar("bookingPerson", { length: 50 }),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const simpleInvoiceItemLogTable = mysqlTable("simpleInvoiceItem_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  invoiceId: char("invoiceId", { length: 36 }).notNull(),
  description: varchar("description", { length: 500 }).notNull(),
  amountKWR: decimal("amountKWR").notNull().default("0"),
  amountTHB: decimal("amountTHB").notNull().default("0"),
  amountUSD: decimal("amountUSD").notNull().default("0"),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const bookingInvoiceItemLogTable = mysqlTable("bookingInvoiceItem_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  invoiceId: char("invoiceId", { length: 36 }).notNull(),
  description: varchar("description", { length: 500 }).notNull(),
  location: varchar("location", { length: 255 }),
  startDate: datetime("startDate", { mode: 'date', fsp: 3 }),
  endDate: datetime("endDate", { mode: 'date', fsp: 3 }),
  pax: smallint("pax").notNull().default(0),
  rateKWR: decimal("rateKWR").notNull().default("0"),
  rateTHB: decimal("rateTHB").notNull().default("0"),
  rateUSD: decimal("rateUSD").notNull().default("0"),
  amountKWR: decimal("amountKWR").notNull().default("0"),
  amountTHB: decimal("amountTHB").notNull().default("0"),
  amountUSD: decimal("amountUSD").notNull().default("0"),
  noOfRooms: smallint("noOfRooms").notNull().default(0),
  noOfDays: smallint("noOfDays").notNull().default(0),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const mediaLogTable = mysqlTable("media_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  reservationId: char("reservationId", { length: 36 }),
  mediaGroupId: char("mediaGroupId", { length: 36 }).notNull(),
  customerId: char("customerId", { length: 36 }),
  url: varchar("url", { length: 500 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const paymentLogTable = mysqlTable("payment_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  reservationId: char("reservationId", { length: 36 }).notNull(),
  paymentDateUTC: datetime("paymentDateUTC").notNull(),
  paymentType: varchar("paymentType", { length: 10 }).notNull(),
  amount: decimal("amount").notNull(),
  amountInCurrency: decimal("amountInCurrency").notNull(),
  currency: char("currency", { length: 3 }).notNull(),
  paymentMode: varchar("paymentMode", { length: 10 }).notNull(),
  remark: varchar("remark", { length: 200 }),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const pookieLogTable = mysqlTable("pookie_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  date: datetime("date", { mode: 'date', fsp: 3 }).notNull(),
  hole: varchar("hole", { length: 10 }).notNull(),
  isBusy: boolean("isBusy").notNull(),
  location: varchar("location", { length: 10 }).notNull(),
  noOfPeople: tinyint("noOfPeople").notNull(),
  rooms: varchar("rooms", { length: 50 }).notNull(),
  time: datetime("time", { mode: 'date', fsp: 3 }).notNull(),
  rowVersion: char("rowVersion", { length: 36 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const pookieConfigLogTable = mysqlTable("pookieConfig_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  contactUrl: varchar("contactUrl", {length: 500}).notNull(),
  key: char("key", {length: 36}).notNull(),
  version: varchar("version", {length: 10}).notNull(),
  seeResultUntil: int("seeResultUntil").notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const pookieDeviceLogTable = mysqlTable("pookieDevice_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  deviceId: varchar("deviceId", {length: 50}).notNull(),
  isBlocked: boolean("isBlocked").notNull(),
  lastRequestAtUTC: datetime("lastRequestAtUTC", { mode: 'date', fsp: 3 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const prepaidLogTable = mysqlTable("prepaid_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  value: varchar("value", { length: 50 }).notNull(),
  text: varchar("text", { length: 50 }).notNull(),
  days: int("days").notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const prepaidPackageLogTable = mysqlTable("prepaidPackage_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  customerId: char("customerId", { length: 36 }).notNull(),
  effectiveStartDate: datetime("effectiveStartDate", { mode: 'date', fsp: 3 }).notNull(),
  effectiveEndDate: datetime("effectiveEndDate", { mode: 'date', fsp: 3 }).notNull(),
  noOfDays: smallint("noOfDays").notNull(),
  daysUsed: smallint("daysUsed").notNull().default(0),
  packageStatus: varchar("packageStatus", { length: 10 }).notNull().default("New"),
  price: decimal("price").notNull().default("0"),
  paidAmount: decimal("paidAmount").notNull().default("0"),
  paymentStatus: varchar("paymentStatus", { length: 10 }).notNull().default("Unpaid"),
  remark: varchar("remark", { length: 500 }),
  prepaidPackageTypeId: char("prepaidPackageTypeId", { length: 36 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const packagePaymentLogTable = mysqlTable("packagePayment_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  prepaidPackageId: char("prepaidPackageId", { length: 36 }).notNull(),
  amount: decimal("amount").notNull(),
  paymentDateTimeUTC: datetime("paymentDateTimeUTC", { mode: 'date', fsp: 3 }).notNull(),
  currency: char("currency", { length: 3 }).notNull(),
  paymentMode: varchar("paymentMode", { length: 10 }).notNull().default("CASH"),
  remark: varchar("remark", { length: 500 }),
  description: varchar("description", { length: 200 }),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const packageUsageLogTable = mysqlTable("packageUsage_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  reservationId: char("reservationId", { length: 36 }).notNull(),
  customerId: char("customerId", { length: 36 }).notNull(),
  prepaidPackageId: char("prepaidPackageId", { length: 36 }).notNull(),
  startDate: datetime("startDate", { mode: 'date', fsp: 3 }).notNull(),
  endDate: datetime("endDate", { mode: 'date', fsp: 3 }).notNull(),
  days: smallint("days").notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const promotionLogTable = mysqlTable("promotion_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  value: varchar("value", { length: 50 }).notNull(),
  text: varchar("text", { length: 50 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const reservationCustomerLogTable = mysqlTable("reservationCustomer_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  reservationId: char("reservationId", { length: 36 }).notNull(),
  customerId: char("customerId", { length: 36 }).notNull(),
  tdacStatusId: char("tdacStatusId", { length: 36 }).notNull(),
  baggageTransfer: varchar("baggageTransfer", { length: 10 }),
  visaRequired: boolean("visaRequired").default(false).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const roomLogTable = mysqlTable("room_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  roomNo: varchar("roomNo", { length: 50 }).notNull(),
  roomTypeId: char("roomTypeId", { length: 36 }).notNull(),
  isAvailable: boolean("isAvailable").default(true).notNull(),
  location: varchar("location", { length: 10 }),
  zone: varchar("zone", { length: 10 }).notNull(),
  bedType: varchar("bedType", { length: 10 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const roomReservationLogTable = mysqlTable("roomReservation_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  roomId: char("roomId", { length: 36 }).notNull(),
  reservationId: char("reservationId", { length: 36 }).notNull(),
  noOfExtraBed: tinyint().default(0),
  checkInDate: datetime("checkInDate", { mode: 'date', fsp: 3 }).notNull(),
  checkOutDate: datetime("checkOutDate", { mode: 'date', fsp: 3 }).notNull(),
  isSingleOccupancy: boolean("isSingleOccupancy"),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const roomRateLogTable = mysqlTable("roomRate_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  roomTypeId: char("roomTypeId", { length: 36 }).notNull(),
  roomRate: decimal("roomRate").notNull(),
  singleRate: decimal("singleRate").notNull(),
  roomSurcharge: decimal("roomSurcharge").notNull(),
  seasonSurcharge: decimal("seasonSurcharge").notNull(),
  extraBedRate: decimal("extraBedRate").notNull(),
  month: tinyint("month").notNull(),
  location: varchar("location", { length: 10 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const roomTypeLogTable = mysqlTable("roomType_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  roomType: varchar("roomType", { length: 50 }).notNull(),
  roomTypeText: varchar("roomTypeText", { length: 50 }).notNull(),
  maxOccupancy: tinyint("maxOccupancy"),
  isDoubleBed: binary("isDoubleBed"),
  location: varchar("location", { length: 10 }),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const userLogTable = mysqlTable("user_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  userName: varchar("userName", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }),
  password: varchar('password', { length: 100 }).notNull(),
  role: varchar("role", { length: 50 }).notNull(),
  location: varchar("location", { length: 10 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const versionLogTable = mysqlTable("version_log", {
  log_Id: bigint("log_Id", {mode: "number"}).default(1).autoincrement().primaryKey(),
  id: char("id", { length: 36 }).notNull(),
  version: varchar("version", { length: 10 }).notNull(),
  createdAtUTC: datetime("createdAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull(),
  createdBy: char("createdBy", { length: 36 }).notNull(),
  updatedAtUTC: datetime("updatedAtUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).$onUpdateFn(() => new Date()).notNull(),
  updatedBy: char("updatedBy", { length: 36 }).notNull(),
  trigger: mysqlEnum("trigger", ["INSERT", "UPDATE", "DELETE"]).notNull(),
  triggerDateTimeUTC: datetime("triggerDateTimeUTC", { mode: 'date', fsp: 3 }).$defaultFn(() => new Date()).notNull()
});

export const reservationRelations = relations(reservationTable, ({ one, many }) => ({
  bills: many(billTable),
  reservationStatus: one(configTable, {
    fields: [reservationTable.reservationStatusId],
    references: [configTable.id],
    relationName: 'reservation_status' // Explicit relation name
  }),
  invoiceStatus: one(configTable, {
    fields: [reservationTable.invoiceStatusId],
    references: [configTable.id],
    relationName: 'invoice_status' // Explicit relation name
  }),
  reservationType: one(configTable, {
    fields: [reservationTable.reservationTypeId],
    references: [configTable.id],
    relationName: 'reservation_type'
  }),
  reservationCustomers: many(reservationCustomerTable, {
    relationName: 'reservation_to_customers'
  }),
  prepaidPackage: one(prepaidTable, {
    fields: [reservationTable.prepaidPackageId],
    references: [prepaidTable.id]
  }),
  promotionPackage: one(promotionTable, {
    fields: [reservationTable.promotionPackageId],
    references: [promotionTable.id]
  }),
  roomCharges: many(roomChargeTable),
  roomReservation: one(roomReservationTable, {
    fields: [reservationTable.id],
    references: [roomReservationTable.reservationId]
  })
}));

// 2. Fix the reservationCustomer relations
export const roomChargeReservationRelations = relations(roomChargeTable, ({ one }) => ({
  reservation: one(reservationTable, {
    fields: [roomChargeTable.reservationId],
    references: [reservationTable.id]
  })
}));

export const billReservationRelations = relations(billTable, ({ one }) => ({
  reservation: one(reservationTable, {
    fields: [billTable.reservationId],
    references: [reservationTable.id]
  })
}));

// 2. Fix the reservationCustomer relations
export const reservationCustomerRelations = relations(reservationCustomerTable, ({ one }) => ({
  reservation: one(reservationTable, {
    fields: [reservationCustomerTable.reservationId],
    references: [reservationTable.id],
    relationName: 'reservation_to_customers'
  }),
  customer: one(customerTable, {
    fields: [reservationCustomerTable.customerId],
    references: [customerTable.id]
  })
}));

export const roomSetUpRooomReservationRelations = relations(roomTable, ({ many }) => ({
  reservations: many(reservationTable, {
    relationName: 'roomSetUp_to_reservation'
  })
}));

export const roomSetRoomTypeRelations = relations(roomTable, ({ one }) => ({
  roomType: one(roomTypeTable, {
    fields: [roomTable.roomTypeId],
    references: [roomTypeTable.id],
    relationName: 'roomSetUp_to_roomType'
  })
}));

export const roomReservationRelations = relations(roomReservationTable, ({ one, many }) => ({
  room: one(roomTable, {
    fields: [roomReservationTable.roomId],
    references: [roomTable.id],
    relationName: 'roomReservation_to_roomSetup'
  }),
  reservation: many(reservationTable, {
    relationName: 'roomReservation_to_roomReservation'
  })
}));


// Export TypeScript types
// export type BillEntity = typeof billTable.$inferSelect;
// export type UserEntity = typeof userTable.$inferSelect;
// export type ConfigEntity = typeof configTable.$inferSelect;
// export type CustomerEntity = typeof customerTable.$inferSelect;
// export type LogErrorEntity = typeof logErrorTable.$inferSelect;
// export type PaymentEntity = typeof paymentTable.$inferSelect;
// export type ReservationEntity = typeof reservationTable.$inferSelect;
// export type ReservationCustomerEntity = typeof reservationCustomerTable.$inferSelect;
// export type RoomEntity = typeof roomTable.$inferSelect;
// export type RoomChargeEntity = typeof roomChargeTable.$inferSelect;
// export type RoomRateEntity = typeof roomRateTable.$inferSelect;
// export type RoomTypeEntity = typeof roomTypeTable.$inferSelect;
// export type RoomReservationEntity = typeof roomReservationTable.$inferSelect;