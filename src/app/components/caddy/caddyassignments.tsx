"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { toast } from "sonner";

interface CaddyRow {
  caddy_id: string;
  caddy_no: string;
  caddy_name: string;
  assignment_date: string;
  korea_caddy_morning: boolean;
  korea_caddy_morning_price: number;
  korea_caddy_evening: boolean;
  korea_caddy_evening_price: number;
  thai_caddy: boolean;
  thai_caddy_price: number;
  forecaddy: boolean;
  forecaddy_price: number;
  m130: "BODY" | "FOOT" | null;
  m130_body_price: number;
  m130_foot_price: number;
  m300: "BODY" | "FOOT" | null;
  m300_body_price: number;
  m300_foot_price: number;
  m600: "BODY" | "FOOT" | null;
  m600_body_price: number;
  m600_foot_price: number;
  m730: "BODY" | "FOOT" | null;
  m730_body_price: number;
  m730_foot_price: number;
  total_caddy: number;
  total_massage: number;
  total: number;
  remark: string;
}

type CaddyBooleanField =
  | "korea_caddy_morning"
  | "korea_caddy_evening"
  | "thai_caddy"
  | "forecaddy";

type MassageField = "m130" | "m300" | "m600" | "m730";
type PriceField =
  | "korea_caddy_morning_price"
  | "korea_caddy_evening_price"
  | "thai_caddy_price"
  | "forecaddy_price"
  | "m130_body_price"
  | "m130_foot_price"
  | "m300_body_price"
  | "m300_foot_price"
  | "m600_body_price"
  | "m600_foot_price"
  | "m730_body_price"
  | "m730_foot_price";

const caddyColumns: Array<{ key: CaddyBooleanField; priceKey: PriceField; label: string }> = [
  { key: "korea_caddy_morning", priceKey: "korea_caddy_morning_price", label: "Korea Caddy Morning" },
  { key: "korea_caddy_evening", priceKey: "korea_caddy_evening_price", label: "Korea Caddy Evening" },
  { key: "thai_caddy", priceKey: "thai_caddy_price", label: "Thai Caddy" },
  { key: "forecaddy", priceKey: "forecaddy_price", label: "Fore Caddy" }
];

const massageColumns: Array<{ key: MassageField; bodyPriceKey: PriceField; footPriceKey: PriceField; label: string }> = [
  { key: "m130", bodyPriceKey: "m130_body_price", footPriceKey: "m130_foot_price", label: "1:30 PM" },
  { key: "m300", bodyPriceKey: "m300_body_price", footPriceKey: "m300_foot_price", label: "3:00 PM" },
  { key: "m600", bodyPriceKey: "m600_body_price", footPriceKey: "m600_foot_price", label: "6:00 PM" },
  { key: "m730", bodyPriceKey: "m730_body_price", footPriceKey: "m730_foot_price", label: "7:30 PM" }
];

function localDateValue() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function getAssignmentTotals(row: CaddyRow) {
  const total_caddy = caddyColumns.filter(column => row[column.key]).length;
  const total_massage = massageColumns.filter(column => row[column.key] !== null).length;
  return { total_caddy, total_massage, total: total_caddy + total_massage };
}

export default function CaddyAssignments() {
  const params = useParams();
  const location = params.location as string;
  const headers = React.useMemo(() => ({ "X-Resort-Location": location }), [location]);
  const [date, setDate] = React.useState(localDateValue);
  const [rows, setRows] = React.useState<CaddyRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [savingCaddyIds, setSavingCaddyIds] = React.useState<string[]>([]);

  const loadCaddies = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/caddy?date=${encodeURIComponent(date)}`, { headers });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Caddies could not be loaded.");
      setRows(result.data);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Caddies could not be loaded.");
    } finally {
      setIsLoading(false);
    }
  }, [date, headers]);

  React.useEffect(() => {
    void loadCaddies();
  }, [loadCaddies]);

  const saveAssignment = async (row: CaddyRow) => {
    const totals = getAssignmentTotals(row);
    setSavingCaddyIds(current => current.includes(row.caddy_id) ? current : [...current, row.caddy_id]);
    try {
      const response = await fetch("/api/caddy/assignments", {
        method: "PUT",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({
          caddy_id: row.caddy_id,
          assignment_date: date,
          korea_caddy_morning: row.korea_caddy_morning,
          korea_caddy_morning_price: row.korea_caddy_morning_price,
          korea_caddy_evening: row.korea_caddy_evening,
          korea_caddy_evening_price: row.korea_caddy_evening_price,
          thai_caddy: row.thai_caddy,
          thai_caddy_price: row.thai_caddy_price,
          forecaddy: row.forecaddy,
          forecaddy_price: row.forecaddy_price,
          m130: row.m130,
          m130_body_price: row.m130_body_price,
          m130_foot_price: row.m130_foot_price,
          m300: row.m300,
          m300_body_price: row.m300_body_price,
          m300_foot_price: row.m300_foot_price,
          m600: row.m600,
          m600_body_price: row.m600_body_price,
          m600_foot_price: row.m600_foot_price,
          m730: row.m730,
          m730_body_price: row.m730_body_price,
          m730_foot_price: row.m730_foot_price,
          ...totals,
          remark: row.remark
        })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Assignment could not be saved.");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Assignment could not be saved.");
      void loadCaddies();
    } finally {
      setSavingCaddyIds(current => current.filter(id => id !== row.caddy_id));
    }
  };

  const updateRow = (caddyId: string, updates: Partial<CaddyRow>) => {
    setRows(current => current.map(row => row.caddy_id === caddyId ? { ...row, ...updates } : row));
  };

  const changeCheckbox = (row: CaddyRow, field: CaddyBooleanField, checked: boolean) => {
    const updated = { ...row, [field]: checked };
    Object.assign(updated, getAssignmentTotals(updated));
    updateRow(row.caddy_id, updated);
    void saveAssignment(updated);
  };

  const changeMassage = (row: CaddyRow, field: MassageField, value: "BODY" | "FOOT" | null) => {
    const updated = { ...row, [field]: value };
    Object.assign(updated, getAssignmentTotals(updated));
    updateRow(row.caddy_id, updated);
    void saveAssignment(updated);
  };

  const changePrice = (caddyId: string, field: PriceField, value: string) => {
    updateRow(caddyId, { [field]: Math.min(1000000, Math.max(0, Number(value) || 0)) });
  };

  const blurSave = (caddyId: string) => {
    const row = rows.find(item => item.caddy_id === caddyId);
    if (row) void saveAssignment(row);
  };

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <label htmlFor="caddy-assignment-date" className="flex flex-col gap-1 text-sm font-medium">
            Assignment date
            <input
              id="caddy-assignment-date"
              type="date"
              lang="en-CA"
              className="h-9 rounded-md border border-input bg-background px-3 text-sm font-normal"
              aria-label="Assignment date (yyyy-mm-dd)"
              value={date}
              onChange={event => setDate(event.target.value)}
            />
          </label>
        </div>
      </div>

      <div className="w-full overflow-x-auto rounded-md border">
        <table className="w-full min-w-[1450px] border-collapse text-sm">
          <thead className="bg-muted">
            <tr className="text-left">
              <th className="sticky left-0 z-20 w-24 min-w-24 border bg-muted p-2">Caddy No</th>
              <th className="sticky left-24 z-10 w-48 min-w-48 border bg-muted p-2">Caddy Name</th>
              {[...caddyColumns, ...massageColumns].map(column => <th key={column.key} className="border p-2 text-center">{column.label}</th>)}
              <th className="border p-2">Total Caddy</th>
              <th className="border p-2">Total Massage</th>
              <th className="border p-2">Total</th>
              <th className="border p-2">Remark</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td className="border p-4 text-center" colSpan={14}>Loading caddy assignments...</td></tr>
            ) : rows.length === 0 ? (
              <tr><td className="border p-4 text-center text-muted-foreground" colSpan={14}>No caddies found for this location.</td></tr>
            ) : rows.map(row => {
              const isSaving = savingCaddyIds.includes(row.caddy_id);
              const totals = getAssignmentTotals(row);
              return (
                <tr key={row.caddy_id}>
                  <th scope="row" className="sticky left-0 z-10 w-24 min-w-24 align-top border bg-background p-2 text-left font-medium">
                    {row.caddy_no}
                  </th>
                  <td className="sticky left-24 z-10 w-48 min-w-48 align-top border bg-background p-2">{row.caddy_name}</td>
                  {caddyColumns.map(column => (
                    <td key={column.key} className="align-top border p-2 text-center">
                      <div className="flex min-w-28 flex-col items-center gap-2">
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-primary"
                          aria-label={`${column.label}: ${row.caddy_no} ${row.caddy_name}`}
                          checked={row[column.key]}
                          disabled={isSaving}
                          onChange={event => changeCheckbox(row, column.key, event.target.checked)}
                        />
                        <input
                            type="number"
                            min={0}
                            max={1000000}
                            step={1}
                            className="h-7 w-16 rounded border border-input bg-background px-1 text-sm text-foreground"
                            aria-label={`${column.label} price: ${row.caddy_no}`}
                            value={row[column.priceKey]}
                            disabled={isSaving || !row[column.key]}
                            onChange={event => changePrice(row.caddy_id, column.priceKey, event.target.value)}
                            onBlur={() => blurSave(row.caddy_id)}
                        />
                      </div>
                    </td>
                  ))}
                  {massageColumns.map(column => (
                    <td key={column.key} className="align-top border p-2 text-center">
                      <div className="flex min-w-36 flex-col items-center gap-2">
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-primary"
                          aria-label={`${column.label}: ${row.caddy_no} ${row.caddy_name}`}
                          checked={row[column.key] !== null}
                          disabled={isSaving}
                          onChange={event => changeMassage(row, column.key, event.target.checked ? row[column.key] ?? "BODY" : null)}
                        />
                        {([
                          ["BODY", "Body", column.bodyPriceKey],
                          ["FOOT", "Foot", column.footPriceKey]
                        ] as const).map(([type, label, priceKey]) => {
                          const radioId = `${row.caddy_id}-${column.key}-${type}`;
                          return (
                            <div key={priceKey} className="flex items-center justify-center gap-2 text-sm">
                              <input
                                id={radioId}
                                type="radio"
                                name={`${row.caddy_id}-${column.key}`}
                                className="h-4 w-4 accent-primary"
                                checked={row[column.key] === type}
                                disabled={isSaving || row[column.key] === null}
                                onChange={() => changeMassage(row, column.key, type)}
                              />
                              <label htmlFor={radioId}>{label}</label>
                              <input
                                type="number"
                                min={0}
                                max={1000000}
                                step={1}
                                className="h-7 w-16 rounded border border-input bg-background px-1 text-sm text-foreground"
                                aria-label={`${column.label} ${label.toLowerCase()} price: ${row.caddy_no}`}
                                value={row[priceKey]}
                                disabled={isSaving || row[column.key] !== type}
                                onChange={event => changePrice(row.caddy_id, priceKey, event.target.value)}
                                onBlur={() => blurSave(row.caddy_id)}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </td>
                  ))}
                  {([
                    ["total_caddy", "Total Caddy", totals.total_caddy, totals.total_caddy > 0 ? "text-green-600" : "text-red-600"],
                    ["total_massage", "Total Massage", totals.total_massage, totals.total_massage > 1 ? "text-green-600" : "text-red-600"],
                    ["total", "Total", totals.total, "text-foreground"]
                  ] as const).map(([field, label, value, color]) => (
                    <td key={field} className={`align-top border p-2 text-center font-medium ${color}`}>
                      <span aria-label={`${label}: ${value}`}>{value}</span>
                    </td>
                  ))}
                  <td className="align-top border p-2">
                    <textarea
                      rows={2}
                      maxLength={500}
                      className="min-h-16 w-56 resize-y rounded border border-input bg-background px-2 py-1 text-sm"
                      aria-label={`Remark: ${row.caddy_no}`}
                      value={row.remark}
                      disabled={isSaving}
                      onChange={event => updateRow(row.caddy_id, { remark: event.target.value })}
                      onBlur={() => blurSave(row.caddy_id)}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

    </div>
  );
}
