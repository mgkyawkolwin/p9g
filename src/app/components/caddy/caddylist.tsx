"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { Copy, Pencil } from "lucide-react";
import { toast } from "sonner";
import { ColumnDef } from "@tanstack/react-table";
import { FormState } from "@/core/types";
import { ButtonCustom } from "@/lib/components/web/react/uicustom/buttoncustom";
import DataTable from "@/lib/components/web/react/uicustom/datatable";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/lib/components/web/react/ui/dialog";

interface CaddyListRow {
  id: string;
  caddy_no: string;
  caddy_name: string;
  is_active: boolean;
  createdAtUTC: string;
  createdBy: string;
  createdByName: string | null;
  updatedAtUTC: string;
  updatedBy: string;
  updatedByName: string | null;
}

function formatAuditDate(value: string) {
  return new Date(value).toISOString().replace("T", " ").replace(/\.\d{3}Z$/, " UTC");
}

export default function CaddyList() {
  const params = useParams();
  const location = params.location as string;
  const headers = React.useMemo(() => ({ "X-Resort-Location": location }), [location]);
  const [caddies, setCaddies] = React.useState<CaddyListRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [editingCaddy, setEditingCaddy] = React.useState<CaddyListRow | null>(null);
  const [caddyNo, setCaddyNo] = React.useState("");
  const [caddyName, setCaddyName] = React.useState("");
  const [isActive, setIsActive] = React.useState(true);

  const loadCaddies = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/caddy", { headers });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Caddies could not be loaded.");
      setCaddies(result.data);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Caddies could not be loaded.");
    } finally {
      setIsLoading(false);
    }
  }, [headers]);

  React.useEffect(() => {
    void loadCaddies();
  }, [loadCaddies]);

  const openCreateDialog = () => {
    setEditingCaddy(null);
    setCaddyNo("");
    setCaddyName("");
    setIsActive(true);
    setIsDialogOpen(true);
  };

  const openEditDialog = (caddy: CaddyListRow) => {
    setEditingCaddy(caddy);
    setCaddyNo(caddy.caddy_no);
    setCaddyName(caddy.caddy_name);
    setIsActive(caddy.is_active);
    setIsDialogOpen(true);
  };

  const saveCaddy = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      const response = await fetch(editingCaddy ? `/api/caddy/${editingCaddy.id}` : "/api/caddy", {
        method: editingCaddy ? "PUT" : "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ caddy_no: caddyNo, caddy_name: caddyName, is_active: isActive })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Caddy could not be saved.");
      toast(editingCaddy ? "Caddy updated." : "Caddy created.");
      setIsDialogOpen(false);
      await loadCaddies();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Caddy could not be saved.");
    } finally {
      setIsSaving(false);
    }
  };

  const copyCaddyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      toast("Caddy ID copied.");
    } catch {
      toast("Caddy ID could not be copied.");
    }
  };

  const columns: ColumnDef<CaddyListRow>[] = [
    {
      accessorKey: "id",
      header: "ID",
      cell: ({ row }) => (
        <div className="flex items-center gap-1 whitespace-nowrap">
          <span className="font-mono text-xs">{row.original.id.slice(0, 8)}</span>
          <button
            type="button"
            className="inline-flex h-7 w-7 items-center justify-center rounded hover:bg-muted"
            aria-label={`Copy full ID for caddy ${row.original.caddy_no}`}
            title="Copy full ID"
            onClick={() => void copyCaddyId(row.original.id)}
          >
            <Copy aria-hidden="true" className="size-4" />
          </button>
        </div>
      )
    },
    { accessorKey: "caddy_no", header: "Caddy No" },
    { accessorKey: "caddy_name", header: "Caddy Name" },
    {
      accessorKey: "createdAtUTC",
      header: "Created At",
      cell: ({ row }) => <time dateTime={row.original.createdAtUTC}>{formatAuditDate(row.original.createdAtUTC)}</time>
    },
    {
      accessorKey: "createdByName",
      header: "Created By",
      cell: ({ row }) => row.original.createdByName || row.original.createdBy
    },
    {
      accessorKey: "updatedAtUTC",
      header: "Updated At",
      cell: ({ row }) => <time dateTime={row.original.updatedAtUTC}>{formatAuditDate(row.original.updatedAtUTC)}</time>
    },
    {
      accessorKey: "updatedByName",
      header: "Updated By",
      cell: ({ row }) => row.original.updatedByName || row.original.updatedBy
    },
    {
      accessorKey: "is_active",
      header: "Is Active",
      cell: ({ row }) => row.original.is_active ? "Yes" : "No"
    },
    {
      id: "action",
      header: "Action",
      cell: ({ row }) => (
        <ButtonCustom type="button" variant="black" size="sm" onClick={() => openEditDialog(row.original)}>
          <Pencil aria-hidden="true" className="mr-1 size-4" />
          Edit
        </ButtonCustom>
      )
    }
  ];

  const tableFormState: FormState = {
    error: false,
    message: "",
    data: caddies,
    pager: { records: caddies.length, pages: Math.max(1, Math.ceil(caddies.length / 10)) }
  };

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex justify-end">
        <ButtonCustom type="button" variant="green" onClick={openCreateDialog}>New Caddy</ButtonCustom>
      </div>

      <DataTable columns={columns} formState={tableFormState} clientSide isLoading={isLoading} />

      <Dialog open={isDialogOpen} onOpenChange={value => !isSaving && setIsDialogOpen(value)}>
        <DialogContent className="w-[500px] max-w-[calc(100vw-2rem)] sm:max-w-none">
          <form onSubmit={saveCaddy} className="flex flex-col gap-4">
            <DialogHeader>
              <DialogTitle>{editingCaddy ? "Edit Caddy" : "New Caddy"}</DialogTitle>
              <DialogDescription>{editingCaddy ? "Update this caddy's details." : "Add a caddy to this location."}</DialogDescription>
            </DialogHeader>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Caddy No
              <input
                className="h-9 rounded-md border border-input bg-background px-3 font-normal"
                value={caddyNo}
                maxLength={50}
                required
                onChange={event => setCaddyNo(event.target.value)}
                disabled={isSaving}
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Caddy Name
              <input
                className="h-9 rounded-md border border-input bg-background px-3 font-normal"
                value={caddyName}
                maxLength={255}
                required
                onChange={event => setCaddyName(event.target.value)}
                disabled={isSaving}
              />
            </label>
            <label className="flex items-center gap-2 text-sm font-medium">
              <input
                type="checkbox"
                className="h-4 w-4 accent-primary"
                checked={isActive}
                onChange={event => setIsActive(event.target.checked)}
                disabled={isSaving}
              />
              Is Active
            </label>
            <DialogFooter>
              <ButtonCustom type="button" variant="black" onClick={() => setIsDialogOpen(false)} disabled={isSaving}>Cancel</ButtonCustom>
              <ButtonCustom type="submit" variant="green" disabled={isSaving}>
                {isSaving ? "Saving..." : editingCaddy ? "Save Changes" : "Create Caddy"}
              </ButtonCustom>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
