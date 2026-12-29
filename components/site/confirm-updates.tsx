"use client";

import { useRef, useState } from "react";
import Link from "next/link";

type State = "ask" | "sending" | "done" | "old" | "failed";

const WORDS: Record<State, [string, string]> = {
  ask: ["One click left.", "Confirm and new components will reach your inbox."],
  sending: ["One click left.", "Confirm and new components will reach your inbox."],
  done: ["You're in.", "The next email comes when there is something to show."],
  old: ["This link no longer works.", "Ask for a new one under any component."],
  failed: ["That didn't go through.", "Nothing was saved. Try again."],
};

const BUTTON = "mat-ink press mt-7 inline-flex h-10 items-center rounded-[9px] px-4 text-[14.5px] font-medium";

export function ConfirmUpdates() {
  const [state, setState] = useState<State>("ask");
  const busy = useRef(false);
  const [title, line] = WORDS[state];

  async function confirm() {
    if (busy.current) return;
    busy.current = true;
    setState("sending");
    try {
      const answer = await fetch("/api/updates/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: location.hash.slice(1) }),
      });
      setState(answer.ok ? "done" : answer.status === 400 ? "old" : "failed");
    } catch {
      setState("failed");
    }
    busy.current = false;
  }

  return (
    <>
      <div role="status">
        <h1 className="text-[clamp(20px,2.6vw,24px)] font-medium tracking-[-0.03em] text-ink">{title}</h1>
        <p className="mt-2 max-w-[40ch] text-balance text-[14.5px] leading-relaxed text-ink-2">{line}</p>
      </div>
      {state === "done" || state === "old" ? (
        <Link href="/docs" className={BUTTON}>See the components</Link>
      ) : (
        <button type="button" onClick={confirm} aria-disabled={state === "sending"} className={BUTTON}>
          {state === "failed" ? "Try again" : "Confirm"}
        </button>
      )}
    </>
  );
}
