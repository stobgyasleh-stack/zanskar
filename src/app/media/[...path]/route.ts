import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { UPLOAD_DIR } from "@/lib/images";

const TYPES: Record<string, string> = { webp: "image/webp", mp4: "video/mp4", webm: "video/webm" };
const missing = () => new Response("Not found", { status: 404 });

/** Serves admin uploads. Only names created by the upload endpoint are accepted. */
export async function GET(req: Request, { params }: RouteContext<"/media/[...path]">) {
  const rel = (await params).path.join("/");
  const extension = /^\d{4}\/\d{2}\/[0-9a-f-]{36}\.(webp|mp4|webm)$/.exec(rel)?.[1];
  if (!extension) return missing();
  const file = path.join(UPLOAD_DIR, rel);
  const info = await stat(file).catch(() => null);
  if (!info) return missing();

  const headers: Record<string, string> = { "Content-Type": TYPES[extension], "Cache-Control": "public, max-age=31536000, immutable", "Accept-Ranges": "bytes" };
  // Browsers ask for videos in pieces, and Safari will not play them otherwise.
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
  let start = 0, end = info.size - 1;
  if (range && (range[1] || range[2])) {
    start = range[1] ? Number(range[1]) : Math.max(0, info.size - Number(range[2]));
    end = range[1] && range[2] ? Math.min(Number(range[2]), end) : end;
    if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${info.size}` } });
    headers["Content-Range"] = `bytes ${start}-${end}/${info.size}`;
  }
  headers["Content-Length"] = String(end - start + 1);
  const stream = Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream;
  return new Response(stream, { status: headers["Content-Range"] ? 206 : 200, headers });
}
