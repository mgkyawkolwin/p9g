import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { HttpStatusCode } from "@/core/constants";
import { CustomError } from "@/lib/errors";
import { getCaddyService, hrErrorResponse, requireCaddyAdmin } from "../helpers";

type RouteContext = { params: Promise<{ id: string }> };

const caddyInputValidator = z.object({
  caddy_no: z.string().trim().min(1).max(50),
  caddy_name: z.string().trim().min(1).max(255),
  is_active: z.boolean().default(true)
});

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const sessionUser = await requireCaddyAdmin(request);
    const { id } = await context.params;
    const parsed = caddyInputValidator.safeParse(await request.json());
    if (!parsed.success)
      throw new CustomError("Caddy number and name are required.", HttpStatusCode.BadRequest);

    await getCaddyService().caddyUpdate(id, parsed.data, sessionUser);
    return NextResponse.json({ message: "Caddy updated." }, { status: HttpStatusCode.Ok });
  } catch (error) {
    return hrErrorResponse(error);
  }
}
