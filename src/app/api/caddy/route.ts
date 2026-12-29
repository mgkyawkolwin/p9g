import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { HttpStatusCode } from "@/core/constants";
import { CustomError } from "@/lib/errors";
import { getCaddyService, hrErrorResponse, requireCaddyAdmin } from "./helpers";

const dateValidator = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
});

const caddyInputValidator = z.object({
  caddy_no: z.string().trim().min(1).max(50),
  caddy_name: z.string().trim().min(1).max(255),
  is_active: z.boolean().default(true)
});

export async function GET(request: NextRequest) {
  try {
    const sessionUser = await requireCaddyAdmin(request);
    const date = request.nextUrl.searchParams.get("date");
    if (date === null) {
      const data = await getCaddyService().caddyFindAll(sessionUser.location ?? "");
      return NextResponse.json({ data }, { status: HttpStatusCode.Ok });
    }

    const parsedDate = dateValidator.safeParse(date);
    if (!parsedDate.success)
      throw new CustomError("A valid assignment date is required.", HttpStatusCode.BadRequest);

    const data = await getCaddyService().caddyFindForDate(sessionUser.location ?? "", parsedDate.data);
    return NextResponse.json({ data }, { status: HttpStatusCode.Ok });
  } catch (error) {
    return hrErrorResponse(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const sessionUser = await requireCaddyAdmin(request);
    const parsed = caddyInputValidator.safeParse(await request.json());
    if (!parsed.success)
      throw new CustomError("Caddy number and name are required.", HttpStatusCode.BadRequest);

    const data = await getCaddyService().caddyCreate(parsed.data, sessionUser);
    return NextResponse.json({ data }, { status: HttpStatusCode.Created });
  } catch (error) {
    return hrErrorResponse(error);
  }
}
