import { NextRequest, NextResponse } from "next/server";
import { container } from "@/core/di/dicontainer";
import { TYPES } from "@/core/types";
import c from "@/lib/loggers/console/ConsoleLogger";
import { HttpStatusCode } from "@/core/constants";
import { auth } from "@/app/auth";
import { CustomError } from "@/lib/errors";
import ILogService from "@/core/services/contracts/ILogService";
import IMediaService from "@/core/services/contracts/IMediaService";

export async function DELETE(request: NextRequest, context: { params: Promise<{ id: string; mediaId: string }> }) {
  try {
    c.fs("DELETE /api/tasks/[id]/files/[mediaId]");
    const session = await auth();
    if (!session?.user) throw new CustomError("Invalid session", HttpStatusCode.Unauthorized);
    const location = request.headers.get("X-Resort-Location");
    if (!location) throw new CustomError("Location header is required", HttpStatusCode.BadRequest);
    session.user.location = location;

    const { id, mediaId } = await context.params;
    const service = container.get<IMediaService>(TYPES.IMediaService);
    await service.deleteTaskMedia(id, mediaId, session.user);
    return NextResponse.json({ message: "Deleted" }, { status: HttpStatusCode.Ok });
  } catch (error) {
    c.e(error instanceof Error ? error.message : String(error));
    const logService = container.get<ILogService>(TYPES.ILogService);
    await logService.logError(error);
    if (error instanceof CustomError) {
      return NextResponse.json({ message: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ message: "Unknown error occurred." }, { status: HttpStatusCode.ServerError });
  }
}