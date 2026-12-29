import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { HttpStatusCode } from "@/core/constants";
import { CustomError } from "@/lib/errors";
import { getEmployeeService, hrErrorResponse, requireHrAdmin } from "@/app/api/hr/helpers";

type RouteContext = { params: Promise<{ cardId: string; side: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    await requireHrAdmin(request);
    const { cardId, side } = await context.params;
    if (side !== "front" && side !== "back")
      throw new CustomError("Invalid ID card image side.", HttpStatusCode.BadRequest);
    const image = await getEmployeeService().employeeFindIdCardImage(cardId, side);
    if (!image) throw new CustomError("ID card image was not found.", HttpStatusCode.NotFound);

    const storagePath = path.join(process.cwd(), "uploads", "hr", path.basename(image.storageName));
    const content = await readFile(storagePath);
    const safeFileName = image.fileName.replace(/["\\\r\n]/g, "_");
    return new NextResponse(content, {
      headers: {
        "Content-Type": image.contentType,
        "Content-Disposition": `inline; filename="${safeFileName}"`,
        "Content-Length": String(image.fileSize),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store"
      }
    });
  } catch (error) {
    return hrErrorResponse(error);
  }
}
