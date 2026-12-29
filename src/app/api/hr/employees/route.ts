import { NextRequest, NextResponse } from "next/server";
import { employeeInputValidator } from "@/core/validators/zodschema";
import { HttpStatusCode } from "@/core/constants";
import { CustomError } from "@/lib/errors";
import { getEmployeeService, hrErrorResponse, requireHrAdmin } from "../helpers";

export async function GET(request: NextRequest) {
  try {
    await requireHrAdmin(request);
    const pageIndex = Number(request.nextUrl.searchParams.get("pageIndex") ?? 1);
    const pageSize = Number(request.nextUrl.searchParams.get("pageSize") ?? 10);
    const search = request.nextUrl.searchParams.get("search") ?? "";
    if (!Number.isInteger(pageIndex) || pageIndex < 1 || !Number.isInteger(pageSize) || pageSize < 1)
      throw new CustomError("Invalid pagination values.", HttpStatusCode.BadRequest);

    const result = await getEmployeeService().employeeFindMany(pageIndex, pageSize, search);
    return NextResponse.json({ data: result }, { status: HttpStatusCode.Ok });
  } catch (error) {
    return hrErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const sessionUser = await requireHrAdmin(request);
    const parsed = employeeInputValidator.safeParse(await request.json());
    if (!parsed.success)
      throw new CustomError("Invalid employee information.", HttpStatusCode.BadRequest);
    const service = getEmployeeService();
    const result = await service.employeeSave(null, parsed.data, sessionUser);
    const employee = await service.employeeFindById(result.employeeId);
    return NextResponse.json({ data: employee }, { status: HttpStatusCode.Created });
  } catch (error) {
    return hrErrorResponse(error);
  }
}
