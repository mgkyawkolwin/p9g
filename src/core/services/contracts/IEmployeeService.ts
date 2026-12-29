import SessionUser from "@/core/models/dto/SessionUser";

export type EmployeeHistoryType = "EDUCATION" | "EMPLOYMENT";
export type EmployeeSchoolType = "UNIVERSITY" | "COLLEGE" | "INSTITUTE" | "VOCATIONAL_SCHOOL" | "HIGH_SCHOOL";
export type EmployeeHistoryAward = "DOCTORATE" | "MASTER" | "BACHELOR" | "DIPLOMA" | "PROFESSIONAL_CERTIFICATE" | "CERTIFICATE";
export type EmployeeIdType = "NATIONAL_ID" | "FOREIGN_ID" | "PASSPORT" | "WORK_PERMIT" | "DRIVING_LICENSE" | "OTHER";

export interface EmployeeHistoryInput {
  id?: string;
  historyType: EmployeeHistoryType;
  institution: string;
  schoolType?: EmployeeSchoolType | null;
  title: string;
  award?: EmployeeHistoryAward | null;
  fieldOfStudy?: string | null;
  department?: string | null;
  lastDrawnSalary?: string | null;
  employmentType?: string | null;
  contractType?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  description?: string | null;
}

export interface EmployeeIdCardInput {
  id?: string;
  idType: EmployeeIdType;
  idNumber: string;
  issueDate?: string | null;
  expiryDate?: string | null;
  issuingCountry?: string | null;
}

export interface EmployeeInput {
  employeeCode: string;
  userId?: string | null;
  name: string;
  dateOfBirth?: string | null;
  gender?: string | null;
  phone?: string | null;
  email?: string | null;
  currentAddress?: string | null;
  permanentAddress?: string | null;
  highestEducationLevel?: string | null;
  nationality?: string | null;
  religion?: string | null;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  department?: string | null;
  position?: string | null;
  salary?: string | null;
  overtimeRate?: string | null;
  employmentType?: string | null;
  contractType?: string | null;
  joinedDate?: string | null;
  isActive: boolean;
  histories: EmployeeHistoryInput[];
  idCards: EmployeeIdCardInput[];
}

export interface EmployeeFileInput {
  id: string;
  fileName: string;
  storageName: string;
  contentType: string;
  fileSize: number;
}

export interface EmployeeIdCardImageInput {
  fileName: string;
  storageName: string;
  contentType: string;
  fileSize: number;
}

export type EmployeeIdCardImageSide = "front" | "back";

export interface EmployeeIdCardDetail extends EmployeeIdCardInput {
  id: string;
  frontImage: { fileName: string; fileSize: number } | null;
  backImage: { fileName: string; fileSize: number } | null;
}

export interface EmployeeHistoryDetail extends EmployeeHistoryInput {
  id: string;
  files: Array<{ id: string; fileName: string; contentType: string; fileSize: number; createdAtUTC: Date }>;
}

export interface EmployeeDetail extends Omit<EmployeeInput, "histories" | "idCards"> {
  id: string;
  userName: string | null;
  histories: EmployeeHistoryDetail[];
  idCards: EmployeeIdCardDetail[];
}

export default interface IEmployeeService {
  employeeFindMany(pageIndex: number, pageSize: number, search: string): Promise<{ employees: Array<Pick<EmployeeDetail, "id" | "employeeCode" | "userId" | "userName" | "name" | "department" | "position" | "joinedDate" | "isActive">>; records: number }>;
  employeeFindById(id: string): Promise<EmployeeDetail | null>;
  employeeGetUsers(): Promise<Array<{ id: string; userName: string; name: string; email: string | null }>>;
  employeeSave(id: string | null, employee: EmployeeInput, sessionUser: SessionUser): Promise<{ employeeId: string; deletedStorageNames: string[] }>;
  employeeAddFiles(historyId: string, files: EmployeeFileInput[], sessionUser: SessionUser): Promise<void>;
  employeeFindFile(id: string): Promise<(EmployeeFileInput & { historyId: string }) | null>;
  employeeDeleteFile(id: string): Promise<string | null>;
  employeeUpdateIdCardImages(idCardId: string, images: Partial<Record<EmployeeIdCardImageSide, EmployeeIdCardImageInput>>, removeImages: EmployeeIdCardImageSide[], sessionUser: SessionUser): Promise<string[]>;
  employeeFindIdCardImage(idCardId: string, side: EmployeeIdCardImageSide): Promise<EmployeeIdCardImageInput | null>;
}
