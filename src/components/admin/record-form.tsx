"use client";

import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { saveRecord, saveSettings } from "@/actions/admin";
import type { Img, Pair } from "@/lib/content";
import { slugify, type Field } from "@/lib/admin/resources";
import { buttonClass } from "../ui/button";
import { ImageField, ImagesField, VideoField } from "./image-field";

export type Values = Record<string, unknown>;
type Opts = { destinations: { id: number; name: string }[]; blogCategories: { id: number; name: string }[]; packages: { id: number; name: string }[] };
type Props = { resource: string; id: number | null; fields: Field[]; initial: Values; options: Opts };

const iconBtn = "grid size-10 shrink-0 place-items-center rounded-control text-soft hover:bg-mist hover:text-navy disabled:opacity-30";
const addBtn = buttonClass("secondary");

/** Editable list with add, remove and reorder. */
function Rows<T>({ items, onChange, blank, addLabel, render }: { items: T[]; onChange: (v: T[]) => void; blank: T; addLabel: string; render: (item: T, set: (v: T) => void, i: number) => React.ReactNode }) {
  const move = (i: number, by: number) => { const n = [...items]; [n[i], n[i + by]] = [n[i + by], n[i]]; onChange(n); };
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="flex items-start gap-1.5">
          <div className="min-w-0 flex-1">{render(item, (v) => onChange(items.map((x, k) => (k === i ? v : x))), i)}</div>
          <div className="flex shrink-0 max-sm:flex-col">
            <button type="button" aria-label={`Move item ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)} className={iconBtn}><ArrowUp size={17} /></button>
            <button type="button" aria-label={`Move item ${i + 1} down`} disabled={i === items.length - 1} onClick={() => move(i, 1)} className={iconBtn}><ArrowDown size={17} /></button>
            <button type="button" aria-label={`Remove item ${i + 1}`} onClick={() => onChange(items.filter((_, k) => k !== i))} className={iconBtn}><Trash2 size={17} /></button>
          </div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, blank])} className={addBtn}><Plus size={17} aria-hidden="true" />{addLabel}</button>
    </div>
  );
}

const toLocal = (iso: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(+d) ? "" : new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

function Control({ f, value, set, options, invalid }: { f: Field; value: unknown; set: (v: unknown) => void; options: Opts; invalid: boolean }) {
  const id = `f-${f.name}`;
  const common = { id, className: "field", "aria-invalid": invalid, "aria-describedby": `${id}-info` };
  const text = String(value ?? "");
  switch (f.type) {
    case "textarea": return <textarea {...common} rows={3} maxLength={f.max} value={text} onChange={(e) => set(e.target.value)} />;
    case "markdown":
      return (
        <>
          <textarea {...common} rows={f.name === "content" ? 22 : 8} value={text} onChange={(e) => set(e.target.value)} />
          <p className="mt-1.5 text-sm text-soft">Leave a blank line between paragraphs. Use ## for a heading, - for a list, **bold**, and [link text](/contact) for links.</p>
        </>
      );
    case "number": return <input {...common} type="number" value={text} onChange={(e) => set(e.target.value)} />;
    case "datetime": return <input {...common} type="datetime-local" value={toLocal(text)} onChange={(e) => set(e.target.value ? new Date(e.target.value).toISOString() : "")} />;
    case "select": return <select {...common} value={text} onChange={(e) => set(e.target.value)}>{(!f.required || !text) && <option value="">{f.required ? "Choose" : "Not set"}</option>}{Object.entries(f.options).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>;
    case "relation": return <select {...common} value={text} onChange={(e) => set(e.target.value)}><option value="">None</option>{options[f.source].map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select>;
    case "relations": {
      const chosen = (value as number[]) ?? [];
      return <div className="grid gap-1 sm:grid-cols-2">{options[f.source].map((o) => <label key={o.id} className="flex min-h-10 items-center gap-3"><input type="checkbox" className="size-4.5 accent-navy" checked={chosen.includes(o.id)} onChange={(e) => set(e.target.checked ? [...chosen, o.id] : chosen.filter((x) => x !== o.id))} />{o.name}</label>)}</div>;
    }
    case "image": return <ImageField id={id} value={text} onChange={set} />;
    case "video": return <VideoField value={text} onChange={set} />;
    case "images": return <ImagesField value={(value as Img[]) ?? []} onChange={set} />;
    case "strings": return <Rows items={(value as string[]) ?? []} onChange={set} blank="" addLabel="Add item" render={(v, s, i) => <input type="text" aria-label={`${f.label} ${i + 1}`} value={v} onChange={(e) => s(e.target.value)} className="field" />} />;
    case "pairs":
      return <Rows<Pair> items={(value as Pair[]) ?? []} onChange={set} blank={{ title: "", text: "" }} addLabel={f.numbered ? "Add day" : "Add block"} render={(v, s, i) => (
        <div className="space-y-2 rounded-control border border-line bg-mist/60 p-3">
          {f.numbered && <p className="font-medium text-navy">Day {i + 1}</p>}
          <input type="text" aria-label={`${f.titleLabel} ${i + 1}`} placeholder={f.titleLabel} value={v.title} onChange={(e) => s({ ...v, title: e.target.value })} className="field" />
          <textarea rows={3} aria-label={`${f.textLabel} ${i + 1}`} placeholder={f.textLabel} value={v.text} onChange={(e) => s({ ...v, text: e.target.value })} className="field" />
        </div>)} />;
    case "faqs":
      return <Rows<{ question: string; answer: string }> items={(value as { question: string; answer: string }[]) ?? []} onChange={set} blank={{ question: "", answer: "" }} addLabel="Add question" render={(v, s, i) => (
        <div className="space-y-2 rounded-control border border-line bg-mist/60 p-3">
          <input type="text" aria-label={`Question ${i + 1}`} placeholder="Question" value={v.question} onChange={(e) => s({ ...v, question: e.target.value })} className="field" />
          <textarea rows={3} aria-label={`Answer ${i + 1}`} placeholder="Answer" value={v.answer} onChange={(e) => s({ ...v, answer: e.target.value })} className="field" />
        </div>)} />;
    default: return <input {...common} type="text" maxLength={"max" in f ? f.max : 160} value={text} onChange={(e) => set(e.target.value)} />;
  }
}

const GROUPS = [["main", null], ["media", "Images"], ["seo", "Search engines"]] as const;

export function RecordForm({ resource, id, fields, initial, options }: Props) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const slugTouched = useRef(id !== null);
  const slugField = fields.find((f) => f.type === "slug");

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = (name: string, v: unknown) => {
    if (name === "slug") slugTouched.current = true;
    setDirty(true);
    setMessage(null);
    setValues((prev) => {
      const next = { ...prev, [name]: v };
      if (slugField?.type === "slug" && slugField.from === name && !slugTouched.current) next.slug = slugify(String(v));
      return next;
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    setMessage(null);
    try {
      const res = resource === "settings" ? await saveSettings(values) : await saveRecord(resource, id, values);
      if (res.ok) {
        setDirty(false);
        if (id === null && res.id) { router.replace(`/admin/${resource}/${res.id}?saved=1`); return; }
        setMessage({ ok: true, text: "Changes saved." });
        router.refresh();
      } else {
        setErrors(res.fields ?? {});
        setMessage({ ok: false, text: res.error });
        const first = fields.find((f) => res.fields?.[f.name]);
        if (first) document.getElementById(`w-${first.name}`)?.scrollIntoView({ block: "center" });
      }
    } catch {
      setMessage({ ok: false, text: "The changes could not be saved. Check your connection and try again." });
    } finally {
      setSaving(false);
    }
  };

  const render = (f: Field) => {
    const error = errors[f.name];
    const composite = ["images", "video", "strings", "pairs", "faqs", "relations"].includes(f.type);
    if (f.type === "checkbox")
      return (
        <div key={f.name} id={`w-${f.name}`}>
          <label className="flex min-h-10 items-center gap-3 font-medium text-navy"><input type="checkbox" className="size-4.5 accent-navy" checked={!!values[f.name]} onChange={(e) => set(f.name, e.target.checked)} />{f.label}</label>
          {f.help && <p className="text-sm text-soft">{f.help}</p>}
        </div>
      );
    const Label = composite ? "p" : "label";
    return (
      <div key={f.name} id={`w-${f.name}`} role={composite ? "group" : undefined} aria-label={composite ? f.label : undefined}>
        <Label {...(composite ? {} : { htmlFor: `f-${f.name}` })} className="mb-1.5 block font-medium text-navy">{f.label}{f.required && <span className="font-normal text-soft"> (required)</span>}</Label>
        <Control f={f} value={values[f.name]} set={(v) => set(f.name, v)} options={options} invalid={!!error} />
        <div id={`f-${f.name}-info`}>
          {error && <p className="mt-1.5 text-sm text-[#9b2c2c]">{error}</p>}
          {f.help && <p className="mt-1.5 text-sm text-soft">{f.help}</p>}
        </div>
      </div>
    );
  };

  const side = fields.filter((f) => f.group === "side");
  return (
    <form onSubmit={submit} noValidate className={`grid items-start gap-6 ${side.length ? "lg:grid-cols-[1fr_19rem]" : "max-w-3xl"}`}>
      <div className="min-w-0 space-y-6">
        {GROUPS.map(([g, title]) => {
          const list = fields.filter((f) => (f.group ?? "main") === g);
          return list.length ? <section key={g} className="space-y-6 rounded-card border border-line bg-white p-5 sm:p-7">{title && <h2 className="text-xl">{title}</h2>}{list.map(render)}</section> : null;
        })}
      </div>
      {side.length > 0 && <section aria-label="Details" className="space-y-5 rounded-card border border-line bg-white p-5 sm:p-6">{side.map(render)}</section>}
      <div className={`sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center gap-4 border-t border-line bg-white px-4 py-3.5 sm:mx-0 sm:rounded-card sm:border ${side.length ? "lg:col-span-2" : ""}`}>
        <button type="submit" disabled={saving} className={buttonClass("primary")}>{saving ? "Saving" : "Save changes"}</button>
        <p role="status" className={message && !message.ok ? "text-[#9b2c2c]" : "text-soft"}>{message?.text ?? (dirty ? "You have unsaved changes." : "")}</p>
      </div>
    </form>
  );
}
