"use client";

import { useActionState } from "react";
import { changePassword, login } from "@/actions/auth";
import { buttonClass } from "../ui/button";

const Input = ({ name, label, type, autoComplete }: { name: string; label: string; type: string; autoComplete: string }) => (
  <div><label htmlFor={name} className="mb-1.5 block font-medium text-navy">{label}</label><input id={name} name={name} type={type} autoComplete={autoComplete} required className="field" /></div>
);

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="space-y-5">
      <Input name="email" label="Email" type="email" autoComplete="username" />
      <Input name="password" label="Password" type="password" autoComplete="current-password" />
      <div role="alert">{state?.error && <p className="text-[#9b2c2c]">{state.error}</p>}</div>
      <button type="submit" disabled={pending} className={buttonClass("primary", "w-full")}>{pending ? "Signing in" : "Sign in"}</button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, null);
  return (
    <form action={action} className="max-w-md space-y-5 rounded-card border border-line bg-white p-5 sm:p-7">
      <Input name="current" label="Current password" type="password" autoComplete="current-password" />
      <Input name="next" label="New password" type="password" autoComplete="new-password" />
      <Input name="confirm" label="Repeat new password" type="password" autoComplete="new-password" />
      <p role="status" className={state?.error ? "text-[#9b2c2c]" : "text-soft"}>{state?.error ?? state?.done}</p>
      <button type="submit" disabled={pending} className={buttonClass("primary")}>{pending ? "Changing password" : "Change password"}</button>
    </form>
  );
}
