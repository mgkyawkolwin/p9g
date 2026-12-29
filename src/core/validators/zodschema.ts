import { se } from 'date-fns/locale';
import { create } from 'node:domain';
import { z } from 'zod';


export const billValidator = z.object({
  id: z.coerce.string().length(36),
  reservationId: z.coerce.string(),
  dateUTC: z.coerce.date(),
  itemName: z.coerce.string(),
  unitPrice: z.coerce.number(),
  quantity: z.coerce.number(),
  amount: z.coerce.number(),
  currency: z.coerce.string().nullish().catch(undefined),
  isPaid: z.coerce.boolean(),
  paidOnUTC: z.coerce.date().nullish().catch(undefined).optional(),
  paymentType: z.coerce.string(),
  paymentMode: z.coerce.string(),
  modelState: z.string()
});

export const customerSearchValidator = z.object({
  searchCustomerName: z.string().optional(),
  searchId: z.string().optional(),
  searchEmail: z.string().optional(),
  searchIsBlackListed: z.string().nullish().transform(val => val === 'true'),
  searchIsDeleted: z.string().nullish().transform(val => val === 'true'),
  searchShowZeroReservation: z.string().nullish().transform(val => val === 'true'),
  searchName: z.string().optional(),
  searchNationalId: z.string().optional(),
  searchPassport: z.string().optional(),
  searchPhone: z.string().optional(),
  searchRemark: z.string().optional(),
});


export const taskSearchValidator = z.object({
  searchReservationId: z.string().optional(),
  searchCustomerName: z.string().optional(),
  searchLocation: z.string().optional(),
  searchDepartment: z.string().optional(),
  searchStatus: z.string().optional(),
  searchOverdue: z.string().optional(),
});

const nullableISODate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}).nullable();
const nullableMoney = z.string().regex(/^\d+(\.\d{1,2})?$/).refine(value => Number(value) <= 9999999999.99).nullable();

export const employeeInputValidator = z.object({
  employeeCode: z.string().trim().min(1).max(50),
  userId: z.string().uuid().nullable(),
  name: z.string().trim().min(1).max(255),
  dateOfBirth: nullableISODate,
  gender: z.string().max(30).nullable(),
  phone: z.string().max(50).nullable(),
  email: z.string().email().max(255).nullable(),
  currentAddress: z.string().max(10000).nullable(),
  permanentAddress: z.string().max(10000).nullable(),
  highestEducationLevel: z.enum(["HIGH_SCHOOL", "VOCATIONAL_CERTIFICATE", "DIPLOMA", "BACHELORS_DEGREE", "MASTERS_DEGREE", "DOCTORATE", "OTHER"]).nullable(),
  nationality: z.string().max(100).nullable(),
  religion: z.string().max(50).nullable(),
  emergencyContactName: z.string().max(255).nullable(),
  emergencyContactPhone: z.string().max(50).nullable(),
  department: z.string().max(100).nullable(),
  position: z.string().max(100).nullable(),
  salary: nullableMoney,
  overtimeRate: nullableMoney,
  employmentType: z.enum(["PART_TIME", "FULL_TIME"]).nullable(),
  contractType: z.enum(["CONTRACT", "PERMANENT"]).nullable(),
  joinedDate: nullableISODate,
  isActive: z.boolean(),
  histories: z.array(z.object({
    id: z.string().uuid().optional(),
    historyType: z.enum(["EDUCATION", "EMPLOYMENT"]),
    institution: z.string().trim().min(1).max(255),
    schoolType: z.enum(["UNIVERSITY", "COLLEGE", "INSTITUTE", "VOCATIONAL_SCHOOL", "HIGH_SCHOOL"]).nullable(),
    title: z.string().trim().min(1).max(255),
    award: z.enum(["DOCTORATE", "MASTER", "BACHELOR", "DIPLOMA", "PROFESSIONAL_CERTIFICATE", "CERTIFICATE"]).nullable().optional(),
    fieldOfStudy: z.string().max(255).nullable(),
    department: z.string().max(100).nullable(),
    lastDrawnSalary: nullableMoney,
    employmentType: z.enum(["PART_TIME", "FULL_TIME"]).nullable(),
    contractType: z.enum(["CONTRACT", "PERMANENT"]).nullable(),
    startDate: nullableISODate,
    endDate: nullableISODate,
    description: z.string().max(10000).nullable()
  })).max(100),
  idCards: z.array(z.object({
    id: z.string().uuid().optional(),
    idType: z.enum(["NATIONAL_ID", "FOREIGN_ID", "PASSPORT", "WORK_PERMIT", "DRIVING_LICENSE", "OTHER"]),
    idNumber: z.string().trim().min(1).max(100),
    issueDate: nullableISODate,
    expiryDate: nullableISODate,
    issuingCountry: z.string().max(100).nullable()
  })).max(100)
});


export const customerValidator = z.object({
  id: z.string().length(36),
  name: z.string().nullish().optional(),
  englishName: z.string().nullish().optional(),
  gender: z.string(),
  nationalId: z.string().nullish().optional(),
  passport: z.string().nullish().optional(),
  phone: z.string().nullish().optional(),
  email: z.string().nullish().optional(),
  country: z.string().nullish().optional(),
  dob: z.string().nullish().catch(undefined).optional(),
  address: z.string().nullish().optional(),
  remarks: z.string().nullish().optional(),
  companyName: z.string().nullish().optional(),
  emergencyContactName: z.string().nullish().optional(),
  emergencyContactPhone: z.string().nullish().optional(),
  emergencyContactRelation: z.string().nullish().optional(),
  handicap: z.string().nullish().optional(),
  homeClub: z.string().nullish().optional(),
  numberOfPlayers: z.string().nullish().optional(),
  bookingChannel: z.string().nullish().optional(),
  visitPurpose: z.string().nullish().optional(),
  position: z.string().nullish().optional(),
  playingHand: z.string().nullish().optional(),
  yearsPlaying: z.string().nullish().optional(),
  caddiePreference: z.string().nullish().optional(),
  membershipStatus: z.string().nullish().optional(),
  membershipNo: z.string().nullish().optional(),
  introducedBy: z.string().nullish().optional(),
  interestedInMembership: z.string().nullish().optional(),
  foodAllergy: z.string().nullish().optional(),
  drink: z.string().nullish().optional(),
  preferredTeeTime: z.string().nullish().optional(),
  language: z.string().nullish().optional(),
  specialNote: z.string().nullish().optional(),
  medicalConditions: z.string().nullish().optional(),
  pacemakerStent: z.string().nullish().optional(),
  regularMedication: z.string().nullish().optional(),
  drugAllergy: z.string().nullish().optional(),
  walkingTheCourse: z.string().nullish().optional(),
  dizzyShortOfBreathWhenWalking: z.string().nullish().optional(),
  doctorNamePhone: z.string().nullish().optional(),
  visitedMyanmarBefore: z.string().nullish().optional(),
  myanmarVisitNo: z.string().nullish().optional(),
  previousMyanmarVisit: z.string().nullish().optional(),
  myanmarInterest: z.string().nullish().optional(),
  myanmarPlacesToVisit: z.string().nullish().optional(),
  isBlackListed: z.coerce.boolean().optional(),
  isDeleted: z.coerce.boolean().optional(),
  modelState: z.string().optional()
});


export const prepaidPackageValidator = z.object({
  id: z.coerce.string().length(36),
  customerId: z.coerce.string().length(36),
  effectiveStartDate: z.coerce.date(),
  effectiveEndDate: z.coerce.date(),
  noOfDays: z.coerce.number().gt(0),
  price: z.coerce.number(),
  balance: z.coerce.number().optional(),
  location: z.coerce.string().optional(),
  remark: z.coerce.string().nullish().optional(),
  prepaidPackageTypeId: z.coerce.string().length(36),
  modelState: z.coerce.string().optional()
});

export const prepaidPackagePaymentValidator = z.object({
  amount: z.coerce.number().positive(),
  paymentDateTimeUTC: z.coerce.date(),
  currency: z.string().length(3),
  paymentMode: z.enum(['CASH', 'BANK']).default('CASH'),
  remark: z.string().max(500).nullish().optional(),
  description: z.string().max(200).nullish().optional()
});


export const feedbackValidator = z.object({
  id: z.coerce.string().length(36).optional(),
  reservationId: z.coerce.string().optional(),
  customerId: z.coerce.string().optional(),
  feedback: z.coerce.string().optional(),
});

export const invoiceStatusUpdateValidator = z.object({
  invoiceStatus: z.string().min(1, 'Invoice status is required'),
  invoiceNumber: z.string().optional()
});

export const tdacStatusUpdateValidator = z.object({
  tdacStatusValue: z.string().min(1, 'TDAC status value is required')
});

export const baggageTransferUpdateValidator = z.object({
  baggageTransfer: z.enum(['NOT_REQUIRED', 'MIDA', 'KKC', 'HH'])
});

export const visaRequiredUpdateValidator = z.object({
  visaRequired: z.boolean()
});

export const userInsertSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  password: z.string().min(1, 'Password is required'),
  email: z.string().min(1, 'Email is required'),
  modelState: z.string().optional()
});

export const userSignInSchema = z.object({
  userName: z.string().trim().min(1, 'Username is required').max(20, 'Username is too long'),
  password: z.string().min(1, 'Password is required').max(20, 'Password is too long'),
  modelState: z.string().max(255).optional()
});

export const userCreateSchema = z.object({
  userName: z.string().min(1, 'Name is required'),
  email: z.string().min(1, 'Email is required'),
  modelState: z.string().optional()
});

export const userUpdateSchema = z.object({
  id: z.coerce.number(),
  userName: z.string().min(1, 'Name is required'),
  email: z.string().min(1, 'Email is required'),
  password: z.string().min(1, 'Password is required'),
  modelState: z.string()
});

export const userPasswordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(1, 'New password is required'),
  confirmPassword: z.string().min(1, 'Confirm password is required')
});

export const pagerValidator = z.object({
  orderBy: z.string().regex(RegExp('[a-zA-Z]'),'Invalid orderBy column.').optional(),
  orderDirection: z.string().regex(RegExp('asc|desc'),'Invalid search column.').optional(),
  pageIndex: z.coerce.number().optional(),
  pageSize: z.coerce.number().optional()
});


export const paymentValidator = z.object({
  id: z.string().length(36),
  reservationId: z.string().length(36),
  paymentDateUTC: z.coerce.date(),
  amount: z.coerce.number(),
  amountInCurrency: z.coerce.number(),
  currency: z.string().length(3),
  paymentMode: z.string().min(1),
  paymentType: z.string().min(1),
  remark: z.string().nullish().optional(),
  modelState: z.string()
});


export const reservationPatchValidator = z.object({
  id: z.coerce.string().length(36),
  golfCart: z.coerce.string().optional(),
  paymentRemark: z.coerce.string().nullish().optional(),
  invoiceStatus: z.string().optional(),
  invoiceNumber: z.string().optional(),
});


export const reservationValidator = z.object({
  id: z.coerce.string().length(36),
  arrivalDateTime: z.coerce.date(),
  arrivalFlight: z.coerce.string().nullish(),
  bookingSource: z.coerce.string().nullish(),
  checkInDate: z.coerce.date(),
  checkOutDate: z.coerce.date(),
  customers: z.preprocess(
    (val) => {
      if (typeof val === "string") {
        try {
          return JSON.parse(val);
        } catch {
          return [];
        }
      }
      return val;
    },
    z.array(
      z.object({
      id: z.string().min(1, "Customer ID is required"),
      tdacStatus: z.string().min(1, "TDAC status is required")
    })
  ).optional()
  ),
  departureDateTime: z.coerce.date(),
  departureFlight: z.coerce.string().nullish(),
  depositAmount: z.coerce.number(),
  depositAmountInCurrency: z.coerce.number(),
  depositCurrency: z.coerce.string().nullish(),
  depositDateUTC: z.coerce.date().nullish().catch(undefined),
  discountAmount: z.coerce.number(),
  depositPaymentMode: z.coerce.string().nullish(),
  dropOffType: z.coerce.string().nullish(),
  isSingleOccupancy: z.coerce.boolean(),
  location: z.coerce.string().optional(),
  noOfDays: z.coerce.number().gt(0),
  noOfGuests: z.coerce.number().gt(0),
  paidAmount: z.coerce.number(),
  pickUpType: z.coerce.string().nullish(),
  prepaidCode: z.coerce.string().nullish(),
  prepaidPackage: z.coerce.string().nullish(),
  prepaidPackageId: z.coerce.string().nullish(),
  promotionPackage: z.coerce.string().nullish(),
  remark: z.coerce.string().nullish().catch(undefined),
  reservationStatus: z.string().nullish(),
  reservationType: z.string().nullish(),
  invoiceStatus: z.string().nullish(),
  invoiceNumber: z.string().nullish(),
  roomNo: z.coerce.string().nullish(),
  tax: z.coerce.number(),
  tourCompany: z.coerce.string().nullish(),
  paymentRemark: z.coerce.string().nullish().catch(undefined),
  modelState: z.coerce.string(),
});


export const roomChargeValidator = z.object({
  id: z.string().length(36).nullish().catch(undefined).optional(),
  endDate: z.coerce.date(),
  extraBedRate: z.coerce.number(),
  noOfDays: z.coerce.number(),
  reservationId: z.string().length(36),
  roomId: z.string().optional(),
  roomRate: z.coerce.number(),
  roomSurcharge: z.coerce.number(),
  roomTypeId: z.string().optional(),
  seasonSurcharge: z.coerce.number(),
  singleRate: z.coerce.number(),
  startDate: z.coerce.date(),
  totalRate: z.coerce.number(),
  totalAmount: z.coerce.number(),
  modelState: z.string().optional()
});


export const roomReservationValidator = z.object({
  id: z.string().length(36).nullish().catch(undefined).optional(),
  checkInDate: z.coerce.date(),
  checkOutDate: z.coerce.date(),
  isSingleOccupancy: z.coerce.boolean(),
  noOfExtraBed: z.coerce.number(),
  reservationId: z.string().length(36),
  roomId: z.string().length(36).nullish().catch(undefined).optional(),
  roomNo: z.string(),
  modelState: z.string().optional()
});


export const searchValidator = z.object({
  date: z.coerce.string().optional(),
  drawDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  modelState: z.string().optional(),
  searchAgentName: z.string().optional(),
  searchBookingSource: z.string().optional(),
  searchCustomerName: z.string().optional(),
  searchId: z.string().optional(),
  searchRoomNo: z.string().optional(),
  searchArrivalDateTime: z.coerce.string().optional(),
  searchArrivalDateTimeFrom: z.coerce.string().optional(),
  searchArrivalDateTimeTo: z.coerce.string().optional(),
  searchCreatedDateFrom: z.coerce.string().optional(),
  searchCreatedDateUntil: z.coerce.string().optional(),
  searchCheckInDate: z.coerce.string().optional(),
  searchCheckInDateFrom: z.coerce.string().optional(),
  searchCheckInDateUntil: z.coerce.string().optional(),
  searchCheckOutDate: z.coerce.string().optional(),
  searchDate: z.coerce.string().optional(),
  searchDepartureDateTime: z.coerce.string().optional(),
  searchDepartureDateTimeFrom: z.coerce.string().optional(),
  searchDepartureDateTimeTo: z.coerce.string().optional(),
  searchDueDateFrom: z.coerce.string().optional(),
  searchDueDateUntil: z.coerce.string().optional(),
  searchEmail: z.string().optional(),
  searchExistingReservations: z.string().optional(),
  searchFlight: z.string().optional(),
  searchInvoiceDateFrom: z.coerce.string().optional(),
  searchInvoiceDateUntil: z.coerce.string().optional(),
  searchInvoiceNumber: z.string().optional(),
  searchName: z.string().optional(),
  searchNationalId: z.string().optional(),
  searchPassport: z.string().optional(),
  searchPackageStatus: z.string().optional(),
  searchPaymentStatus: z.string().optional(),
  searchPhone: z.string().optional(),
  searchPrepaidPackage: z.string().optional(),
  searchPrepaidPackageTypeId: z.string().optional(),
  searchPromotionPackage: z.string().optional(),
  searchRemark: z.string().optional(),
  searchReservationStatus: z.string().optional(),
  searchReservationType: z.string().optional(),
  searchInvoiceStatus: z.string().optional(),
  searchTdacStatus: z.string().optional(),
  searchBaggageTransfer: z.string().optional(),
  searchVisaRequirement: z.string().optional(),
  searchEffectiveFrom: z.coerce.string().optional(),
  searchEffectiveUntil: z.coerce.string().optional(),
  searchUserName: z.string().optional(),
  startDate: z.coerce.date().optional()
});

export const pookieActivateValidator = z.object({
  key: z.coerce.string(),
  deviceId: z.coerce.string()
});

export const pookieDrawValidator = z.object({
  drawDate: z.coerce.date(),
  noOfPeople: z.coerce.number(),
  rooms: z.coerce.string()
});

export const pookieGenerateValidator = z.object({
  drawDate: z.coerce.date(),
  endDate: z.coerce.date(),
  startDate: z.coerce.date()
});

export const pookieGetResultValidator = z.object({
  drawDate: z.coerce.date(),
  roomName: z.coerce.string()
});

export const pookieGetValidator = z.object({
  drawDate: z.coerce.date()
});

export const pookieGetRoomValidator = z.object({
  list: z.coerce.string().optional(),
  drawDate: z.coerce.date(),
  location: z.coerce.string()
});

export const simpleInvoiceItemValidator = z.object({
  id: z.coerce.string().optional(),
  description: z.coerce.string().optional(),
  amountKWR: z.coerce.number().default(0),
  amountTHB: z.coerce.number().default(0),
  amountUSD: z.coerce.number().default(0),
  modelState: z.coerce.string().optional(),
  createdAtUTC: z.coerce.date().optional(),
  updatedAtUTC: z.coerce.date().optional()
});

export const bookingInvoiceItemValidator = z.object({
  id: z.coerce.string().optional(),
  description: z.coerce.string().optional(),
  location: z.coerce.string().optional(),
  startDate: z.coerce.date().nullish().optional(),
  endDate: z.coerce.date().nullish().optional(),
  pax: z.coerce.number().default(0),
  rateKWR: z.coerce.number().default(0),
  rateTHB: z.coerce.number().default(0),
  rateUSD: z.coerce.number().default(0),
  amountKWR: z.coerce.number().default(0),
  amountTHB: z.coerce.number().default(0),
  amountUSD: z.coerce.number().default(0),
  noOfRooms: z.coerce.number().default(0),
  noOfDays: z.coerce.number().default(0),
  modelState: z.string().optional(),
  createdAtUTC: z.coerce.date().optional(),
  updatedAtUTC: z.coerce.date().optional()
});

export const invoiceValidator = z.object({
  id: z.coerce.string().optional(),
  agentName: z.coerce.string().optional(),
  invoiceNumber: z.coerce.string().min(1, 'Invoice number is required'),
  invoiceDate: z.coerce.string().min(1, 'Invoice date is required').pipe(z.coerce.date({ message: 'Invalid invoice date' })),
  customerName: z.coerce.string().min(1, 'Customer name is required'),
  pax: z.coerce.string().min(1, 'Pax is required'),
  depositKWR: z.coerce.number().default(0),
  depositTHB: z.coerce.number().default(0),
  depositUSD: z.coerce.number().default(0),
  totalAmountKWR: z.coerce.number().default(0),
  totalAmountTHB: z.coerce.number().default(0),
  totalAmountUSD: z.coerce.number().default(0),
  dueAmountKWR: z.coerce.number().default(0),
  dueAmountTHB: z.coerce.number().default(0),
  dueAmountUSD: z.coerce.number().default(0),
  status: z.coerce.string().min(1, 'Status is required'),
  bookingSource: z.coerce.string().optional(),
  bookingPerson: z.coerce.string().optional(),
  included: z.coerce.string().optional(),
  notIncluded: z.coerce.string().optional(),
  note: z.coerce.string().optional(),
  simpleItems: z.array(simpleInvoiceItemValidator).catch([]),
  bookingItems: z.array(bookingInvoiceItemValidator).default([]),
  modelState: z.string().optional()
});


export const pookieValidator = z.object({
  id: z.coerce.string(),
  date: z.coerce.date(),
  hole: z.coerce.string(),
  isBusy: z.coerce.boolean(),
  location: z.coerce.string(),
  noOfPeople: z.coerce.number(),
  rooms: z.coerce.string(),
  time: z.coerce.date(),
  rowVersion: z.coerce.string(),
  modelState: z.coerce.string(),
  createdAtUTC: z.coerce.date(),
  createdBy: z.coerce.string(),
  updatedAtUTC: z.coerce.date(),
  updatedBy: z.coerce.string()
});