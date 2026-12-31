"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { submitEnquiry } from "@/actions/enquiry";
import { bookingSchema, enquirySchema, quickSchema, type EnquiryInput } from "@/lib/enquiry-schema";
import { SERVICES, whatsappHref } from "@/lib/site";
import { buttonClass } from "../ui/button";

type Props = {
  destinations: string[];
  whatsapp: string | null;
  defaults?: Partial<EnquiryInput>;
  /** Shown to staff, for example "Package: Name" */
  source: string;
  /** Asks for a booking: date and group size become required. */
  booking?: boolean;
  /** The short popup form: name, phone, destination and an optional message, without its own card. */
  quick?: boolean;
  /** The homepage hero form: name, phone, travellers and destination in one row. */
  bar?: boolean;
  /** The booking card on a package page: name, phone, date and travellers. */
  side?: boolean;
  /** False when the site can neither store nor email an enquiry. The form then opens WhatsApp with the details. */
  online?: boolean;
  /** Keeps field ids unique when two forms are on one page. */
  idPrefix?: string;
};

const EMPTY: EnquiryInput = { name: "", phone: "", email: "", destination: "", serviceType: "", travelDate: "", travellers: "", message: "" };

export function EnquiryForm({ destinations, whatsapp, defaults, source, booking = false, quick: popup = false, bar = false, side = false, online = true, idPrefix = "" }: Props) {
  const quick = popup || bar || side; // Both need only a name and a phone number
  const { register, handleSubmit, reset, setError, getValues, formState: { errors, isSubmitting } } = useForm<EnquiryInput>({
    resolver: zodResolver(booking ? bookingSchema : quick ? quickSchema : enquirySchema),
    defaultValues: { ...EMPTY, ...defaults },
  });
  const [sent, setSent] = useState(false);
  const [chatLink, setChatLink] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const opened = useRef(0);
  const trap = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLDivElement>(null);
  useEffect(() => { opened.current = Date.now(); }, []);
  useEffect(() => { if (sent) done.current?.focus(); }, [sent]);

  const viaWhatsApp = !online && !!whatsapp;
  const chat = (v: EnquiryInput) => {
    const rows = [["Name", v.name], ...(online ? [] : [["Phone", v.phone], ["Email", v.email]]), ["Destination", v.destination], ["Service", v.serviceType], ["Travel date", v.travelDate], ["Travellers", v.travellers]].filter(([, x]) => x);
    return whatsappHref(whatsapp!, [booking ? "Hello, I would like to request a booking." : "Hello, I would like to plan a trip.", ...rows.map(([k, x]) => `${k}: ${x}`), ...(online ? [] : [source]), v.message].filter(Boolean).join("\n"));
  };

  const send = async (values: EnquiryInput) => {
    setFailure(null);
    if (viaWhatsApp) {
      setChatLink(chat(values));
      window.open(chat(values), "_blank", "noopener");
      return;
    }
    try {
      const res = await submitEnquiry(values, { source, website: trap.current?.value ?? "", elapsed: Date.now() - opened.current, booking, quick });
      if (res.ok) { reset({ ...EMPTY, ...defaults }); setSent(true); return; }
      for (const [k, message] of Object.entries(res.fields ?? {})) setError(k as keyof EnquiryInput, { message });
      setFailure(res.error);
    } catch {
      setFailure("Your enquiry could not be sent. Check your connection and try again, or call us.");
    }
  };

  const openWhatsApp = () => window.open(chat(getValues()), "_blank", "noopener");

  const panel = side ? "text-charcoal [&_h3]:text-navy" : bar ? "rounded-card bg-white p-5 text-charcoal shadow-menu [&_h3]:text-navy" : "rounded-panel border border-line bg-mist p-8 sm:p-10";

  if (chatLink)
    return (
      <div role="status" className={panel}>
        <h3 className="text-2xl">Send it on WhatsApp</h3>
        <p className="mt-3 leading-relaxed text-soft">Your details are ready in a WhatsApp message to us. Press send there, and we will reply to you.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href={chatLink} target="_blank" rel="noopener" className={buttonClass("primary")}>Open WhatsApp</a>
          <button type="button" onClick={() => setChatLink(null)} className={buttonClass("secondary")}>Change details</button>
        </div>
      </div>
    );

  if (sent)
    return (
      <div ref={done} tabIndex={-1} role="status" className={`${panel} outline-none`}>
        <h3 className="text-2xl">{booking ? "Your booking request has been sent" : "Your enquiry has been sent"}</h3>
        <p className="mt-3 leading-relaxed text-soft">Thank you. {booking && "This is a request, not a confirmed booking. "}We have your details and will reply using the {quick ? "phone number" : "phone number or email address"} you gave us.</p>
        <button type="button" onClick={() => { opened.current = Date.now(); setSent(false); }} className={buttonClass("secondary", "mt-6")}>Send another enquiry</button>
      </div>
    );

  const field = (name: keyof EnquiryInput, label: string, control: (p: object) => React.ReactNode, opts: { optional?: boolean; wide?: boolean } = {}) => {
    const error = errors[name]?.message;
    const id = `${idPrefix}enquiry-${name}`;
    return (
      <div className={opts.wide ? (side ? "col-span-2" : "sm:col-span-2") : ""}>
        <label htmlFor={id} className="mb-1.5 block text-[0.9375rem] font-medium text-navy">{label}{opts.optional && <span className="font-normal text-soft"> (optional)</span>}</label>
        {control({ id, className: "field", "aria-invalid": !!error, "aria-describedby": error ? `${id}-error` : undefined, ...register(name) })}
        {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-[#9b2c2c]">{error}</p>}
      </div>
    );
  };

  const trapField = (
    <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
      <label>Website<input ref={trap} type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
    </div>
  );
  const alert = <div role="alert">{failure && <p className="mt-5 rounded-control border border-[#9b2c2c]/40 px-4 py-3 text-[#7d2323]">{failure}</p>}</div>;
  const submitLabel = viaWhatsApp ? "Send on WhatsApp" : isSubmitting ? "Sending" : booking ? "Send booking request" : "Send enquiry";

  if (side)
    return (
      <form aria-label="Booking request" onSubmit={(e) => handleSubmit(send)(e)} noValidate className="relative">
        <div className="grid grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] items-start gap-3 [&_.field]:px-3">
          {field("name", "Name", (p) => <input {...p} type="text" autoComplete="name" placeholder="Your name" />, { wide: true })}
          {field("phone", "Phone number", (p) => <input {...p} type="tel" autoComplete="tel" placeholder="With country code" />, { wide: true })}
          {field("travelDate", "Start date", (p) => <input {...p} type="date" />)}
          {field("travellers", "Travellers", (p) => <input {...p} type="text" inputMode="numeric" placeholder="How many" />)}
        </div>
        {trapField}
        {alert}
        <button type="submit" disabled={isSubmitting} className={buttonClass("primary", "mt-4 min-h-12 w-full")}>{submitLabel}</button>
      </form>
    );

  if (bar)
    return (
      <form aria-label="Quick enquiry" onSubmit={(e) => handleSubmit(send)(e)} noValidate className="relative rounded-card bg-white p-4 text-charcoal shadow-menu sm:p-5">
        <div className="grid grid-cols-2 items-start gap-3 md:grid-cols-4 lg:grid-cols-[1fr_1.15fr_0.8fr_1.1fr_auto] [&_.field]:px-3">
          {field("name", "Name", (p) => <input {...p} type="text" autoComplete="name" placeholder="Your name" />)}
          {field("phone", "Phone number", (p) => <input {...p} type="tel" autoComplete="tel" placeholder="Your number" />)}
          {field("travellers", "Travellers", (p) => <input {...p} type="text" inputMode="numeric" placeholder="How many" />)}
          {field("destination", "Destination", (p) => <select {...p}><option value="">Not sure yet</option>{destinations.map((d) => <option key={d} value={d}>{d}</option>)}</select>)}
          {/* The top margin is the height of a label, so the button lines up with the inputs. */}
          <button type="submit" disabled={isSubmitting} className={buttonClass("primary", "col-span-full whitespace-nowrap max-lg:mt-1 lg:col-span-1 lg:mt-[1.8rem]")}>{submitLabel}</button>
        </div>
        {trapField}
        {alert}
      </form>
    );

  return (
    <form onSubmit={(e) => handleSubmit(send)(e)} noValidate className={`relative ${quick ? "" : "rounded-panel border border-line bg-white p-6 shadow-card sm:p-9"}`}>
      <div className={`grid sm:grid-cols-2 ${quick ? "gap-4" : "gap-5"}`}>
        {field("name", "Full name", (p) => <input {...p} type="text" autoComplete="name" />)}
        {field("phone", "Phone number", (p) => <input {...p} type="tel" autoComplete="tel" placeholder="With country code" />)}
        {!quick && field("email", "Email", (p) => <input {...p} type="email" autoComplete="email" />, { wide: true })}
        {field("destination", "Destination", (p) => <select {...p}><option value="">Not sure yet</option>{destinations.map((d) => <option key={d} value={d}>{d}</option>)}</select>, { wide: quick })}
        {!quick && field("serviceType", "Service", (p) => <select {...p}><option value="">Not sure yet</option>{SERVICES.map((d) => <option key={d} value={d}>{d}</option>)}</select>)}
        {!quick && field("travelDate", "Travel date", (p) => <input {...p} type="date" />, { optional: !booking })}
        {!quick && field("travellers", "Number of travellers", (p) => <input {...p} type="text" inputMode="numeric" />, { optional: !booking })}
        {field("message", "Message", (p) => <textarea {...p} rows={quick ? 2 : 5} placeholder={quick ? "Dates, number of people or any question" : "Places you would like to see, how many days you have, anything we should know"} />, { wide: true, optional: quick })}
      </div>
      {trapField}
      {alert}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button type="submit" disabled={isSubmitting} className={buttonClass("primary")}>{submitLabel}</button>
        {whatsapp && online && <button type="button" onClick={openWhatsApp} className={buttonClass("secondary")}>Continue on WhatsApp</button>}
      </div>
      <p className="mt-5 text-sm leading-relaxed text-soft">We use your details only to reply to your enquiry. See our <Link href="/privacy-policy" className="text-link">privacy policy</Link>.</p>
    </form>
  );
}
