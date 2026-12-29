"use client";

import { useState, type FormEvent } from "react";

export function LanternPurposeForm() {
  const [purpose, setPurpose] = useState("");
  const [note, setNote] = useState<string | null>(null);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setNote(null);
    const res = await fetch("/api/lantern", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "purpose", purpose }),
    });
    if (!res.ok) {
      setNote("The lantern did not take that. Try a short line.");
      return;
    }
    setNote("Noted. The public record is still on the rest of the site.");
    setPurpose("");
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 grid gap-4">
      <label className="grid gap-2">
        <span className="desk-kicker">What brought you here?</span>
        <input
          className="ask-field"
          value={purpose}
          onChange={(event) => setPurpose(event.target.value)}
          maxLength={240}
          placeholder="Read, play, collect, scan…"
        />
      </label>
      <button type="submit" className="desk-nav-link w-fit">
        Leave a line
      </button>
      {note ? <p className="text-sm text-[var(--ink-2)]">{note}</p> : null}
    </form>
  );
}
