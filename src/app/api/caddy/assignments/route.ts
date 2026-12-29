import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { HttpStatusCode } from "@/core/constants";
import { CustomError } from "@/lib/errors";
import { getCaddyService, hrErrorResponse, requireCaddyAdmin } from "../helpers";

const assignmentInputValidator = z.object({
  caddy_id: z.string().uuid(),
  assignment_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(value => {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }),
  korea_caddy_morning: z.boolean(),
  korea_caddy_morning_price: z.number().int().min(0).max(1000000),
  korea_caddy_evening: z.boolean(),
  korea_caddy_evening_price: z.number().int().min(0).max(1000000),
  thai_caddy: z.boolean(),
  thai_caddy_price: z.number().int().min(0).max(1000000),
  forecaddy: z.boolean(),
  forecaddy_price: z.number().int().min(0).max(1000000),
  m130: z.enum(["BODY", "FOOT"]).nullable().default(null),
  m130_body_price: z.number().int().min(0).max(1000000),
  m130_foot_price: z.number().int().min(0).max(1000000),
  m300: z.enum(["BODY", "FOOT"]).nullable().default(null),
  m300_body_price: z.number().int().min(0).max(1000000),
  m300_foot_price: z.number().int().min(0).max(1000000),
  m600: z.enum(["BODY", "FOOT"]).nullable().default(null),
  m600_body_price: z.number().int().min(0).max(1000000),
  m600_foot_price: z.number().int().min(0).max(1000000),
  m730: z.enum(["BODY", "FOOT"]).nullable().default(null),
  m730_body_price: z.number().int().min(0).max(1000000),
  m730_foot_price: z.number().int().min(0).max(1000000),
  total_caddy: z.number().int().min(0).max(127),
  total_massage: z.number().int().min(0).max(127),
  total: z.number().int().min(0).max(127),
  remark: z.string().max(500)
});

export async function PUT(request: NextRequest) {
  try {
    const sessionUser = await requireCaddyAdmin(request);
    const parsed = assignmentInputValidator.safeParse(await request.json());
    if (!parsed.success)
      throw new CustomError("Invalid caddy assignment information.", HttpStatusCode.BadRequest);

    await getCaddyService().caddySaveAssignment({
      ...parsed.data,
      m130: parsed.data.m130 ?? null,
      m300: parsed.data.m300 ?? null,
      m600: parsed.data.m600 ?? null,
      m730: parsed.data.m730 ?? null
    }, sessionUser);
    return NextResponse.json({ message: "Assignment saved." }, { status: HttpStatusCode.Ok });
  } catch (error) {
    return hrErrorResponse(error);
  }
}
