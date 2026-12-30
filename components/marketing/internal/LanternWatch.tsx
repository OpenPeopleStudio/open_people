"use client";

import { useEffect, useState, type FormEvent } from "react";

type Visit = {
  visitId: string;
  verdict: string;
  events: number;
  lastPath: string;
  lastAt: string;
  userAgent?: string;
};

type EventRow = {
  kind: string;
  path: string;
  detail?: string;
  at: string;
};

type Line = {
  from: string;
  text: string;
  at: string;
};

export function LanternWatch() {
  const [token, setToken] = useState("");
  const [ready, setReady] = useState(false);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [visitId, setVisitId] = useState<string | null>(null);
  const [events, setEvents] = useState<EventRow[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [message, setMessage] = useState("");
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    const saved = window.sessionStorage.getItem("lantern-watch-token");
    if (!saved) return;
    const start = window.setTimeout(() => {
      setToken(saved);
      setReady(true);
    }, 0);
    return () => window.clearTimeout(start);
  }, []);

  async function load(selected = visitId) {
    if (!token) return;
    const url = selected ? `/api/lantern/watch?visit=${encodeURIComponent(selected)}` : "/api/lantern/watch";
    const res = await fetch(url, { headers: { authorization: `Bearer ${token}` } }).catch(() => null);
    if (!res?.ok) {
      setNote(res?.status === 401 ? "Token rejected." : "Watch is unavailable.");
      return;
    }
    const data = (await res.json()) as { visits?: Visit[]; events?: EventRow[]; lines?: Line[] };
    setVisits(data.visits ?? []);
    if (selected) {
      setEvents(data.events ?? []);
      setLines(data.lines ?? []);
    }
    setNote(null);
  }

  useEffect(() => {
    if (!ready) return;
    const timer = window.setInterval(() => {
      void load();
    }, 2500);
    const start = window.setTimeout(() => {
      void load();
    }, 0);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
    // Polling closes over the latest token and visit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, token, visitId]);

  function onUnlock(event: FormEvent) {
    event.preventDefault();
    window.sessionStorage.setItem("lantern-watch-token", token);
    setReady(true);
  }

  async function onReply(event: FormEvent) {
    event.preventDefault();
    if (!visitId) return;
    const res = await fetch("/api/lantern/watch", {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ visitId, message }),
    }).catch(() => null);
    if (!res?.ok) {
      setNote("Reply did not send.");
      return;
    }
    setMessage("");
    await load(visitId);
  }

  if (!ready) {
    return (
      <form onSubmit={onUnlock} className="ops-card">
        <label className="ops-label">
          Watch token
          <input
            className="ops-input"
            type="password"
            value={token}
            onChange={(event) => setToken(event.target.value)}
            autoComplete="off"
          />
        </label>
        <button className="ops-button" type="submit">
          Open watch
        </button>
      </form>
    );
  }

  return (
    <div className="ops-watch">
      <aside className="ops-card">
        <p className="ops-kicker">Visits</p>
        {visits.map((visit) => (
          <button
            key={visit.visitId}
            type="button"
            className={`ops-visit${visit.visitId === visitId ? " is-on" : ""}`}
            onClick={() => setVisitId(visit.visitId)}
          >
            <strong>{visit.verdict}</strong>
            <span>{visit.lastPath}</span>
            <span>{visit.events} events</span>
          </button>
        ))}
      </aside>
      <section className="ops-card">
        <p className="ops-kicker">Play</p>
        {visitId ? (
          <>
            <div className="ops-channel">
              {lines.map((line) => (
                <p key={`${line.at}-${line.from}-${line.text}`} className={`ops-line ops-line-${line.from}`}>
                  <span>{line.from}</span>
                  {line.text}
                </p>
              ))}
            </div>
            <form onSubmit={onReply}>
              <label className="ops-label">
                Reply as duty officer
                <input
                  className="ops-input"
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                />
              </label>
              <button className="ops-button" type="submit">
                Send into the game
              </button>
            </form>
            <ol className="ops-events">
              {events.map((event) => (
                <li key={`${event.at}-${event.kind}-${event.path}`}>
                  {event.at} · {event.kind} · {event.path}
                  {event.detail ? ` · ${event.detail}` : ""}
                </li>
              ))}
            </ol>
          </>
        ) : (
          <p className="ops-lede">Pick a visit to watch the game.</p>
        )}
        {note ? <p className="ops-note">{note}</p> : null}
      </section>
    </div>
  );
}
