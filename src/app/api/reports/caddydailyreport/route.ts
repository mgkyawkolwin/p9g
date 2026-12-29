import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { HttpStatusCode } from "@/core/constants";
import { CustomError } from "@/lib/errors";
import { getCaddyService, hrErrorResponse, requireCaddyAdmin } from "@/app/api/caddy/helpers";

const dateValidator = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
});

export async function GET(request: NextRequest) {
  try {
    const sessionUser = await requireCaddyAdmin(request);
    const parsedDate = dateValidator.safeParse(request.nextUrl.searchParams.get("date"));
    if (!parsedDate.success)
      throw new CustomError("A valid report date is required.", HttpStatusCode.BadRequest);

    const data = await getCaddyService().caddyFindForDate(sessionUser.location ?? "", parsedDate.data);
    return NextResponse.json({ data }, { status: HttpStatusCode.Ok });
  } catch (error) {
    return hrErrorResponse(error);
  }
}
