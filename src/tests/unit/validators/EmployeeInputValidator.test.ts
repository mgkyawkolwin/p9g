import { describe, expect, it } from "vitest";
import { employeeInputValidator } from "@/core/validators/zodschema";

const employeeInput = {
  employeeCode: "EMP-001",
  userId: null,
  name: "Example Employee",
  dateOfBirth: null,
  gender: null,
  phone: null,
  email: null,
  currentAddress: "1 Main Street",
  permanentAddress: null,
  highestEducationLevel: "BACHELORS_DEGREE",
  nationality: "Myanmar",
  religion: "BUDDHISM",
  emergencyContactName: null,
  emergencyContactPhone: null,
  department: "Front Office",
  position: "Receptionist",
  salary: "25000.00",
  overtimeRate: "150.00",
  employmentType: "FULL_TIME",
  contractType: "PERMANENT",
  joinedDate: "2026-01-15",
  isActive: true,
  idCards: [
    {
      id: "ce4f9d56-4014-4d7f-9ea1-a7a21182d003",
      idType: "PASSPORT",
      idNumber: "P1234567",
      issueDate: "2020-01-01",
      expiryDate: "2030-01-01",
      issuingCountry: "Myanmar"
    }
  ],
  histories: [
    {
      id: "ce4f9d56-4014-4d7f-9ea1-a7a21182d001",
      historyType: "EDUCATION",
      institution: "Example University",
      schoolType: "UNIVERSITY",
      title: "Bachelor's Degree",
      fieldOfStudy: "Hospitality",
      department: null,
      lastDrawnSalary: null,
      employmentType: null,
      contractType: null,
      startDate: "2018-01-01",
      endDate: "2022-01-01",
      description: null
    },
    {
      id: "ce4f9d56-4014-4d7f-9ea1-a7a21182d002",
      historyType: "EMPLOYMENT",
      institution: "Example Hotel",
      schoolType: null,
      title: "Guest Services",
      fieldOfStudy: null,
      department: "Front Office",
      lastDrawnSalary: "28000.00",
      employmentType: "FULL_TIME",
      contractType: "PERMANENT",
      startDate: "2022-02-01",
      endDate: null,
      description: "Front desk experience"
    }
  ]
};

describe("employeeInputValidator", () => {
  it("accepts an employee with an optional user link and multiple history records", () => {
    expect(employeeInputValidator.safeParse(employeeInput).success).toBe(true);
  });

  it("rejects malformed dates and invalid employment values", () => {
    expect(employeeInputValidator.safeParse({
      ...employeeInput,
      joinedDate: "2026-02-30",
      employmentType: "CASUAL"
    }).success).toBe(false);
  });

  it("rejects salary values exceeding the database precision", () => {
    expect(employeeInputValidator.safeParse({
      ...employeeInput,
      salary: "10000000000.00"
    }).success).toBe(false);
  });

  it("validates working-experience salary and employment types", () => {
    const employmentHistory = employeeInput.histories[1];
    expect(employeeInputValidator.safeParse({
      ...employeeInput,
      histories: [{
        ...employmentHistory,
        lastDrawnSalary: "10000000000.00"
      }]
    }).success).toBe(false);
    expect(employeeInputValidator.safeParse({
      ...employeeInput,
      histories: [{
        ...employmentHistory,
        employmentType: "CASUAL"
      }]
    }).success).toBe(false);
  });

  it("validates school type and highest education level options", () => {
    expect(employeeInputValidator.safeParse({
      ...employeeInput,
      highestEducationLevel: "INVALID"
    }).success).toBe(false);
    expect(employeeInputValidator.safeParse({
      ...employeeInput,
      histories: [{
        ...employeeInput.histories[0],
        schoolType: "TRAINING_CENTER"
      }]
    }).success).toBe(false);
  });

  it("requires valid ID card types and nonempty ID numbers", () => {
    expect(employeeInputValidator.safeParse({
      ...employeeInput,
      idCards: [{ ...employeeInput.idCards[0], idType: "UNKNOWN" }]
    }).success).toBe(false);
    expect(employeeInputValidator.safeParse({
      ...employeeInput,
      idCards: [{ ...employeeInput.idCards[0], idNumber: " " }]
    }).success).toBe(false);
  });
});
