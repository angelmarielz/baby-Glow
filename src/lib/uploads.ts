import { writeFile, mkdir } from "fs/promises";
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
 * Pragmatic local-disk storage for MVP — for production you'd swap this for
 * S3 / R2 / Cloudflare Images.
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
  await mkdir(uploadsDir, { recursive: true });

  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(uploadsDir, filename), buffer);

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
