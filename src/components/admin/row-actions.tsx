"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { deleteEnquiry, deleteRecord, deleteSubscriber, deleteUser, setPublished, type SaveResult } from "@/actions/admin";
import { buttonClass } from "../ui/button";

type Target = { kind: "record"; resource: string } | { kind: "user" } | { kind: "enquiry" } | { kind: "subscriber" };

export function DeleteButton({ target, id, name, after, className = "text-link text-[#9b2c2c]! decoration-[#9b2c2c]/40!" }: { target: Target; id: number; name: string; after?: string; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const run = () => start(async () => {
    const res: SaveResult = await (target.kind === "record" ? deleteRecord(target.resource, id) : target.kind === "user" ? deleteUser(id) : target.kind === "subscriber" ? deleteSubscriber(id) : deleteEnquiry(id)).catch(() => ({ ok: false as const, error: "It could not be deleted. Try again." }));
    if (!res.ok) return setError(res.error);
    dialog.current?.close();
    if (after) router.push(after);
    router.refresh();
  });
  return (
    <>
      <button type="button" aria-label={`Delete ${name}`} onClick={() => { setError(null); dialog.current?.showModal(); }} className={className}>Delete</button>
      <dialog ref={dialog} aria-label="Confirm deletion" className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-card p-6 text-left whitespace-normal shadow-menu backdrop:bg-navy/50">
        <h2 className="text-xl">Delete this permanently?</h2>
        <p className="mt-2 leading-relaxed break-words text-soft">“{name}” will be removed. This cannot be undone.</p>
        {error && <p role="alert" className="mt-3 text-[#9b2c2c]">{error}</p>}
        <div className="mt-6 flex justify-end gap-2.5">
          <button type="button" onClick={() => dialog.current?.close()} className={buttonClass("secondary")}>Keep it</button>
          <button type="button" disabled={pending} onClick={run} className={buttonClass("primary", "bg-[#9b2c2c]! hover:bg-[#7d2323]!")}>{pending ? "Deleting" : "Delete"}</button>
        </div>
      </dialog>
    </>
  );
}

export function PublishToggle({ resource, id, published, name }: { resource: string; id: number; published: boolean; name: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <>
      <button type="button" disabled={pending} aria-label={`${published ? "Unpublish" : "Publish"} ${name}`} className="text-link disabled:opacity-50"
        onClick={() => start(async () => { const r = await setPublished(resource, id, !published).catch(() => ({ ok: false as const, error: "Try again." })); setError(r.ok ? null : r.error); router.refresh(); })}>
        {published ? "Unpublish" : "Publish"}
      </button>
      {error && <span role="alert" className="text-sm text-[#9b2c2c]">{error}</span>}
    </>
  );
}
