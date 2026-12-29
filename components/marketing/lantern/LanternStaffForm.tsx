"use client";

import { useState, type FormEvent } from "react";

export function LanternStaffForm() {
  const [note, setNote] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const form = new FormData(event.currentTarget as HTMLFormElement);
    await fetch("/api/lantern", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        action: "cred",
        username: String(form.get("username") ?? ""),
        password: String(form.get("password") ?? ""),
      }),
    }).catch(() => undefined);
    setNote("No staff door here. The public record is on the rest of the site.");
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 grid gap-4">
      <label className="grid gap-2">
        <span className="desk-kicker">Staff name</span>
        <input className="ask-field" name="username" autoComplete="off" />
      </label>
      <label className="grid gap-2">
        <span className="desk-kicker">Staff phrase</span>
        <input className="ask-field" name="password" type="password" autoComplete="off" />
      </label>
      <button type="submit" className="desk-nav-link w-fit">
        Try the door
      </button>
      {note ? <p className="text-sm text-[var(--ink-2)]">{note}</p> : null}
    </form>
  );
}
