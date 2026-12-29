"use client";

import * as React from "react";
import ExcelJS from "exceljs";
import { Check } from "lucide-react";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import type { CaddyAssignmentRow } from "@/core/services/contracts/ICaddyService";
import { Theme } from "@/core/constants";
import { ButtonCustom } from "@/lib/components/web/react/uicustom/buttoncustom";
import { Group, GroupContent, GroupTitle } from "@/lib/components/web/react/uicustom/group";
import { Loader } from "@/lib/components/web/react/uicustom/loader";
import { Label } from "@/lib/components/web/react/ui/label";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

type ReportMode = "daily" | "monthly";
type CaddyServiceKey = "korea_caddy_morning" | "korea_caddy_evening" | "thai_caddy" | "forecaddy";
type MassageServiceKey = "m130" | "m300" | "m600" | "m730";

type ServiceColumn =
  | { key: CaddyServiceKey; label: string; kind: "caddy"; priceKey: "korea_caddy_morning_price" | "korea_caddy_evening_price" | "thai_caddy_price" | "forecaddy_price" }
  | { key: MassageServiceKey; label: string; kind: "massage"; bodyPriceKey: "m130_body_price" | "m300_body_price" | "m600_body_price" | "m730_body_price"; footPriceKey: "m130_foot_price" | "m300_foot_price" | "m600_foot_price" | "m730_foot_price" };

interface CaddyReportDisplayRow {
  id: string;
  caddyNo: string;
  caddyName: string;
  services: Record<CaddyServiceKey, boolean | number>;
  massage: Record<MassageServiceKey, { body: boolean | number; foot: boolean | number }>;
  totalCaddy: number;
  totalMassage: number;
  total: number;
  totalFee: number;
}

const serviceColumns: ServiceColumn[] = [
  { key: "korea_caddy_morning", label: "Korea Caddy Morning", kind: "caddy", priceKey: "korea_caddy_morning_price" },
  { key: "korea_caddy_evening", label: "Korea Caddy Evening", kind: "caddy", priceKey: "korea_caddy_evening_price" },
  { key: "thai_caddy", label: "Thai Caddy", kind: "caddy", priceKey: "thai_caddy_price" },
  { key: "forecaddy", label: "Fore Caddy", kind: "caddy", priceKey: "forecaddy_price" },
  { key: "m130", label: "1:30 PM", kind: "massage", bodyPriceKey: "m130_body_price", footPriceKey: "m130_foot_price" },
  { key: "m300", label: "3:00 PM", kind: "massage", bodyPriceKey: "m300_body_price", footPriceKey: "m300_foot_price" },
  { key: "m600", label: "6:00 PM", kind: "massage", bodyPriceKey: "m600_body_price", footPriceKey: "m600_foot_price" },
  { key: "m730", label: "7:30 PM", kind: "massage", bodyPriceKey: "m730_body_price", footPriceKey: "m730_foot_price" }
];

const caddyColumns = serviceColumns.filter((column): column is Extract<ServiceColumn, { kind: "caddy" }> => column.kind === "caddy");
const massageColumns = serviceColumns.filter((column): column is Extract<ServiceColumn, { kind: "massage" }> => column.kind === "massage");

function formatLocalDate(value: Date) {
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
}

function isServiceSelected(row: CaddyAssignmentRow, column: ServiceColumn) {
  return column.kind === "caddy" ? row[column.key] : row[column.key] !== null;
}

function getAssignmentCounts(row: CaddyAssignmentRow) {
  const totalCaddy = caddyColumns.filter(column => isServiceSelected(row, column)).length;
  const totalMassage = massageColumns.filter(column => isServiceSelected(row, column)).length;
  return { totalCaddy, totalMassage, total: totalCaddy + totalMassage };
}

function getTotalFee(row: CaddyAssignmentRow) {
  return serviceColumns.reduce((fee, column) => {
    if (column.kind === "caddy")
      return fee + (row[column.key] ? Number(row[column.priceKey]) : 0);
    if (row[column.key] === "BODY") return fee + Number(row[column.bodyPriceKey]);
    if (row[column.key] === "FOOT") return fee + Number(row[column.footPriceKey]);
    return fee;
  }, 0);
}

function emptyServices(): Record<CaddyServiceKey, number> {
  return Object.fromEntries(caddyColumns.map(column => [column.key, 0])) as Record<CaddyServiceKey, number>;
}

function emptyMassage(): Record<MassageServiceKey, { body: number; foot: number }> {
  return Object.fromEntries(massageColumns.map(column => [column.key, { body: 0, foot: 0 }])) as Record<MassageServiceKey, { body: number; foot: number }>;
}

export default function CaddyAssignmentReport({ mode }: { mode: ReportMode }) {
  const params = useParams();
  const location = params.location as string;
  const headers = React.useMemo(() => ({ "X-Resort-Location": location }), [location]);
  const [dailyDate, setDailyDate] = React.useState<Date | null>(new Date());
  const [month, setMonth] = React.useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  });
  const [assignments, setAssignments] = React.useState<CaddyAssignmentRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const reportRef = React.useRef<HTMLTableElement>(null);

  const searchReport = async () => {
    const filter = mode === "daily" ? (dailyDate ? formatLocalDate(dailyDate) : "") : month;
    if (!filter) {
      toast(mode === "daily" ? "Select a date." : "Select a month.");
      return;
    }

    setIsLoading(true);
    try {
      const query = mode === "daily" ? `date=${encodeURIComponent(filter)}` : `month=${encodeURIComponent(filter)}`;
      const path = mode === "daily" ? "caddydailyreport" : "caddymonthlyreport";
      const response = await fetch(`/api/reports/${path}?${query}`, { headers });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "C&M report could not be loaded.");
      setAssignments(result.data);
    } catch (error) {
      toast(error instanceof Error ? error.message : "C&M report could not be loaded.");
      setAssignments([]);
    } finally {
      setIsLoading(false);
    }
  };

  const reportRows = React.useMemo<CaddyReportDisplayRow[]>(() => {
    if (mode === "daily") {
      return assignments.map(row => {
        const services = Object.fromEntries(caddyColumns.map(column => [column.key, row[column.key]])) as Record<CaddyServiceKey, boolean>;
        const massage = Object.fromEntries(massageColumns.map(column => [column.key, {
          body: row[column.key] === "BODY",
          foot: row[column.key] === "FOOT"
        }])) as Record<MassageServiceKey, { body: boolean; foot: boolean }>;
        const totals = getAssignmentCounts(row);
        return {
          id: row.caddy_id,
          caddyNo: row.caddy_no,
          caddyName: row.caddy_name,
          services,
          massage,
          totalCaddy: totals.totalCaddy,
          totalMassage: totals.totalMassage,
          total: totals.total,
          totalFee: getTotalFee(row)
        };
      });
    }

    const grouped = new Map<string, CaddyReportDisplayRow & { caddyNos: Set<string> }>();
    assignments.forEach(row => {
      const totals = getAssignmentCounts(row);
      if (totals.total === 0) return;

      const key = row.caddy_name.trim().toLocaleLowerCase();
      let aggregate = grouped.get(key);
      if (!aggregate) {
        aggregate = {
          id: key,
          caddyNo: "",
          caddyName: row.caddy_name,
          caddyNos: new Set<string>(),
          services: emptyServices(),
          massage: emptyMassage(),
          totalCaddy: 0,
          totalMassage: 0,
          total: 0,
          totalFee: 0
        };
        grouped.set(key, aggregate);
      }

      aggregate.caddyNos.add(row.caddy_no);
      caddyColumns.forEach(column => {
        if (row[column.key]) aggregate.services[column.key] = Number(aggregate.services[column.key]) + 1;
      });
      massageColumns.forEach(column => {
        if (row[column.key] === "BODY") aggregate.massage[column.key].body = Number(aggregate.massage[column.key].body) + 1;
        if (row[column.key] === "FOOT") aggregate.massage[column.key].foot = Number(aggregate.massage[column.key].foot) + 1;
      });
      aggregate.totalCaddy += totals.totalCaddy;
      aggregate.totalMassage += totals.totalMassage;
      aggregate.total += totals.total;
      aggregate.totalFee += getTotalFee(row);
    });

    return [...grouped.values()]
      .map(row => ({ ...row, caddyNo: [...row.caddyNos].sort().join(", ") }))
      .sort((left, right) => left.caddyName.localeCompare(right.caddyName));
  }, [assignments, mode]);

  const totals = React.useMemo(() => reportRows.reduce((sum, row) => {
    sum.totalCaddy += row.totalCaddy;
    sum.totalMassage += row.totalMassage;
    sum.total += row.total;
    sum.totalFee += row.totalFee;
    caddyColumns.forEach(column => {
      sum.services[column.key] += Number(row.services[column.key]);
    });
    massageColumns.forEach(column => {
      sum.massage[column.key].body += Number(row.massage[column.key].body);
      sum.massage[column.key].foot += Number(row.massage[column.key].foot);
    });
    return sum;
  }, { services: emptyServices(), massage: emptyMassage(), totalCaddy: 0, totalMassage: 0, total: 0, totalFee: 0 }), [reportRows]);

  const downloadExcel = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(mode === "daily" ? "CM Daily Report" : "CM Monthly Report");
    const headers = [
      "Caddy No",
      "Caddy Name",
      ...caddyColumns.map(column => column.label),
      ...massageColumns.flatMap(column => [`${column.label} Body`, `${column.label} Foot`]),
      "Total Caddy",
      "Total Massage",
      "Total",
      "Total Fee"
    ];
    worksheet.addRow(headers);
    reportRows.forEach(row => {
      worksheet.addRow([
        row.caddyNo,
        row.caddyName,
        ...caddyColumns.map(column => mode === "daily" ? (row.services[column.key] ? "✓" : "") : row.services[column.key]),
        ...massageColumns.flatMap(column => mode === "daily"
          ? [row.massage[column.key].body ? "✓" : "", row.massage[column.key].foot ? "✓" : ""]
          : [String(row.massage[column.key].body), String(row.massage[column.key].foot)]),
        row.totalCaddy,
        row.totalMassage,
        row.total,
        row.totalFee
      ]);
    });
    worksheet.addRow([
      "",
      "Total",
      ...caddyColumns.map(column => totals.services[column.key]),
      ...massageColumns.flatMap(column => [totals.massage[column.key].body, totals.massage[column.key].foot]),
      totals.totalCaddy,
      totals.totalMassage,
      totals.total,
      totals.totalFee
    ]);
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(worksheet.rowCount).font = { bold: true };
    worksheet.columns.forEach(column => {
      let maxLength = 10;
      column.eachCell?.({ includeEmpty: true }, cell => { maxLength = Math.max(maxLength, String(cell.value ?? "").length); });
      column.width = Math.min(maxLength + 2, 30);
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${mode === "daily" ? "CM_Daily_Report" : "CM_Monthly_Report"}_${mode === "daily" ? (dailyDate ? formatLocalDate(dailyDate) : "") : month}.xlsx`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.URL.revokeObjectURL(url);
  };

  const title = mode === "daily" ? "C&M Daily Report" : "C&M Monthly Report";

  return (
    <div className="flex flex-1 w-auto">
      <Loader isLoading={isLoading} />
      <Group className="flex w-full">
        <GroupTitle>{title}</GroupTitle>
        <GroupContent>
          <div className="flex flex-col gap-4">
            <section aria-label="report search" className="flex flex-wrap items-end gap-3">
              {mode === "daily" ? (
                <div className="flex flex-col gap-2">
                  <Label className="text-[10pt]">Date</Label>
                  <DatePicker
                    selected={dailyDate}
                    onChange={(value: Date | null) => setDailyDate(value)}
                    dateFormat="yyyy-MM-dd"
                    customInput={<input className="h-9 w-40 rounded-md border border-input bg-background px-3 text-sm" />}
                    placeholderText="yyyy-mm-dd"
                    isClearable
                    showIcon
                  />
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Label htmlFor="caddy-report-month" className="text-[10pt]">Month</Label>
                  <input
                    id="caddy-report-month"
                    type="month"
                    className="h-9 w-40 rounded-md border border-input bg-background px-3 text-sm"
                    value={month}
                    onChange={event => setMonth(event.target.value)}
                  />
                </div>
              )}
              <ButtonCustom type="button" variant="black" onClick={() => void searchReport()}>Search</ButtonCustom>
              <ButtonCustom type="button" variant="green" onClick={() => void downloadExcel()} disabled={reportRows.length === 0}>Download Excel</ButtonCustom>
            </section>

            <div className="overflow-x-auto">
              <table ref={reportRef} className={`w-full min-w-[1500px] border-collapse text-sm ${Theme.Style.tableBg}`}>
                <thead>
                  <tr className={`border ${Theme.Style.tableHeadBg} ${Theme.Style.tableHeadBorder} ${Theme.Style.tableHeadText}`}>
                    <th rowSpan={2} className="p-2 text-left">Caddy No</th>
                    <th rowSpan={2} className="p-2 text-left">Caddy Name</th>
                    <th colSpan={2} className="p-2 text-center">Korea Caddy</th>
                    {caddyColumns.slice(2).map(column => <th key={column.key} rowSpan={2} className="p-2 text-center">{column.label}</th>)}
                    {massageColumns.map(column => <th key={column.key} colSpan={2} className="p-2 text-center">{column.label}</th>)}
                    <th rowSpan={2} className="p-2 text-right">Total Caddy</th>
                    <th rowSpan={2} className="p-2 text-right">Total Massage</th>
                    <th rowSpan={2} className="p-2 text-right">Total</th>
                    <th rowSpan={2} className="p-2 text-right">Total Fee</th>
                  </tr>
                  <tr className={`border ${Theme.Style.tableHeadBg} ${Theme.Style.tableHeadBorder} ${Theme.Style.tableHeadText}`}>
                    <th className="p-2 text-center">Morning</th>
                    <th className="p-2 text-center">Evening</th>
                    {massageColumns.flatMap(column => [
                      <th key={`${column.key}-body`} className="p-2 text-center">Body</th>,
                      <th key={`${column.key}-foot`} className="p-2 text-center">Foot</th>
                    ])}
                  </tr>
                </thead>
                <tbody>
                  {reportRows.length === 0 ? (
                    <tr className={`border ${Theme.Style.tableCellBorder} ${Theme.Style.tableCellText}`}>
                      <td colSpan={caddyColumns.length + massageColumns.length * 2 + 6} className="p-4 text-center">{isLoading ? "Loading report..." : "No Data"}</td>
                    </tr>
                  ) : reportRows.map(row => (
                    <tr key={row.id} className={`border ${Theme.Style.tableCellBorder} ${Theme.Style.tableCellText}`}>
                      <td className="p-2">{row.caddyNo}</td>
                      <td className="p-2">{row.caddyName}</td>
                      {caddyColumns.map(column => (
                        <td key={column.key} className="p-2 text-center align-middle">
                          {mode === "daily"
                            ? row.services[column.key] ? <Check aria-label="Assigned" className="mx-auto size-4" /> : null
                            : Number(row.services[column.key])}
                        </td>
                      ))}
                      {massageColumns.flatMap(column => ([
                        <td key={`${column.key}-body`} className="p-2 text-center align-middle">
                          {mode === "daily"
                            ? row.massage[column.key].body ? <Check aria-label="Body assigned" className="mx-auto size-4" /> : null
                            : Number(row.massage[column.key].body)}
                        </td>,
                        <td key={`${column.key}-foot`} className="p-2 text-center align-middle">
                          {mode === "daily"
                            ? row.massage[column.key].foot ? <Check aria-label="Foot assigned" className="mx-auto size-4" /> : null
                            : Number(row.massage[column.key].foot)}
                        </td>
                      ]))}
                      <td className="p-2 text-right">{row.totalCaddy}</td>
                      <td className="p-2 text-right">{row.totalMassage}</td>
                      <td className="p-2 text-right">{row.total}</td>
                      <td className="p-2 text-right">{row.totalFee.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
                {reportRows.length > 0 && (
                  <tfoot>
                    <tr className={`border font-semibold ${Theme.Style.tableHeadBg} ${Theme.Style.tableHeadBorder}`}>
                      <td className="p-2"></td>
                      <td className="p-2">Total</td>
                      {caddyColumns.map(column => <td key={column.key} className="p-2 text-right">{totals.services[column.key]}</td>)}
                      {massageColumns.flatMap(column => ([
                        <td key={`${column.key}-body`} className="p-2 text-center">{totals.massage[column.key].body}</td>,
                        <td key={`${column.key}-foot`} className="p-2 text-center">{totals.massage[column.key].foot}</td>
                      ]))}
                      <td className="p-2 text-right">{totals.totalCaddy}</td>
                      <td className="p-2 text-right">{totals.totalMassage}</td>
                      <td className="p-2 text-right">{totals.total}</td>
                      <td className="p-2 text-right">{totals.totalFee.toLocaleString()}</td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>
        </GroupContent>
      </Group>
    </div>
  );
}
