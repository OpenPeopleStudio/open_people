"use client";

import { useEffect, useState, type FormEvent } from "react";

type Stage = {
  id: number;
  title: string;
  brief: string;
  prompt: string;
  hint: string;
};

type Line = {
  from: "visitor" | "duty" | "ops";
  text: string;
  at: string;
};

type ChannelState = {
  completed: number;
  vault: boolean;
  stage: Stage | null;
  shards: { n: number; text: string }[];
  rewards: string[];
  lines: Line[];
};

export function ClearancePlay() {
  const [state, setState] = useState<ChannelState | null>(null);
  const [answer, setAnswer] = useState("");
  const [message, setMessage] = useState("");
  const [note, setNote] = useState<string | null>(null);

  async function refresh() {
    const res = await fetch("/api/lantern/channel").catch(() => null);
    if (!res?.ok) return;
    const data = (await res.json()) as ChannelState & { ok?: boolean };
    setState(data);
  }

  useEffect(() => {
    const timer = window.setInterval(() => {
      void refresh();
    }, 2500);
    const start = window.setTimeout(() => {
      void refresh();
    }, 0);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(start);
    };
  }, []);

  async function post(body: Record<string, string>) {
    const res = await fetch("/api/lantern", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }).catch(() => null);
    const data = res ? ((await res.json()) as { reply?: string; reward?: string; error?: string }) : null;
    if (data?.reply) setNote(data.reward ? `${data.reply} Reward: ${data.reward}` : data.reply);
    else if (data?.error) setNote(data.error);
    await refresh();
  }

  async function onAnswer(event: FormEvent) {
    event.preventDefault();
    await post({ action: "play", answer });
    setAnswer("");
  }

  async function onTalk(event: FormEvent) {
    event.preventDefault();
    await post({ action: "talk", message });
    setMessage("");
  }

  if (!state) {
    return <p className="ops-lede">Opening the clearance floor…</p>;
  }

  return (
    <div className="ops-play">
      <section className="ops-card">
        <p className="ops-kicker">Clearance {Math.min(state.completed + 1, 5)} of 5</p>
        {state.vault ? (
          <>
            <h2 className="ops-title">Vault open</h2>
            <p className="ops-lede">The secrets are yours. The channel stays open if you want to keep talking.</p>
            <p className="ops-foot">
              <a className="ops-link" href="/internal/vault">
                Open the vault
              </a>
            </p>
          </>
        ) : (
          <>
            <h2 className="ops-title">{state.stage?.title}</h2>
            <p className="ops-lede">{state.stage?.brief}</p>
            <p className="ops-lede">{state.stage?.prompt}</p>
            {state.shards.length > 0 ? (
              <ul className="ops-shards">
                {state.shards.map((shard) => (
                  <li key={shard.n} className="ops-mono">
                    Shard {shard.n}: {shard.text}
                  </li>
                ))}
              </ul>
            ) : null}
            {state.stage?.id === 4 ? (
              <p className="ops-note">Use the duty channel below. A short line clears this door.</p>
            ) : (
              <form onSubmit={onAnswer}>
                <label className="ops-label">
                  Your move
                  <input
                    className="ops-input"
                    value={answer}
                    onChange={(event) => setAnswer(event.target.value)}
                    autoComplete="off"
                  />
                </label>
                <button className="ops-button" type="submit">
                  Try the door
                </button>
              </form>
            )}
            <button
              className="ops-button ops-button-quiet"
              type="button"
              onClick={() => void post({ action: "hint" })}
            >
              Ask for a hint
            </button>
          </>
        )}
        {note ? <p className="ops-note">{note}</p> : null}
        {state.rewards.length > 0 ? (
          <div className="ops-rewards">
            <p className="ops-kicker">Earned secrets</p>
            {state.rewards.map((reward) => (
              <p key={reward} className="ops-mono">
                {reward}
              </p>
            ))}
          </div>
        ) : null}
      </section>

      <section className="ops-card">
        <p className="ops-kicker">Duty channel</p>
        <div className="ops-channel">
          {state.lines.length === 0 ? (
            <p className="ops-lede">The duty officer is on the line. Say anything.</p>
          ) : (
            state.lines.map((line) => (
              <p key={`${line.at}-${line.from}-${line.text}`} className={`ops-line ops-line-${line.from}`}>
                <span>{line.from === "ops" ? "duty officer" : line.from}</span>
                {line.text}
              </p>
            ))
          )}
        </div>
        <form onSubmit={onTalk}>
          <label className="ops-label">
            Message
            <input
              className="ops-input"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              autoComplete="off"
            />
          </label>
          <button className="ops-button" type="submit">
            Send
          </button>
        </form>
      </section>
    </div>
  );
}
