"use client";

import { useActionState } from "react";
import { subscribe } from "@/actions/newsletter";
import { buttonClass } from "../ui/button";

export function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribe, null);
  if (state?.ok) return <p role="status" className="text-lg text-white">{state.message}</p>;
  return (
    <form action={action} className="w-full max-w-md">
      <div className="flex gap-2 sm:gap-2.5">
        <label htmlFor="newsletter-email" className="sr-only">Email address</label>
        <input id="newsletter-email" name="email" type="email" required autoComplete="email" placeholder="Your email address" className="field min-w-0 flex-1" />
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
        <button type="submit" disabled={pending} className={buttonClass("light", "shrink-0 max-sm:px-4")}>{pending ? "Subscribing" : "Subscribe"}</button>
      </div>
      <p role="alert" className="mt-2 text-sm text-white empty:hidden">{state?.message}</p>
    </form>
  );
}
