"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function InternalLogin() {
  const router = useRouter();
  const [fails, setFails] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const recovery = fails >= 2;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const res = await fetch("/api/lantern", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        action: recovery ? "recover" : "cred",
        username: String(form.get("username") ?? ""),
        password: String(form.get("password") ?? form.get("phrase") ?? ""),
      }),
    }).catch(() => null);

    if (recovery && res?.ok) {
      router.push("/internal/console");
      return;
    }

    const nextFails = fails + 1;
    setFails(nextFails);
    setNote(
      nextFails >= 2
        ? "Directory login is unavailable. Use the recovery console."
        : "Invalid username or password.",
    );
  }

  return (
    <form onSubmit={onSubmit} className="ops-card">
      {recovery ? (
        <>
          <label className="ops-label">
            Operator id
            <input className="ops-input" name="username" autoComplete="username" />
          </label>
          <label className="ops-label">
            Recovery phrase
            <input className="ops-input" name="phrase" type="password" autoComplete="off" />
          </label>
          <button className="ops-button" type="submit">
            Open recovery console
          </button>
        </>
      ) : (
        <>
          <label className="ops-label">
            Username
            <input className="ops-input" name="username" autoComplete="username" />
          </label>
          <label className="ops-label">
            Password
            <input className="ops-input" name="password" type="password" autoComplete="current-password" />
          </label>
          <button className="ops-button" type="submit">
            Sign in
          </button>
        </>
      )}
      {note ? <p className="ops-note">{note}</p> : null}
    </form>
  );
}
