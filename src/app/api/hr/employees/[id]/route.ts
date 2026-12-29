import { NextRequest, NextResponse } from "next/server";
import { employeeInputValidator } from "@/core/validators/zodschema";
import { HttpStatusCode } from "@/core/constants";
import { CustomError } from "@/lib/errors";
import { getEmployeeService, hrErrorResponse, requireHrAdmin } from "../../helpers";
import { rm } from "fs/promises";
import path from "path";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    await requireHrAdmin(request);
    const { id } = await context.params;
    const employee = await getEmployeeService().employeeFindById(id);
    if (!employee) throw new CustomError("Employee was not found.", HttpStatusCode.NotFound);
    return NextResponse.json({ data: employee }, { status: HttpStatusCode.Ok });
  } catch (error) {
    return hrErrorResponse(error);
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const sessionUser = await requireHrAdmin(request);
    const { id } = await context.params;
    const parsed = employeeInputValidator.safeParse(await request.json());
    if (!parsed.success)
      throw new CustomError("Invalid employee information.", HttpStatusCode.BadRequest);
    const service = getEmployeeService();
    const result = await service.employeeSave(id, parsed.data, sessionUser);
    await Promise.all(result.deletedStorageNames.map(storageName =>
      rm(path.join(process.cwd(), "uploads", "hr", storageName), { force: true })
    ));
    const employee = await service.employeeFindById(id);
    return NextResponse.json({ data: employee }, { status: HttpStatusCode.Ok });
  } catch (error) {
    return hrErrorResponse(error);
  }
}
