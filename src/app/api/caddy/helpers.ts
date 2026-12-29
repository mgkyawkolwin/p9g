import { NextRequest } from "next/server";
import { auth } from "@/app/auth";
import { HttpStatusCode } from "@/core/constants";
import { container } from "@/core/di/dicontainer";
import ICaddyService from "@/core/services/contracts/ICaddyService";
import { TYPES } from "@/core/types";
import { CustomError } from "@/lib/errors";
import { hrErrorResponse } from "@/app/api/hr/helpers";

export async function requireCaddyAdmin(request: NextRequest) {
  const session = await auth();
  if (!session?.user)
    throw new CustomError("Invalid session", HttpStatusCode.Unauthorized);
  if (session.user.role !== "ADMIN")
    throw new CustomError("You do not have permission to access C&M.", HttpStatusCode.Forbidden);
  const location = request.headers.get("X-Resort-Location");
  if (!location)
    throw new CustomError("Location header is required", HttpStatusCode.BadRequest);
  session.user.location = location;
  return session.user;
}

export function getCaddyService() {
  return container.get<ICaddyService>(TYPES.ICaddyService);
}

export { hrErrorResponse };
