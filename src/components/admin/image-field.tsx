"use client";

import { ArrowLeft, ArrowRight, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import type { Img } from "@/lib/content";
import { buttonClass } from "../ui/button";

async function upload(file: File): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  const res = await fetch("/api/admin/upload", { method: "POST", body });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${file.name}: ${json.error ?? "upload failed. Try again."}`);
  return json.url;
}

function UploadButton({ multiple, onDone, label, accept = "image/jpeg,image/png,image/webp,image/avif" }: { accept?: string; multiple?: boolean; onDone: (urls: string[]) => void; label: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const run = async (files: File[]) => {
    if (!files.length) return;
    setError(null);
    const errors: string[] = [], urls: string[] = [];
    for (const [i, f] of files.entries()) {
      setStatus(files.length > 1 ? `Uploading ${i + 1} of ${files.length}` : "Uploading");
      try { urls.push(await upload(f)); } catch (e) { errors.push((e as Error).message); }
    }
    if (urls.length) onDone(urls);
    setStatus(null);
    setError(errors.length ? errors.join(" ") : null);
  };
  return (
    <div>
      <input ref={input} type="file" accept={accept} multiple={multiple} hidden onChange={(e) => { run([...(e.target.files ?? [])]); e.target.value = ""; }} />
      <button type="button" disabled={!!status} onClick={() => input.current?.click()} className={buttonClass("secondary")}><Upload size={17} aria-hidden="true" />{status ?? label}</button>
      {error && <p role="alert" className="mt-2 text-sm text-[#9b2c2c]">{error}</p>}
    </div>
  );
}

/* Previews come from the site's own storage and change constantly, so the image optimizer adds nothing here. */
// eslint-disable-next-line @next/next/no-img-element
const Preview = ({ src, className }: { src: string; className: string }) => <img src={src} alt="" className={`bg-mist object-cover ${className}`} />;

export function ImageField({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-3">
      {value && <Preview src={value} className="aspect-[3/2] w-full max-w-sm rounded-control border border-line" />}
      <div className="flex flex-wrap gap-2.5">
        <UploadButton label={value ? "Replace image" : "Upload image"} onDone={([u]) => onChange(u)} />
        {value && <button type="button" onClick={() => onChange("")} className="text-link px-2">Remove</button>}
      </div>
      <input id={id} type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Or a path such as /images/hero/home.jpg" className="field text-sm" />
    </div>
  );
}

export function VideoField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-3">
      {value && <video src={value} controls preload="metadata" className="aspect-video w-full max-w-sm rounded-control bg-navy" />}
      <div className="flex flex-wrap gap-2.5">
        <UploadButton accept="video/mp4,video/webm" label={value ? "Replace video" : "Upload video"} onDone={([u]) => onChange(u)} />
        {value && <button type="button" onClick={() => onChange("")} className="text-link px-2">Remove</button>}
      </div>
    </div>
  );
}

export function ImagesField({ value, onChange }: { value: Img[]; onChange: (v: Img[]) => void }) {
  const move = (i: number, by: number) => { const next = [...value]; [next[i], next[i + by]] = [next[i + by], next[i]]; onChange(next); };
  const icon = "grid size-9 place-items-center rounded-control text-soft hover:bg-mist hover:text-navy disabled:opacity-30";
  return (
    <div className="space-y-4">
      {value.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {value.map((img, i) => (
            <li key={img.src} className="overflow-hidden rounded-control border border-line">
              <Preview src={img.src} className="aspect-[3/2] w-full" />
              <div className="p-3">
                <input type="text" aria-label={`Description of image ${i + 1}`} value={img.alt} onChange={(e) => onChange(value.map((x, k) => (k === i ? { ...x, alt: e.target.value } : x)))} placeholder="Describe this photo" className="field text-sm" />
                <div className="mt-2 flex justify-between">
                  <span className="flex"><button type="button" aria-label="Move earlier" disabled={i === 0} onClick={() => move(i, -1)} className={icon}><ArrowLeft size={17} /></button><button type="button" aria-label="Move later" disabled={i === value.length - 1} onClick={() => move(i, 1)} className={icon}><ArrowRight size={17} /></button></span>
                  <button type="button" aria-label="Remove image" onClick={() => onChange(value.filter((_, k) => k !== i))} className={icon}><Trash2 size={17} /></button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <UploadButton multiple label="Upload images" onDone={(urls) => onChange([...value, ...urls.map((src) => ({ src, alt: "" }))])} />
    </div>
  );
}
