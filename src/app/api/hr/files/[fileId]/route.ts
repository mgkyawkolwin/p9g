import { NextRequest, NextResponse } from "next/server";
import { readFile, rm } from "fs/promises";
import path from "path";
import { HttpStatusCode } from "@/core/constants";
import { CustomError } from "@/lib/errors";
import { getEmployeeService, hrErrorResponse, requireHrAdmin } from "@/app/api/hr/helpers";

type RouteContext = { params: Promise<{ fileId: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    await requireHrAdmin(request);
    const { fileId } = await context.params;
    const file = await getEmployeeService().employeeFindFile(fileId);
    if (!file) throw new CustomError("File was not found.", HttpStatusCode.NotFound);

    const storagePath = path.join(process.cwd(), "uploads", "hr", path.basename(file.storageName));
    const content = await readFile(storagePath);
    const safeFileName = file.fileName.replace(/["\\\r\n]/g, "_");
    return new NextResponse(content, {
      headers: {
        "Content-Type": file.contentType,
        "Content-Disposition": `inline; filename="${safeFileName}"`,
        "Content-Length": String(file.fileSize),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store"
      }
    });
  } catch (error) {
    return hrErrorResponse(error);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await requireHrAdmin(request);
    const { fileId } = await context.params;
    const storageName = await getEmployeeService().employeeDeleteFile(fileId);
    if (!storageName) throw new CustomError("File was not found.", HttpStatusCode.NotFound);
    await rm(path.join(process.cwd(), "uploads", "hr", path.basename(storageName)), { force: true });
    return NextResponse.json({ message: "File deleted." }, { status: HttpStatusCode.Ok });
  } catch (error) {
    return hrErrorResponse(error);
  }
}
