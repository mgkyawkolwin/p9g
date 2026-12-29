import { NextRequest, NextResponse } from "next/server";
import { getEmployeeService, hrErrorResponse, requireHrAdmin } from "../helpers";

export async function GET(request: NextRequest) {
  try {
    await requireHrAdmin(request);
    const users = await getEmployeeService().employeeGetUsers();
    return NextResponse.json({ data: users }, { status: 200 });
  } catch (error) {
    return hrErrorResponse(error);
  }
}
