import crypto from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { getUser } from "@/lib/auth";
import { UPLOAD_DIR } from "@/lib/images";

const MAX_BYTES = 12 * 1024 * 1024;
const FORMATS = ["jpeg", "png", "webp", "heif"];
const MAX_VIDEO = 60 * 1024 * 1024;
const fail = (error: string, status: number) => Response.json({ error }, { status });

/** Recognises MP4 and WebM by their first bytes, not by the name or type the browser sends. */
const videoType = (b: Buffer) => (b.subarray(4, 8).toString("latin1") === "ftyp" ? "mp4" : b.readUInt32BE(0) === 0x1a45dfa3 ? "webm" : null);

async function store(data: Buffer, extension: string) {
  const now = new Date();
  const dir = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
  const name = `${crypto.randomUUID()}.${extension}`;
  await mkdir(path.join(UPLOAD_DIR, dir), { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, dir, name), data);
  return Response.json({ url: `/media/${dir}/${name}` });
}

/** One file per request. Images are decoded and re-encoded, so nothing but pixels is stored. */
export async function POST(req: Request) {
  // Route handlers have no built-in CSRF check, unlike server actions.
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || new URL(origin).host !== host) return fail("Request blocked.", 403);
  if (!(await getUser())) return fail("Your session has ended. Sign in again.", 401);
  if (Number(req.headers.get("content-length") ?? Infinity) > MAX_VIDEO + 100_000) return fail("This file is too large. Images can be up to 12 MB and videos up to 60 MB.", 413);

  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File)) return fail("Choose a file to upload.", 400);
  if (file.type.startsWith("video/")) {
    if (file.size > MAX_VIDEO) return fail("Videos can be up to 60 MB.", 413);
    const data = Buffer.from(await file.arrayBuffer());
    const type = data.length > 12 ? videoType(data) : null;
    return type ? store(data, type) : fail("Upload an MP4 or WebM video.", 415);
  }
  if (file.size > MAX_BYTES) return fail("Images can be up to 12 MB.", 413);

  let output: Buffer;
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 80_000_000 });
    const { format } = await image.metadata();
    if (!format || !FORMATS.includes(format)) return fail("Upload a JPG, PNG, WebP or AVIF image.", 415);
    output = await image.rotate().resize({ width: 2560, height: 2560, fit: "inside", withoutEnlargement: true }).webp({ quality: 84 }).toBuffer();
  } catch {
    return fail("This file could not be read as an image. Upload a JPG, PNG, WebP or AVIF.", 415);
  }
  return store(output, "webp");
}
