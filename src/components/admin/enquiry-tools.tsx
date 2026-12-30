"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { addEnquiryNote, setEnquiryStatus } from "@/actions/admin";
import { ENQUIRY_STATUSES } from "@/lib/site";
import { buttonClass } from "../ui/button";

export function StatusSelect({ id, status, label }: { id: number; status: string; label: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState(false);
  return (
    <>
      <select aria-label={label} value={status} disabled={pending} className="field min-w-36 py-1.5! text-[0.9375rem]!"
        onChange={(e) => { const next = e.target.value; start(async () => { const r = await setEnquiryStatus(id, next).catch(() => ({ ok: false })); setError(!r.ok); router.refresh(); }); }}>
        {Object.entries(ENQUIRY_STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
      {error && <p role="alert" className="mt-1 text-sm text-[#9b2c2c]">Status not saved. Try again.</p>}
    </>
  );
}

export function NoteForm({ id }: { id: number }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <form onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await addEnquiryNote(id, text).catch(() => ({ ok: false as const, error: "The note could not be saved. Try again." })); if (r.ok) { setText(""); setError(null); router.refresh(); } else setError(r.error); }); }}>
      <label htmlFor="note" className="mb-1.5 block font-medium text-navy">Add a note</label>
      <textarea id="note" rows={3} value={text} onChange={(e) => setText(e.target.value)} className="field" />
      <p className="mt-1.5 text-sm text-soft">Only staff can see notes.</p>
      {error && <p role="alert" className="mt-1.5 text-sm text-[#9b2c2c]">{error}</p>}
      <button type="submit" disabled={pending} className={buttonClass("secondary", "mt-3")}>{pending ? "Saving" : "Save note"}</button>
    </form>
  );
}
