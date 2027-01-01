"use client";

import * as React from "react";
import { File as FileIcon, FileArchive, FileAudio, FileSpreadsheet, FileText, FileType, Paperclip, Presentation, Upload } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/lib/components/web/react/ui/dialog";
import { ButtonCustom } from "@/lib/components/web/react/uicustom/buttoncustom";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const IMAGE_EXT = ["jpg", "jpeg", "png", "gif", "webp", "bmp", "svg"];
const VIDEO_EXT = ["mp4", "mov", "avi", "mkv", "webm", "m4v"];

interface TaskFile {
  id: string;
  url: string;
}

interface TaskSummary {
  id: string;
  description: string;
}

interface Props {
  task: TaskSummary | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  location: string;
}

const extOf = (url: string) => (url.split(".").pop() || "").toLowerCase();
const fileHref = (url: string) => `/api/public/files?fileUrl=${encodeURIComponent(url)}`;

function FileTypeIcon({ ext }: { ext: string }) {
  const cls = "h-12 w-12";
  if (ext === "pdf") return <FileText className={`${cls} text-red-600`} />;
  if (["doc", "docx", "rtf"].includes(ext)) return <FileType className={`${cls} text-blue-600`} />;
  if (["xls", "xlsx", "csv"].includes(ext)) return <FileSpreadsheet className={`${cls} text-green-600`} />;
  if (["ppt", "pptx"].includes(ext)) return <Presentation className={`${cls} text-orange-600`} />;
  if (["zip", "rar", "7z", "tar", "gz"].includes(ext)) return <FileArchive className={`${cls} text-yellow-600`} />;
  if (["mp3", "wav", "ogg", "m4a"].includes(ext)) return <FileAudio className={`${cls} text-purple-500`} />;
  return <FileIcon className={`${cls} text-muted-foreground`} />;
}

function FileTile({ file, onDelete }: { file: TaskFile; onDelete: (file: TaskFile) => void }) {
  const ext = extOf(file.url);
  const href = fileHref(file.url);
  const isImage = IMAGE_EXT.includes(ext);
  const isVideo = VIDEO_EXT.includes(ext);
  const visual = isImage || isVideo;

  return (
    <div className={`flex flex-col gap-1 ${visual ? "w-[300px]" : "w-28"}`}>
      <a href={href} target="_blank" rel="noopener noreferrer" title={file.url.split("/").pop()}
        className={`flex ${visual ? "h-[200px] w-[300px]" : "h-28 w-28"} flex-col items-center justify-center overflow-hidden rounded border border-border bg-muted`}>
        {isImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={href} alt="" className="h-full w-full object-cover" />
        ) : isVideo ? (
          <video src={href} preload="metadata" muted className="pointer-events-none h-full w-full object-cover" />
        ) : (
          <>
            <FileTypeIcon ext={ext} />
            <span className="mt-1 text-xs font-semibold uppercase text-muted-foreground">{ext}</span>
          </>
        )}
      </a>
      <ButtonCustom variant="red" size="sm" type="button" className="w-full" onClick={() => onDelete(file)}>
        Delete
      </ButtonCustom>
    </div>
  );
}

export default function TaskFilesDialog({ task, open, onOpenChange, location }: Props) {
  const [files, setFiles] = React.useState<TaskFile[]>([]);
  const [selected, setSelected] = React.useState<File | null>(null);
  const [isBusy, setIsBusy] = React.useState(false);
  const [toDelete, setToDelete] = React.useState<TaskFile | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const headers = { "X-Resort-Location": location };

  const load = React.useCallback(async () => {
    if (!task) return;
    setIsBusy(true);
    try {
      const response = await fetch(`/api/tasks/${task.id}/files`, { headers });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setFiles(data.data);
    } catch (error) {
      toast(error instanceof Error ? error.message : "Failed to load files.");
    } finally {
      setIsBusy(false);
    }
  }, [task, location]);

  React.useEffect(() => {
    if (open) {
      setSelected(null);
      setFiles([]);
      void load();
    }
  }, [open, load]);

  const onSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (file && file.size > MAX_FILE_SIZE) {
      toast("File size must not exceed 10MB.");
      event.target.value = "";
      setSelected(null);
      return;
    }
    setSelected(file);
  };

  const upload = async () => {
    if (!task || !selected) return;
    setIsBusy(true);
    try {
      const formData = new FormData();
      formData.append("file", selected);
      const response = await fetch(`/api/tasks/${task.id}/files`, { method: "POST", headers, body: formData });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setSelected(null);
      if (inputRef.current) inputRef.current.value = "";
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Upload failed.");
      setIsBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!task || !toDelete) return;
    const target = toDelete;
    setToDelete(null);
    setIsBusy(true);
    try {
      const response = await fetch(`/api/tasks/${task.id}/files/${target.id}`, { method: "DELETE", headers });
      if (!response.ok) throw new Error((await response.json()).message);
      await load();
    } catch (error) {
      toast(error instanceof Error ? error.message : "Delete failed.");
      setIsBusy(false);
    }
  };

  const visuals = files.filter(file => [...IMAGE_EXT, ...VIDEO_EXT].includes(extOf(file.url)));
  const others = files.filter(file => ![...IMAGE_EXT, ...VIDEO_EXT].includes(extOf(file.url)));

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent style={{ display: "flex", flexDirection: "column", justifyContent: "flex-start", minWidth: "80vw", height: "90vh", maxHeight: "90vh" }} className="overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Task Files</DialogTitle>
            <DialogDescription className="line-clamp-2">{task?.description} · Upload files up to 10MB each.</DialogDescription>
          </DialogHeader>
          <div className="flex w-full max-w-xl items-center gap-2 rounded-md border border-dashed border-input bg-muted/40 p-2">
            <input ref={inputRef} type="file" onChange={onSelect} disabled={isBusy} className="hidden" />
            <ButtonCustom variant="black" size="sm" type="button" disabled={isBusy} onClick={() => inputRef.current?.click()}>
              <Paperclip aria-hidden="true" className="mr-1 size-4" />
              Choose file
            </ButtonCustom>
            <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground" title={selected?.name}>
              {selected ? `${selected.name} (${(selected.size / 1024 / 1024).toFixed(2)} MB)` : "No file selected"}
            </span>
            <ButtonCustom variant="black" size="sm" type="button" disabled={!selected || isBusy} onClick={upload}>
              <Upload aria-hidden="true" className="mr-1 size-4" />
              Upload
            </ButtonCustom>
          </div>
          <div className="flex flex-col gap-4">
            <div>
              <div className="mb-2 text-sm font-semibold">Images &amp; Videos</div>
              <div className="flex flex-row flex-wrap gap-4">{visuals.map(file => <FileTile key={file.id} file={file} onDelete={setToDelete} />)}</div>
              {!visuals.length && !isBusy && <div className="text-sm text-muted-foreground">None</div>}
            </div>
            <div>
              <div className="mb-2 text-sm font-semibold">Other Files</div>
              <div className="flex flex-row flex-wrap gap-4">{others.map(file => <FileTile key={file.id} file={file} onDelete={setToDelete} />)}</div>
              {!others.length && !isBusy && <div className="text-sm text-muted-foreground">None</div>}
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog open={toDelete !== null} onOpenChange={(isOpen) => { if (!isOpen) setToDelete(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm</DialogTitle>
            <DialogDescription>Are you sure you want to delete this file?</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <ButtonCustom variant="red" type="button" onClick={confirmDelete}>Yes</ButtonCustom>
            <ButtonCustom variant="black" type="button" onClick={() => setToDelete(null)}>No</ButtonCustom>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}