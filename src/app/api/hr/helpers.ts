import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/auth";
import { HttpStatusCode } from "@/core/constants";
import { container } from "@/core/di/dicontainer";
import IEmployeeService from "@/core/services/contracts/IEmployeeService";
import { TYPES } from "@/core/types";
import { CustomError } from "@/lib/errors";
import ILogService from "@/core/services/contracts/ILogService";
import c from "@/lib/loggers/console/ConsoleLogger";

export async function requireHrAdmin(request: NextRequest) {
  const session = await auth();
  if (!session?.user)
    throw new CustomError("Invalid session", HttpStatusCode.Unauthorized);
  if (session.user.role !== "ADMIN")
    throw new CustomError("You do not have permission to access Human Resource.", HttpStatusCode.Forbidden);
  const location = request.headers.get("X-Resort-Location");
  if (!location)
    throw new CustomError("Location header is required", HttpStatusCode.BadRequest);
  session.user.location = location;
  return session.user;
}

export function getEmployeeService() {
  return container.get<IEmployeeService>(TYPES.IEmployeeService);
}

export async function hrErrorResponse(error: unknown) {
  c.e(error instanceof Error ? error.message : String(error));
  const logService = container.get<ILogService>(TYPES.ILogService);
  await logService.logError(error);
  if (error instanceof CustomError)
    return NextResponse.json({ message: error.message }, { status: error.statusCode });
  return NextResponse.json({ message: "Unexpected Human Resource error." }, { status: HttpStatusCode.ServerError });
}
