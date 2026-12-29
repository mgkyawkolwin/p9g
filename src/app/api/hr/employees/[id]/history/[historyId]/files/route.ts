import { NextRequest, NextResponse } from "next/server";
import { mkdir, rm, writeFile } from "fs/promises";
import mime from "mime";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { HttpStatusCode } from "@/core/constants";
import { CustomError } from "@/lib/errors";
import { getEmployeeService, hrErrorResponse, requireHrAdmin } from "@/app/api/hr/helpers";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_FILES_PER_REQUEST = 20;
const ALLOWED_EXTENSIONS = new Set([".pdf", ".doc", ".docx", ".xls", ".xlsx", ".jpg", ".jpeg", ".png"]);
type RouteContext = { params: Promise<{ id: string; historyId: string }> };

export async function POST(request: NextRequest, context: RouteContext) {
  const storedPaths: string[] = [];
  try {
    const sessionUser = await requireHrAdmin(request);
    const { id, historyId } = await context.params;
    const service = getEmployeeService();
    const employee = await service.employeeFindById(id);
    if (!employee || !employee.histories.some(history => history.id === historyId))
      throw new CustomError("Employee history entry was not found.", HttpStatusCode.NotFound);

    const formData = await request.formData();
    const files = formData.getAll("files");
    if (!files.length || files.some(file => !(file instanceof File)))
      throw new CustomError("Select at least one file.", HttpStatusCode.BadRequest);
    if (files.length > MAX_FILES_PER_REQUEST)
      throw new CustomError("You can upload at most 20 files at a time.", HttpStatusCode.BadRequest);

    const uploadDir = path.join(process.cwd(), "uploads", "hr");
    await mkdir(uploadDir, { recursive: true });
    const fileInputs = [];
    for (const file of files as File[]) {
      if (file.size > MAX_FILE_SIZE)
        throw new CustomError(`${file.name} exceeds the 10MB file size limit.`, HttpStatusCode.BadRequest);
      const extension = path.extname(file.name).toLowerCase();
      if (!ALLOWED_EXTENSIONS.has(extension))
        throw new CustomError(`${file.name} has an unsupported file type.`, HttpStatusCode.BadRequest);

      const storageName = `${uuidv4()}${extension}`;
      const storagePath = path.join(uploadDir, storageName);
      await writeFile(storagePath, Buffer.from(await file.arrayBuffer()), { flag: "wx" });
      storedPaths.push(storagePath);
      fileInputs.push({
        id: uuidv4(),
        fileName: file.name.slice(0, 255),
        storageName,
        contentType: mime.getType(extension) || "application/octet-stream",
        fileSize: file.size
      });
    }

    await service.employeeAddFiles(historyId, fileInputs, sessionUser);
    return NextResponse.json({ message: "Files uploaded." }, { status: HttpStatusCode.Created });
  } catch (error) {
    await Promise.all(storedPaths.map(filePath => rm(filePath, { force: true })));
    return hrErrorResponse(error);
  }
}
