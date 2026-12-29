import { NextRequest, NextResponse } from "next/server";
import { mkdir, rm, writeFile } from "fs/promises";
import mime from "mime";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { HttpStatusCode } from "@/core/constants";
import { CustomError } from "@/lib/errors";
import { getEmployeeService, hrErrorResponse, requireHrAdmin } from "@/app/api/hr/helpers";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png"]);
type RouteContext = { params: Promise<{ id: string; cardId: string }> };

export async function POST(request: NextRequest, context: RouteContext) {
  const storedPaths: string[] = [];
  let imagesPersisted = false;
  try {
    const sessionUser = await requireHrAdmin(request);
    const { id, cardId } = await context.params;
    const service = getEmployeeService();
    const employee = await service.employeeFindById(id);
    if (!employee || !employee.idCards.some(card => card.id === cardId))
      throw new CustomError("Employee ID card was not found.", HttpStatusCode.NotFound);

    const formData = await request.formData();
    const requestedImages: Array<{ side: "front" | "back"; value: FormDataEntryValue | null; remove: boolean }> = [
      { side: "front", value: formData.get("frontImage"), remove: formData.get("removeFrontImage") === "true" },
      { side: "back", value: formData.get("backImage"), remove: formData.get("removeBackImage") === "true" }
    ];
    const activeImages = requestedImages.filter(item => item.value instanceof File || item.remove);
    if (!activeImages.length)
      throw new CustomError("Select an image or choose an existing image to remove.", HttpStatusCode.BadRequest);

    const uploadDir = path.join(process.cwd(), "uploads", "hr");
    await mkdir(uploadDir, { recursive: true });
    const imageInputs: Partial<Record<"front" | "back", {
      fileName: string;
      storageName: string;
      contentType: string;
      fileSize: number;
    }>> = {};
    for (const { side, value } of activeImages) {
      if (!(value instanceof File)) continue;
      if (value.size > MAX_FILE_SIZE)
        throw new CustomError(`${value.name} exceeds the 10MB file size limit.`, HttpStatusCode.BadRequest);
      const extension = path.extname(value.name).toLowerCase();
      if (!ALLOWED_EXTENSIONS.has(extension))
        throw new CustomError(`${value.name} must be a JPG or PNG image.`, HttpStatusCode.BadRequest);

      const storageName = `${uuidv4()}${extension}`;
      const storagePath = path.join(uploadDir, storageName);
      await writeFile(storagePath, Buffer.from(await value.arrayBuffer()), { flag: "wx" });
      storedPaths.push(storagePath);
      imageInputs[side] = {
        fileName: value.name.slice(0, 255),
        storageName,
        contentType: mime.getType(extension) || "application/octet-stream",
        fileSize: value.size
      };
    }

    const removedSides = activeImages
      .filter(item => item.remove && !(item.value instanceof File))
      .map(item => item.side);
    const deletedStorageNames = await service.employeeUpdateIdCardImages(cardId, imageInputs, removedSides, sessionUser);
    imagesPersisted = true;
    await Promise.all(deletedStorageNames.map(storageName =>
      rm(path.join(uploadDir, path.basename(storageName)), { force: true })
    ));
    return NextResponse.json({ message: "ID card images updated." }, { status: HttpStatusCode.Ok });
  } catch (error) {
    if (!imagesPersisted)
      await Promise.all(storedPaths.map(filePath => rm(filePath, { force: true })));
    return hrErrorResponse(error);
  }
}
