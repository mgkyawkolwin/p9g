"use client";

import * as React from "react";
import { toast } from "sonner";
import { ButtonCustom } from "@/lib/components/web/react/uicustom/buttoncustom";
import { useParams } from "next/navigation";
import EmployeeDialog, { EmployeeRecord } from "./employeedialog";

interface EmployeeListItem {
  id: string;
  employeeCode: string;
  userId: string | null;
  userName: string | null;
  name: string;
  department: string | null;
  position: string | null;
  joinedDate: string | null;
  isActive: boolean;
}

interface SystemUser {
  id: string;
  userName: string;
  name: string;
  email: string | null;
}

const pageSize = 10;

export default function EmployeeList() {
  const params = useParams();
  const location = params.location as string;
  const [employees, setEmployees] = React.useState<EmployeeListItem[]>([]);
  const [users, setUsers] = React.useState<SystemUser[]>([]);
  const [page, setPage] = React.useState(1);
  const [pages, setPages] = React.useState(1);
  const [search, setSearch] = React.useState("");
  const [searchInput, setSearchInput] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(true);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const [isLoadingEmployee, setIsLoadingEmployee] = React.useState(false);
  const [selectedEmployee, setSelectedEmployee] = React.useState<EmployeeRecord | null>(null);

  const headers = React.useMemo(() => ({ "X-Resort-Location": location }), [location]);

  const loadEmployees = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/hr/employees?pageIndex=${page}&pageSize=${pageSize}&search=${encodeURIComponent(search)}`,
        { headers }
      );
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Employee list could not be loaded.");
      setEmployees(result.data.employees);
      setPages(Math.max(1, Math.ceil(result.data.records / pageSize)));
    } catch (error) {
      toast(error instanceof Error ? error.message : "Employee list could not be loaded.");
    } finally {
      setIsLoading(false);
    }
  }, [headers, page, search]);

  React.useEffect(() => {
    void loadEmployees();
  }, [loadEmployees]);

  React.useEffect(() => {
    let active = true;
    fetch("/api/hr/users", { headers })
      .then(async response => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "System users could not be loaded.");
        if (active) setUsers(result.data);
      })
      .catch(error => toast(error instanceof Error ? error.message : "System users could not be loaded."));
    return () => { active = false; };
  }, [headers]);

  const createEmployee = () => {
    setSelectedEmployee(null);
    setIsDialogOpen(true);
  };

  const editEmployee = async (id: string) => {
    setIsLoadingEmployee(true);
    try {
      const response = await fetch(`/api/hr/employees/${id}`, { headers });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Employee details could not be loaded.");
      setSelectedEmployee(result.data);
      setIsDialogOpen(true);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Employee details could not be loaded.");
    } finally {
      setIsLoadingEmployee(false);
    }
  };

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  return (
    <div className="flex flex-col gap-4">
      <form className="flex flex-wrap items-end gap-3" onSubmit={submitSearch}>
        <div className="flex flex-col gap-1">
          <label htmlFor="employee-search" className="text-sm font-medium">Name or Employee Code</label>
          <input id="employee-search" className="h-9 w-64 rounded-md border border-input bg-background px-3 text-sm"
            value={searchInput} onChange={event => setSearchInput(event.target.value)} />
        </div>
        <ButtonCustom type="submit" variant="black">Search</ButtonCustom>
        <ButtonCustom type="button" variant="green" onClick={createEmployee}>New Employee</ButtonCustom>
      </form>

      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-muted">
            <tr className="text-left">
              <th className="border p-2">Employee Code</th>
              <th className="border p-2">Name</th>
              <th className="border p-2">Department</th>
              <th className="border p-2">Position</th>
              <th className="border p-2">System User</th>
              <th className="border p-2">Joined Date</th>
              <th className="border p-2">Status</th>
              <th className="border p-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td className="border p-4 text-center" colSpan={8}>Loading employees...</td></tr>
            ) : employees.length === 0 ? (
              <tr><td className="border p-4 text-center" colSpan={8}>No employees found.</td></tr>
            ) : employees.map(employee => (
              <tr key={employee.id}>
                <td className="border p-2">{employee.employeeCode}</td>
                <td className="border p-2">{employee.name}</td>
                <td className="border p-2">{employee.department || "-"}</td>
                <td className="border p-2">{employee.position || "-"}</td>
                <td className="border p-2">{employee.userName || "Not linked"}</td>
                <td className="border p-2">{employee.joinedDate || "-"}</td>
                <td className="border p-2">{employee.isActive ? "Active" : "Inactive"}</td>
                <td className="border p-2">
                  <ButtonCustom type="button" variant="black" size="sm" onClick={() => void editEmployee(employee.id)} disabled={isLoadingEmployee}>
                    Edit
                  </ButtonCustom>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Page {page} of {pages}</span>
        <div className="flex gap-2">
          <ButtonCustom type="button" variant="black" size="sm" disabled={page <= 1 || isLoading} onClick={() => setPage(current => current - 1)}>Previous</ButtonCustom>
          <ButtonCustom type="button" variant="black" size="sm" disabled={page >= pages || isLoading} onClick={() => setPage(current => current + 1)}>Next</ButtonCustom>
        </div>
      </div>

      <EmployeeDialog
        open={isDialogOpen}
        employee={selectedEmployee}
        users={users}
        location={location}
        onOpenChange={setIsDialogOpen}
        onSaved={() => { void loadEmployees(); }}
      />
    </div>
  );
}
