import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { HttpStatusCode } from "@/core/constants";
import { CustomError } from "@/lib/errors";
import { getCaddyService, hrErrorResponse, requireCaddyAdmin } from "@/app/api/caddy/helpers";

const monthValidator = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);

export async function GET(request: NextRequest) {
  try {
    const sessionUser = await requireCaddyAdmin(request);
    const parsedMonth = monthValidator.safeParse(request.nextUrl.searchParams.get("month"));
    if (!parsedMonth.success)
      throw new CustomError("A valid report month is required.", HttpStatusCode.BadRequest);

    const [year, month] = parsedMonth.data.split("-").map(Number);
    const fromDate = `${parsedMonth.data}-01`;
    const untilDate = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10);
    const data = await getCaddyService().caddyFindForDateRange(
      sessionUser.location ?? "",
      fromDate,
      untilDate
    );
    return NextResponse.json({ data }, { status: HttpStatusCode.Ok });
  } catch (error) {
    return hrErrorResponse(error);
  }
}
