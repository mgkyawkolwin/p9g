"use client";

import * as React from "react";
import { toast } from "sonner";
import { ButtonCustom } from "@/lib/components/web/react/uicustom/buttoncustom";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/lib/components/web/react/ui/dialog";
import { Label } from "@/lib/components/web/react/ui/label";
import { Textarea } from "@/lib/components/web/react/ui/textarea";

interface EmployeeFile {
  id: string;
  fileName: string;
  fileSize: number;
}

interface EmployeeIdCardImage {
  fileName: string;
  fileSize: number;
}

interface EmployeeIdCard {
  id: string;
  idType: string;
  idNumber: string;
  issueDate: string | null;
  expiryDate: string | null;
  issuingCountry: string | null;
  frontImage: EmployeeIdCardImage | null;
  backImage: EmployeeIdCardImage | null;
}

interface EmployeeHistory {
  id: string;
  historyType: "EDUCATION" | "EMPLOYMENT";
  institution: string;
  schoolType: string | null;
  title: string;
  award: string | null;
  fieldOfStudy: string | null;
  department: string | null;
  lastDrawnSalary: string | null;
  employmentType: string | null;
  contractType: string | null;
  startDate: string | null;
  endDate: string | null;
  description: string | null;
  files: EmployeeFile[];
}

export interface EmployeeRecord {
  id: string;
  employeeCode: string;
  userId: string | null;
  userName: string | null;
  name: string;
  dateOfBirth: string | null;
  gender: string | null;
  phone: string | null;
  email: string | null;
  currentAddress: string | null;
  permanentAddress: string | null;
  highestEducationLevel: string | null;
  nationality: string | null;
  religion: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  department: string | null;
  position: string | null;
  salary: string | null;
  overtimeRate: string | null;
  employmentType: string | null;
  contractType: string | null;
  joinedDate: string | null;
  isActive: boolean;
  histories: EmployeeHistory[];
  idCards: EmployeeIdCard[];
}

interface SystemUser {
  id: string;
  userName: string;
  name: string;
  email: string | null;
}

interface HistoryForm extends EmployeeHistory {
  newFiles: File[];
  removedFileIds: string[];
}

interface IdCardForm extends EmployeeIdCard {
  newFrontImage: File | null;
  newBackImage: File | null;
  removeFrontImage: boolean;
  removeBackImage: boolean;
}

interface EmployeeForm {
  employeeCode: string;
  userId: string;
  name: string;
  dateOfBirth: string;
  gender: string;
  phone: string;
  email: string;
  currentAddress: string;
  permanentAddress: string;
  highestEducationLevel: string;
  nationality: string;
  religion: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  department: string;
  position: string;
  salary: string;
  overtimeRate: string;
  employmentType: string;
  contractType: string;
  joinedDate: string;
  isActive: boolean;
  histories: HistoryForm[];
  idCards: IdCardForm[];
}

interface Props {
  open: boolean;
  employee: EmployeeRecord | null;
  users: SystemUser[];
  location: string;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}

const emptyForm = (): EmployeeForm => ({
  employeeCode: "", userId: "", name: "", dateOfBirth: "", gender: "",
  phone: "", email: "", currentAddress: "", permanentAddress: "",
  highestEducationLevel: "", nationality: "", religion: "", emergencyContactName: "",
  emergencyContactPhone: "", department: "", position: "", salary: "",
  overtimeRate: "", employmentType: "", contractType: "", joinedDate: "",
  isActive: true, histories: [], idCards: []
});

const inputClass = "h-9 w-full rounded-md border border-input bg-background px-3 text-sm";
const fieldClass = "flex min-w-0 flex-col gap-1.5";
const countryDisplayNames = new Intl.DisplayNames(["en"], { type: "region" });
const countryOptions = `AW AF AO AI AX AL AD AE AR AM AS AQ TF AG AU AT AZ BI BE BJ BQ BF BD BH BS BA BL BY BZ BM BO BQ BR BB BN BT BV BW CF CA CC CH CL CN CI CM CD CG CK CO KM CV CR CU CW CX KY CY CZ DE DJ DM DK DO DZ EC EG ER EH ES EE ET FI FJ FK FR FO FM GA GB GE GG GH GI GN GP GM GW GQ GR GD GL GT GF GU GY HK HM HN HR HT HU ID IM IN IO IE IR IQ IS IL IT JM JE JO JP KZ KE KG KH KI KN KR KW LA LB LR LY LC LI LK LS LT LU LV MO MF MA MC MD MG MV MX MH MK ML MT MM ME MN MP MZ MR MS MQ MU MW MY YT NA NC NE NF NG NI NU NL NO NP NR NZ OM PK PA PN PE PH PW PG PL PR KP PT PY PS PF QA RE RO RU RW SA SD SN SG GS SH SJ SB SL SV SM SO PM RS SS ST SR SK SI SE SZ SX SC SY TC TD TG TH TJ TK TM TL TO TT TN TR TV TW TZ UG UA UM UY US UZ VA VC VE VG VI VN VU WF WS YE ZA ZM ZW`
  .split(" ")
  .filter((code, index, codes) => codes.indexOf(code) === index)
  .map(code => countryDisplayNames.of(code) ?? code)
  .sort((a, b) => a.localeCompare(b));

function Field({ label, children, required = false }: { label: string; children: React.ReactNode; required?: boolean }) {
  return <div className={fieldClass}><Label>{label}{required && <span className="ml-1 text-destructive" aria-hidden="true">*</span>}</Label>{children}</div>;
}

function fromEmployee(employee: EmployeeRecord): EmployeeForm {
  return {
    employeeCode: employee.employeeCode ?? "",
    userId: employee.userId ?? "",
    name: employee.name ?? "",
    dateOfBirth: employee.dateOfBirth ?? "",
    gender: employee.gender ?? "",
    phone: employee.phone ?? "",
    email: employee.email ?? "",
    currentAddress: employee.currentAddress ?? "",
    permanentAddress: employee.permanentAddress ?? "",
    highestEducationLevel: employee.highestEducationLevel ?? "",
    nationality: employee.nationality ?? "",
    religion: employee.religion ?? "",
    emergencyContactName: employee.emergencyContactName ?? "",
    emergencyContactPhone: employee.emergencyContactPhone ?? "",
    department: employee.department ?? "",
    position: employee.position ?? "",
    salary: employee.salary ?? "",
    overtimeRate: employee.overtimeRate ?? "",
    employmentType: employee.employmentType ?? "",
    contractType: employee.contractType ?? "",
    joinedDate: employee.joinedDate ?? "",
    isActive: employee.isActive,
    idCards: employee.idCards.map(card => ({
      ...card,
      newFrontImage: null,
      newBackImage: null,
      removeFrontImage: false,
      removeBackImage: false
    })),
    histories: employee.histories.map(history => ({
      ...history,
      newFiles: [],
      removedFileIds: []
    }))
  };
}

export default function EmployeeDialog({ open, employee, users, location, onOpenChange, onSaved }: Props) {
  const [form, setForm] = React.useState<EmployeeForm>(emptyForm);
  const [isSaving, setIsSaving] = React.useState(false);

  React.useEffect(() => {
    if (open) setForm(employee ? fromEmployee(employee) : emptyForm());
  }, [open, employee]);

  const setField = <K extends keyof EmployeeForm>(key: K, value: EmployeeForm[K]) => {
    setForm(current => ({ ...current, [key]: value }));
  };

  const addIdCard = () => {
    setField("idCards", [...form.idCards, {
      id: crypto.randomUUID(),
      idType: "NATIONAL_ID",
      idNumber: "",
      issueDate: null,
      expiryDate: null,
      issuingCountry: null,
      frontImage: null,
      backImage: null,
      newFrontImage: null,
      newBackImage: null,
      removeFrontImage: false,
      removeBackImage: false
    }]);
  };

  const updateIdCard = (id: string, updates: Partial<IdCardForm>) => {
    setField("idCards", form.idCards.map(card => card.id === id ? { ...card, ...updates } : card));
  };

  const addHistory = (historyType: HistoryForm["historyType"]) => {
    setForm(current => ({
      ...current,
      histories: [...current.histories, {
        id: crypto.randomUUID(),
        historyType,
        institution: "",
        schoolType: null,
        title: "",
        award: null,
        fieldOfStudy: null,
        department: null,
        lastDrawnSalary: null,
        employmentType: null,
        contractType: null,
        startDate: null,
        endDate: null,
        description: null,
        files: [],
        newFiles: [],
        removedFileIds: []
      }]
    }));
  };

  const updateHistory = (id: string, updates: Partial<HistoryForm>) => {
    setForm(current => ({
      ...current,
      histories: current.histories.map(history => history.id === id ? { ...history, ...updates } : history)
    }));
  };

  const uploadHeaders = { "X-Resort-Location": location };

  const save = async () => {
    if (!form.employeeCode.trim() || !form.name.trim()) {
      toast("Employee code and name are required.");
      return;
    }
    if (form.histories.some(history => !history.institution.trim() || !history.title.trim())) {
      toast("Enter an institution/company and qualification/position for every history entry.");
      return;
    }
    if (form.histories.some(history => history.newFiles.some(file => file.size > 10 * 1024 * 1024))) {
      toast("Each attachment must be 10MB or smaller.");
      return;
    }
    if (form.idCards.some(card => !card.idNumber.trim())) {
      toast("Enter an ID number for every ID card.");
      return;
    }
    if (form.idCards.some(card => [card.newFrontImage, card.newBackImage].some(file => file && file.size > 10 * 1024 * 1024))) {
      toast("Each ID card image must be 10MB or smaller.");
      return;
    }

    setIsSaving(true);
    try {
      const body = {
        ...form,
        userId: form.userId || null,
        dateOfBirth: form.dateOfBirth || null,
        gender: form.gender || null,
        phone: form.phone || null,
        email: form.email || null,
        currentAddress: form.currentAddress || null,
        permanentAddress: form.permanentAddress || null,
        highestEducationLevel: form.highestEducationLevel || null,
        nationality: form.nationality || null,
        religion: form.religion || null,
        emergencyContactName: form.emergencyContactName || null,
        emergencyContactPhone: form.emergencyContactPhone || null,
        department: form.department || null,
        position: form.position || null,
        salary: form.salary || null,
        overtimeRate: form.overtimeRate || null,
        employmentType: form.employmentType || null,
        contractType: form.contractType || null,
        joinedDate: form.joinedDate || null,
        idCards: form.idCards.map(({
          frontImage: _frontImage,
          backImage: _backImage,
          newFrontImage: _newFrontImage,
          newBackImage: _newBackImage,
          removeFrontImage: _removeFrontImage,
          removeBackImage: _removeBackImage,
          ...card
        }) => ({
          ...card,
          issueDate: card.issueDate || null,
          expiryDate: card.expiryDate || null,
          issuingCountry: card.issuingCountry || null
        })),
        histories: form.histories.map(({ newFiles: _newFiles, removedFileIds: _removedFileIds, files: _files, ...history }) => ({
          ...history,
          schoolType: history.schoolType || null,
          award: history.award || null,
          fieldOfStudy: history.fieldOfStudy || null,
          department: history.department || null,
          lastDrawnSalary: history.lastDrawnSalary || null,
          employmentType: history.employmentType || null,
          contractType: history.contractType || null,
          startDate: history.startDate || null,
          endDate: history.endDate || null,
          description: history.description || null
        }))
      };
      const response = await fetch(employee ? `/api/hr/employees/${employee.id}` : "/api/hr/employees", {
        method: employee ? "PUT" : "POST",
        headers: { "Content-Type": "application/json", ...uploadHeaders },
        body: JSON.stringify(body)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Employee could not be saved.");
      const savedEmployee = result.data as EmployeeRecord;
      const fileErrors: string[] = [];
      const failedDeletes = new Map<string, string[]>();
      const failedUploads = new Set<string>();
      const failedIdCardUploads = new Set<string>();

      for (const history of form.histories) {
        for (const fileId of history.removedFileIds) {
          const deleteResponse = await fetch(`/api/hr/files/${fileId}`, { method: "DELETE", headers: uploadHeaders });
          if (!deleteResponse.ok && deleteResponse.status !== 404) {
            failedDeletes.set(history.id, [...(failedDeletes.get(history.id) ?? []), fileId]);
            fileErrors.push(`Could not remove ${history.files.find(file => file.id === fileId)?.fileName ?? "an attachment"}.`);
          }
        }
        if (history.newFiles.length) {
          const filesFormData = new FormData();
          history.newFiles.forEach(file => filesFormData.append("files", file));
          const uploadResponse = await fetch(
            `/api/hr/employees/${savedEmployee.id}/history/${history.id}/files`,
            { method: "POST", headers: uploadHeaders, body: filesFormData }
          );
          if (!uploadResponse.ok) {
            const uploadResult = await uploadResponse.json();
            failedUploads.add(history.id);
            fileErrors.push(uploadResult.message || `Could not upload files for ${history.institution}.`);
          }
        }
      }

      for (const card of form.idCards) {
        if (!card.newFrontImage && !card.newBackImage && !card.removeFrontImage && !card.removeBackImage) continue;
        const imageFormData = new FormData();
        if (card.newFrontImage) imageFormData.append("frontImage", card.newFrontImage);
        if (card.newBackImage) imageFormData.append("backImage", card.newBackImage);
        imageFormData.append("removeFrontImage", String(card.removeFrontImage));
        imageFormData.append("removeBackImage", String(card.removeBackImage));
        const imageResponse = await fetch(
          `/api/hr/employees/${savedEmployee.id}/id-cards/${card.id}/images`,
          { method: "POST", headers: uploadHeaders, body: imageFormData }
        );
        if (!imageResponse.ok) {
          const imageResult = await imageResponse.json();
          failedIdCardUploads.add(card.id);
          fileErrors.push(imageResult.message || `Could not upload images for ${card.idType.replaceAll("_", " ")}.`);
        }
      }

      if (fileErrors.length) {
        const detailResponse = await fetch(`/api/hr/employees/${savedEmployee.id}`, { headers: uploadHeaders });
        if (detailResponse.ok) {
          const detailResult = await detailResponse.json();
          const currentEmployee = detailResult.data as EmployeeRecord;
          const currentHistories = new Map(currentEmployee.histories.map(history => [history.id, history]));
          const currentIdCards = new Map(currentEmployee.idCards.map(card => [card.id, card]));
          setForm({
            ...fromEmployee(currentEmployee),
            histories: form.histories.map(history => {
              const refreshed = currentHistories.get(history.id);
              return {
                ...history,
                files: refreshed?.files ?? [],
                newFiles: failedUploads.has(history.id) ? history.newFiles : [],
                removedFileIds: failedDeletes.get(history.id) ?? []
              };
            }),
            idCards: form.idCards.map(card => ({
              ...(currentIdCards.get(card.id) ? {
                ...currentIdCards.get(card.id)!
              } : card),
              newFrontImage: failedIdCardUploads.has(card.id) ? card.newFrontImage : null,
              newBackImage: failedIdCardUploads.has(card.id) ? card.newBackImage : null,
              removeFrontImage: failedIdCardUploads.has(card.id) && card.removeFrontImage,
              removeBackImage: failedIdCardUploads.has(card.id) && card.removeBackImage
            }))
          });
        }
        toast(`Employee saved, but some attachments need attention: ${fileErrors.join(" ")}`);
        return;
      }

      toast(employee ? "Employee updated." : "Employee created.");
      onOpenChange(false);
      onSaved();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Employee could not be saved.");
    } finally {
      setIsSaving(false);
    }
  };

  const openFileInNewWindow = async (url: string, errorMessage: string) => {
    const newWindow = window.open("about:blank", "_blank");
    if (!newWindow) {
      toast("Allow pop-ups to view this file.");
      return;
    }
    newWindow.opener = null;

    try {
      const response = await fetch(url, { headers: uploadHeaders });
      if (!response.ok) throw new Error(errorMessage);
      const objectUrl = URL.createObjectURL(await response.blob());
      newWindow.location.href = objectUrl;
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    } catch (error) {
      newWindow.close();
      toast(error instanceof Error ? error.message : errorMessage);
    }
  };

  const openIdCardImage = (card: IdCardForm, side: "front" | "back") =>
    openFileInNewWindow(
      `/api/hr/id-cards/${card.id}/images/${side}`,
      "Unable to open ID card image."
    );

  const renderIdCardImage = (card: IdCardForm, side: "front" | "back") => {
    const image = side === "front" ? card.frontImage : card.backImage;
    const newImage = side === "front" ? card.newFrontImage : card.newBackImage;
    const isRemoved = side === "front" ? card.removeFrontImage : card.removeBackImage;
    const imageField = side === "front" ? "newFrontImage" : "newBackImage";
    const removeField = side === "front" ? "removeFrontImage" : "removeBackImage";
    return (
      <div className={fieldClass}>
        <Label>{side === "front" ? "ID Front Image" : "ID Back Image"}</Label>
        {image && !isRemoved && (
          <div className="flex items-center gap-2 text-sm">
            <button type="button" className="text-left text-primary underline" onClick={() => openIdCardImage(card, side)}>
              {image.fileName}
            </button>
            <span className="text-muted-foreground">({Math.ceil(image.fileSize / 1024)} KB)</span>
            <button type="button" className="text-destructive" onClick={() => updateIdCard(card.id, { [removeField]: true })} disabled={isSaving}>
              Remove
            </button>
          </div>
        )}
        {isRemoved && !newImage && <span className="text-sm text-muted-foreground">Image will be removed when saved.</span>}
        {newImage && (
          <div className="flex items-center gap-2 text-sm">
            <span>{newImage.name} <span className="text-muted-foreground">(pending upload)</span></span>
            <button type="button" className="text-destructive" onClick={() => updateIdCard(card.id, { [imageField]: null })} disabled={isSaving}>Remove</button>
          </div>
        )}
        <input
          type="file"
          accept="image/jpeg,image/png"
          disabled={isSaving}
          onChange={event => {
            const file = event.target.files?.[0] ?? null;
            if (file) updateIdCard(card.id, { [imageField]: file });
            event.target.value = "";
          }}
        />
      </div>
    );
  };

  const renderHistorySection = (historyType: HistoryForm["historyType"], title: string) => {
    const entries = form.histories.filter(history => history.historyType === historyType);
    return (
      <section className="flex flex-col gap-3 rounded-md border p-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold">{title}</h3>
          <ButtonCustom type="button" variant="black" size="sm" onClick={() => addHistory(historyType)} disabled={isSaving}>
            Add {historyType === "EDUCATION" ? "Education" : "Experience"}
          </ButtonCustom>
        </div>
        {entries.length === 0 && <p className="text-sm text-muted-foreground">No entries added.</p>}
        {entries.map((history, index) => (
          <div key={history.id} className="flex flex-col gap-4 rounded-md border bg-muted/20 p-3">
            {historyType === "EDUCATION" ? (
              <>
                <div className="overflow-x-auto">
                  <div
                    className="grid min-w-[1120px] items-end gap-3"
                    style={{ gridTemplateColumns: "minmax(180px, 1.5fr) minmax(150px, 1fr) minmax(140px, 1fr) minmax(140px, 1fr) minmax(180px, 1.5fr) minmax(180px, 1fr) 90px" }}
                  >
                  <Field label="School / Institution" required>
                    <input className={inputClass} value={history.institution} maxLength={255} onChange={event => updateHistory(history.id, { institution: event.target.value })} required disabled={isSaving} />
                  </Field>
                  <Field label="School Type">
                    <select className={inputClass} value={history.schoolType ?? ""} onChange={event => updateHistory(history.id, { schoolType: event.target.value || null })} disabled={isSaving}>
                      <option value="">Select type</option>
                      <option value="UNIVERSITY">University</option>
                      <option value="COLLEGE">College</option>
                      <option value="INSTITUTE">Institute</option>
                      <option value="VOCATIONAL_SCHOOL">Vocational School</option>
                      <option value="HIGH_SCHOOL">High School</option>
                    </select>
                  </Field>
                  <Field label="Start Date">
                    <input type="date" className={inputClass} value={history.startDate ?? ""} onChange={event => updateHistory(history.id, { startDate: event.target.value || null })} disabled={isSaving} />
                  </Field>
                  <Field label="End Date">
                    <input type="date" className={inputClass} value={history.endDate ?? ""} onChange={event => updateHistory(history.id, { endDate: event.target.value || null })} disabled={isSaving} />
                  </Field>
                  <Field label="Qualification" required>
                    <input className={inputClass} value={history.title} maxLength={255} onChange={event => updateHistory(history.id, { title: event.target.value })} required disabled={isSaving} />
                  </Field>
                  <Field label="Award">
                    <select className={inputClass} value={history.award ?? ""} onChange={event => updateHistory(history.id, { award: event.target.value || null })} disabled={isSaving}>
                      <option value="">Select award</option>
                      <option value="DOCTORATE">Doctorate</option>
                      <option value="MASTER">Master</option>
                      <option value="BACHELOR">Bachelor</option>
                      <option value="DIPLOMA">Diploma</option>
                      <option value="PROFESSIONAL_CERTIFICATE">Professional Certificate</option>
                      <option value="CERTIFICATE">Certificate</option>
                    </select>
                  </Field>
                  <div className="flex min-w-0 items-end">
                    <ButtonCustom type="button" variant="red" size="sm" className="w-full" onClick={() => setField("histories", form.histories.filter(entry => entry.id !== history.id))} disabled={isSaving}>
                      Remove
                    </ButtonCustom>
                  </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <h4 className="text-sm font-medium">{title} {index + 1}</h4>
                <div className="overflow-x-auto">
                  <div
                    className="grid min-w-[1380px] items-end gap-3"
                    style={{ gridTemplateColumns: "minmax(180px, 1.5fr) minmax(150px, 1fr) minmax(180px, 1.5fr) minmax(150px, 1fr) minmax(140px, 1fr) minmax(140px, 1fr) minmax(170px, 1fr) minmax(170px, 1fr) 90px" }}
                  >
                    <Field label="Company" required>
                      <input className={inputClass} value={history.institution} maxLength={255} onChange={event => updateHistory(history.id, { institution: event.target.value })} required disabled={isSaving} />
                    </Field>
                    <Field label="Department">
                      <input className={inputClass} value={history.department ?? ""} maxLength={100} onChange={event => updateHistory(history.id, { department: event.target.value || null })} disabled={isSaving} />
                    </Field>
                    <Field label="Position" required>
                      <input className={inputClass} value={history.title} maxLength={255} onChange={event => updateHistory(history.id, { title: event.target.value })} required disabled={isSaving} />
                    </Field>
                    <Field label="Last Drawn Salary">
                      <input type="number" min="0" step="0.01" className={inputClass} value={history.lastDrawnSalary ?? ""} onChange={event => updateHistory(history.id, { lastDrawnSalary: event.target.value || null })} disabled={isSaving} />
                    </Field>
                    <Field label="Start Date">
                      <input type="date" className={inputClass} value={history.startDate ?? ""} onChange={event => updateHistory(history.id, { startDate: event.target.value || null })} disabled={isSaving} />
                    </Field>
                    <Field label="End Date">
                      <input type="date" className={inputClass} value={history.endDate ?? ""} onChange={event => updateHistory(history.id, { endDate: event.target.value || null })} disabled={isSaving} />
                    </Field>
                    <Field label="Contract / Permanent">
                      <select className={inputClass} value={history.contractType ?? ""} onChange={event => updateHistory(history.id, { contractType: event.target.value || null })} disabled={isSaving}>
                        <option value="">Not specified</option>
                        <option value="CONTRACT">Contract</option>
                        <option value="PERMANENT">Permanent</option>
                      </select>
                    </Field>
                    <Field label="Part-time / Full-time">
                      <select className={inputClass} value={history.employmentType ?? ""} onChange={event => updateHistory(history.id, { employmentType: event.target.value || null })} disabled={isSaving}>
                        <option value="">Not specified</option>
                        <option value="PART_TIME">Part-time</option>
                        <option value="FULL_TIME">Full-time</option>
                      </select>
                    </Field>
                    <div className="flex min-w-0 items-end">
                      <ButtonCustom type="button" variant="red" size="sm" className="w-full" onClick={() => setField("histories", form.histories.filter(entry => entry.id !== history.id))} disabled={isSaving}>
                        Remove
                      </ButtonCustom>
                    </div>
                  </div>
                </div>
                <Field label="Details">
                  <Textarea value={history.description ?? ""} maxLength={10000} onChange={event => updateHistory(history.id, { description: event.target.value || null })} disabled={isSaving} />
                </Field>
              </>
            )}
            <div className={fieldClass}>
              <Label>Attachments (up to 20 files; PDF, Office documents, JPG/PNG; max 10MB each)</Label>
              <input type="file" multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png" disabled={isSaving}
                onChange={event => {
                  const newFiles = [...history.newFiles, ...Array.from(event.target.files ?? [])];
                  if (newFiles.length + history.files.length > 20) {
                    toast("A history entry can have no more than 20 files.");
                    return;
                  }
                  updateHistory(history.id, { newFiles });
                  event.target.value = "";
                }} />
              <ul className="flex flex-col gap-1 text-sm">
                {history.files.map(file => (
                  <li key={file.id} className="flex items-center gap-2">
                    <button type="button" className="text-left text-primary underline" onClick={() => openFileInNewWindow(`/api/hr/files/${file.id}`, "Unable to open attachment.")}>{file.fileName}</button>
                    <span className="text-muted-foreground">({Math.ceil(file.fileSize / 1024)} KB)</span>
                    <button type="button" className="text-destructive" onClick={() => updateHistory(history.id, {
                      files: history.files.filter(item => item.id !== file.id),
                      removedFileIds: [...history.removedFileIds, file.id]
                    })} disabled={isSaving}>Remove</button>
                  </li>
                ))}
                {history.newFiles.map((file, fileIndex) => (
                  <li key={`${file.name}-${file.lastModified}-${fileIndex}`} className="flex items-center gap-2">
                    <span>{file.name} <span className="text-muted-foreground">(pending upload)</span></span>
                    <button type="button" className="text-destructive" onClick={() => updateHistory(history.id, {
                      newFiles: history.newFiles.filter((_, indexOfFile) => indexOfFile !== fileIndex)
                    })} disabled={isSaving}>Remove</button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </section>
    );
  };

  return (
    <Dialog open={open} onOpenChange={value => !isSaving && onOpenChange(value)}>
      <DialogContent className="h-[90vh] max-h-[90vh] grid-rows-[auto_minmax(0,1fr)_auto] overflow-scroll sm:max-w-5xl">
        <DialogHeader>
          <DialogTitle>{employee ? "Edit Employee" : "New Employee"}</DialogTitle>
          <DialogDescription>Manage employee information, employment details, and history attachments.</DialogDescription>
        </DialogHeader>

        <div style={{ overflowY: 'scroll' }} className="flex min-h-0 flex-col gap-6">
          <section className="flex flex-col gap-3 rounded-md border p-4">
            <h3 className="font-semibold">General Information</h3>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Employee Code" required>
                <input className={inputClass} value={form.employeeCode} maxLength={50} onChange={event => setField("employeeCode", event.target.value)} required disabled={isSaving} />
              </Field>
              <Field label="Link to System User (optional)">
                <select className={inputClass} value={form.userId} onChange={event => setField("userId", event.target.value)} disabled={isSaving}>
                  <option value="">Not linked</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.userName} — {user.name}{user.email ? ` (${user.email})` : ""}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Nationality">
                <select className={inputClass} value={form.nationality} onChange={event => setField("nationality", event.target.value)} disabled={isSaving}>
                  <option value="">Select nationality</option>
                  {[
                    "Myanmar", "Thai", "Chinese", "Indian", "Bangladeshi", "Nepalese",
                    "Cambodian", "Laotian", "Vietnamese", "Malaysian", "Singaporean",
                    "Indonesian", "Filipino", "Japanese", "Korean", "American", "British",
                    "Australian", "Canadian", "Other"
                  ].map(nationality => <option key={nationality} value={nationality}>{nationality}</option>)}
                </select>
              </Field>
              <Field label="Religion">
                <select className={inputClass} value={form.religion} onChange={event => setField("religion", event.target.value)} disabled={isSaving}>
                  <option value="">Select religion</option>
                  <option value="BUDDHISM">Buddhism</option>
                  <option value="CHRISTIANITY">Christianity</option>
                  <option value="ISLAM">Islam</option>
                  <option value="HINDUISM">Hinduism</option>
                  <option value="JUDAISM">Judaism</option>
                  <option value="SIKHISM">Sikhism</option>
                  <option value="OTHER">Other</option>
                  <option value="NONE">None</option>
                  <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-4 gap-3">
              <Field label="Employee Name" required>
                <input className={inputClass} value={form.name} maxLength={255} onChange={event => setField("name", event.target.value)} required disabled={isSaving} />
              </Field>
              <Field label="Highest Education Level">
                <select className={inputClass} value={form.highestEducationLevel} onChange={event => setField("highestEducationLevel", event.target.value)} disabled={isSaving}>
                  <option value="">Not specified</option>
                  <option value="HIGH_SCHOOL">High School</option>
                  <option value="VOCATIONAL_CERTIFICATE">Vocational Certificate</option>
                  <option value="DIPLOMA">Diploma</option>
                  <option value="BACHELORS_DEGREE">Bachelor&apos;s Degree</option>
                  <option value="MASTERS_DEGREE">Master&apos;s Degree</option>
                  <option value="DOCTORATE">Doctorate</option>
                  <option value="OTHER">Other</option>
                </select>
              </Field>
              <Field label="Date of Birth">
                <input type="date" className={inputClass} value={form.dateOfBirth} onChange={event => setField("dateOfBirth", event.target.value)} disabled={isSaving} />
              </Field>
              <Field label="Gender">
                <select className={inputClass} value={form.gender} onChange={event => setField("gender", event.target.value)} disabled={isSaving}>
                  <option value="">Not specified</option>
                  <option value="Female">Female</option><option value="Male">Male</option><option value="Other">Other</option>
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-4 gap-3">
              <Field label="Phone">
                <input className={inputClass} value={form.phone} maxLength={50} onChange={event => setField("phone", event.target.value)} disabled={isSaving} />
              </Field>
              <Field label="Email">
                <input type="email" className={inputClass} value={form.email} maxLength={255} onChange={event => setField("email", event.target.value)} disabled={isSaving} />
              </Field>
              <Field label="Emergency Contact Name">
                <input className={inputClass} value={form.emergencyContactName} maxLength={255} onChange={event => setField("emergencyContactName", event.target.value)} disabled={isSaving} />
              </Field>
              <Field label="Emergency Contact Phone">
                <input className={inputClass} value={form.emergencyContactPhone} maxLength={50} onChange={event => setField("emergencyContactPhone", event.target.value)} disabled={isSaving} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Current Address">
                <Textarea value={form.currentAddress} maxLength={10000} onChange={event => setField("currentAddress", event.target.value)} disabled={isSaving} />
              </Field>
              <Field label="Permanent Address">
                <Textarea value={form.permanentAddress} maxLength={10000} onChange={event => setField("permanentAddress", event.target.value)} disabled={isSaving} />
              </Field>
            </div>
          </section>

          <section className="flex flex-col gap-3 rounded-md border p-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-semibold">ID Cards</h3>
              <ButtonCustom type="button" variant="black" size="sm" onClick={addIdCard} disabled={isSaving || form.idCards.length >= 100}>
                Add ID Card
              </ButtonCustom>
            </div>
            {form.idCards.length === 0 && <p className="text-sm text-muted-foreground">No ID cards added.</p>}
            {form.idCards.map((card, index) => (
              <div key={card.id} className="flex flex-col gap-4 rounded-md border bg-muted/20 p-3">
                <div className="flex items-center">
                  <h4 className="text-sm font-medium">ID Card {index + 1}</h4>
                </div>
                <div className="grid grid-cols-8 items-end gap-2">
                  <Field label="ID Type" required>
                    <select className={inputClass} value={card.idType} onChange={event => updateIdCard(card.id, { idType: event.target.value })} disabled={isSaving}>
                      <option value="NATIONAL_ID">National ID</option>
                      <option value="FOREIGN_ID">Foreign ID</option>
                      <option value="PASSPORT">Passport</option>
                      <option value="WORK_PERMIT">Work Permit</option>
                      <option value="DRIVING_LICENSE">Driving License</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </Field>
                  <Field label="ID Number" required>
                    <input className={inputClass} value={card.idNumber} maxLength={100} onChange={event => updateIdCard(card.id, { idNumber: event.target.value })} required disabled={isSaving} />
                  </Field>
                  <Field label="Issuing Country">
                    <select className={inputClass} value={card.issuingCountry ?? ""} onChange={event => updateIdCard(card.id, { issuingCountry: event.target.value || null })} disabled={isSaving}>
                      <option value="">Select country</option>
                      {countryOptions.map(country => <option key={country} value={country}>{country}</option>)}
                    </select>
                  </Field>
                  <Field label="Issue Date">
                    <input type="date" className={inputClass} value={card.issueDate ?? ""} onChange={event => updateIdCard(card.id, { issueDate: event.target.value || null })} disabled={isSaving} />
                  </Field>
                  <Field label="Expiry Date">
                    <input type="date" className={inputClass} value={card.expiryDate ?? ""} onChange={event => updateIdCard(card.id, { expiryDate: event.target.value || null })} disabled={isSaving} />
                  </Field>
                  {renderIdCardImage(card, "front")}
                  {renderIdCardImage(card, "back")}
                  <div className="flex min-w-0 items-end">
                    <ButtonCustom
                      type="button"
                      variant="red"
                      size="sm"
                      className="w-full"
                      onClick={() => setField("idCards", form.idCards.filter(item => item.id !== card.id))}
                      disabled={isSaving}
                    >
                      Remove
                    </ButtonCustom>
                  </div>
                </div>
              </div>
            ))}
          </section>

          <section className="flex flex-col gap-3 rounded-md border p-4">
            <h3 className="font-semibold">Current Employment Information</h3>
            <div className="grid grid-cols-4 gap-3">
              <Field label="Department">
                <input className={inputClass} value={form.department} maxLength={100} onChange={event => setField("department", event.target.value)} disabled={isSaving} />
              </Field>
              <Field label="Position">
                <input className={inputClass} value={form.position} maxLength={100} onChange={event => setField("position", event.target.value)} disabled={isSaving} />
              </Field>
              <Field label="Part-time / Full-time">
                <select className={inputClass} value={form.employmentType} onChange={event => setField("employmentType", event.target.value)} disabled={isSaving}>
                  <option value="">Not specified</option><option value="PART_TIME">Part-time</option><option value="FULL_TIME">Full-time</option>
                </select>
              </Field>
              <Field label="Contract / Permanent">
                <select className={inputClass} value={form.contractType} onChange={event => setField("contractType", event.target.value)} disabled={isSaving}>
                  <option value="">Not specified</option><option value="CONTRACT">Contract</option><option value="PERMANENT">Permanent</option>
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-4 gap-3">
              <Field label="Salary">
                <input type="number" min="0" step="0.01" className={inputClass} value={form.salary} onChange={event => setField("salary", event.target.value)} disabled={isSaving} />
              </Field>
              <Field label="O/T Rate">
                <input type="number" min="0" step="0.01" className={inputClass} value={form.overtimeRate} onChange={event => setField("overtimeRate", event.target.value)} disabled={isSaving} />
              </Field>
              <Field label="Joined Date">
                <input type="date" className={inputClass} value={form.joinedDate} onChange={event => setField("joinedDate", event.target.value)} disabled={isSaving} />
              </Field>
              <Field label="Employee Status" required>
                <select className={inputClass} value={form.isActive ? "true" : "false"} onChange={event => setField("isActive", event.target.value === "true")} disabled={isSaving}>
                  <option value="true">Active</option><option value="false">Inactive</option>
                </select>
              </Field>
            </div>
          </section>

          {renderHistorySection("EDUCATION", "Education History")}
          {renderHistorySection("EMPLOYMENT", "Working Experience History")}
        </div>

        <DialogFooter>
          <ButtonCustom type="button" variant="green" onClick={save} disabled={isSaving || !form.employeeCode.trim() || !form.name.trim()}>
            {isSaving ? "Saving..." : "Save Employee"}
          </ButtonCustom>
          <ButtonCustom type="button" variant="red" onClick={() => onOpenChange(false)} disabled={isSaving}>Cancel</ButtonCustom>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
