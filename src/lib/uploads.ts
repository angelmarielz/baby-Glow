import { writeFile, mkdir, access } from "fs/promises";
import { constants } from "fs";
import path from "path";
import { customAlphabet } from "nanoid";

const fileId = customAlphabet("abcdefghijkmnpqrstuvwxyz23456789", 12);

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/heic",
]);
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB per file

/**
 * Saves an uploaded image file to `public/uploads/` and returns its public URL
 * path (e.g. `/uploads/abc.jpg`). Returns `null` if no file was uploaded.
 *
 * Pragmatic local-disk storage for MVP — for production on Vercel / Netlify
 * you'd swap this for S3 / R2 / Vercel Blob. On serverless (read-only FS),
 * we throw a friendly error so the user can still paste an image URL instead.
 */
export async function saveUploadedImage(
  formField: FormDataEntryValue | null,
): Promise<string | null> {
  if (!formField || typeof formField === "string") return null;

  const file = formField as File;
  if (!file.size) return null;

  if (file.size > MAX_BYTES) {
    throw new Error(`圖片過大（限 ${MAX_BYTES / 1024 / 1024} MB）`);
  }
  if (file.type && !ALLOWED_MIME.has(file.type.toLowerCase())) {
    throw new Error(`不支援的檔案格式：${file.type}`);
  }

  const ext = guessExtension(file.name, file.type);
  const filename = `${fileId()}${ext}`;
  const uploadsDir = path.join(process.cwd(), "public", "uploads");

  try {
    await mkdir(uploadsDir, { recursive: true });
    // Probe write access — Vercel / Netlify serverless have a read-only FS
    // except for `/tmp`, so trying to write to `public/uploads` will fail
    // with EROFS / EACCES. We surface a friendlier message in that case.
    await access(uploadsDir, constants.W_OK);
  } catch {
    throw new Error(
      "目前部署環境不支援檔案上傳 — 請改用「貼上相片網址」欄位（例如 Imgur、Google Drive 公開連結）。",
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  try {
    await writeFile(path.join(uploadsDir, filename), buffer);
  } catch {
    throw new Error(
      "檔案儲存失敗 — 請改用「貼上相片網址」欄位（例如 Imgur、Google Drive 公開連結）。",
    );
  }

  return `/uploads/${filename}`;
}

function guessExtension(name: string, type: string): string {
  const fromName = path.extname(name || "").toLowerCase();
  if (fromName) return fromName;
  switch (type.toLowerCase()) {
    case "image/jpeg":
    case "image/jpg":
      return ".jpg";
    case "image/png":
      return ".png";
    case "image/webp":
      return ".webp";
    case "image/gif":
      return ".gif";
    case "image/heic":
      return ".heic";
    default:
      return ".bin";
  }
}
