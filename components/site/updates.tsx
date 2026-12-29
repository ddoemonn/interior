"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CheckIcon, XIcon } from "@phosphor-icons/react";

export const COPIED = "interior:copied";
const KEY = "interior-updates";
const STAY = 20;
const OPEN = { type: "spring", stiffness: 520, damping: 34, mass: 0.6 } as const;
const CLOSE = { duration: 0.12, ease: [0.4, 0, 1, 1] } as const;
const STILL = { duration: 0 } as const;

type State = "idle" | "sending" | "sent" | "bad" | "failed";

const LINE: Record<State, string> = {
  idle: "Once a month at most. Leave whenever you like.",
  sending: "Once a month at most. Leave whenever you like.",
  sent: "Check your inbox and open the link to finish.",
  bad: "That address doesn't look right.",
  failed: "That didn't go through. Try again.",
};

let holding = false;

function seen() {
  try {
    return localStorage.getItem(KEY) === "joined" || sessionStorage.getItem(KEY) !== null;
  } catch {
    return true;
  }
}

function holdVisit() {
  if (holding || !navigator.locks) return;
  holding = true;
  navigator.locks.request(KEY, { mode: "shared" }, () => new Promise<void>(() => {})).catch(() => {
    holding = false;
  });
}

async function seenInAnotherTab() {
  try {
    const { held } = await navigator.locks.query();
    return held?.some((lock) => lock.name === KEY) ?? false;
  } catch {
    return false;
  }
}

function remember(value: "seen" | "joined") {
  try {
    if (value === "joined") localStorage.setItem(KEY, value);
    else sessionStorage.setItem(KEY, value);
  } catch {}
  holdVisit();
}

function taken() {
  const note = document.getElementById("updates")?.getBoundingClientRect();
  const noteShown = note !== undefined && note.top < window.innerHeight && note.bottom > 0;
  const typing = document.activeElement?.matches("input, textarea") ?? false;
  return noteShown || typing || document.querySelector('[role="dialog"], [role="menu"]') !== null;
}

export function UpdatesForm({ focus = false }: { focus?: boolean }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
  const input = useRef<HTMLInputElement>(null);
  const busy = useRef(false);
  const wrong = state === "bad" || state === "failed";

  useEffect(() => {
    if (focus) input.current?.focus({ preventScroll: true });
  }, [focus]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || state === "sent") return;
    const company = new FormData(event.currentTarget).get("company");
    if (!/^\S+@\S+\.\S{2,}$/.test(email.trim())) {
      setState("bad");
      input.current?.focus();
      return;
    }
    busy.current = true;
    setState("sending");
    try {
      const answer = await fetch("/api/updates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, company }),
      });
      setState(answer.ok ? "sent" : answer.status === 400 ? "bad" : "failed");
      if (answer.ok) remember("joined");
    } catch {
      setState("failed");
    }
    busy.current = false;
  }

  return (
    <form noValidate onSubmit={submit}>
      <div className="flex gap-2">
        <input
          ref={input}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          aria-label="Email"
          aria-invalid={state === "bad"}
          aria-describedby={`${id}-line`}
          readOnly={state === "sending" || state === "sent"}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (wrong) setState("idle");
          }}
          className={`h-10 min-w-0 flex-1 rounded-[10px] border bg-white px-3 text-[16px] text-ink dark:bg-white/[0.05] outline-none transition-[background-color,border-color,box-shadow] duration-150 placeholder:text-ink-3 focus:border-[var(--accent)] focus-visible:outline-none sm:text-[13px] ${
            state === "bad" ? "border-[var(--flag)]" : "border-black/[0.06] dark:border-transparent"
          }`}
        />
        <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="absolute hidden" />
        <button
          type="submit"
          aria-disabled={state === "sending" || state === "sent"}
          className="mat-ink press grid h-10 shrink-0 place-items-center rounded-[9px] px-4 text-[13px] font-medium"
        >
          <span className="col-start-1 row-start-1 transition-opacity duration-150" style={{ opacity: state === "sending" ? 0.5 : state === "sent" ? 0 : 1 }}>
            Email me
          </span>
          <span aria-hidden className="col-start-1 row-start-1 transition-opacity duration-150" style={{ opacity: state === "sent" ? 1 : 0 }}>
            <CheckIcon size={14} weight="bold" />
          </span>
        </button>
      </div>
      <p
        id={`${id}-line`}
        role="status"
        className="mt-2 min-h-[18px] text-[11.5px] leading-[18px]"
        style={{ color: wrong ? "var(--flag)" : state === "sent" ? "var(--ink)" : "var(--ink-2)" }}
      >
        {LINE[state]}
      </p>
    </form>
  );
}

export function UpdatesNote() {
  return (
    <section aria-labelledby="updates" className="docs-card mt-12 grid grid-cols-[minmax(0,1fr)] items-center gap-x-8 gap-y-4 rounded-[20px] p-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
      <div>
        <h2 id="updates" className="text-[15px] font-medium tracking-[-0.01em] text-ink">Get the next ones by email</h2>
        <p className="mt-1 max-w-[34ch] text-[13.5px] leading-relaxed text-ink-2">New components as they land.</p>
      </div>
      <UpdatesForm />
    </section>
  );
}

export function Updates() {
  const [open, setOpen] = useState<"button" | "auto" | null>(null);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const reduced = useReducedMotion() === true;
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const opened = useRef(false);
  const headingId = useId();

  useEffect(() => {
    setHost(document.body);
  }, []);

  useEffect(() => {
    let left = STAY;
    let gone = false;
    const show = async () => {
      const elsewhere = await seenInAnotherTab();
      if (gone || seen() || opened.current || taken()) return;
      remember("seen");
      if (!elsewhere) setOpen("auto");
    };
    const clock = setInterval(() => {
      if (seen()) holdVisit();
      else if (document.visibilityState === "visible" && --left <= 0) void show();
    }, 1000);
    const onCopy = () => {
      left = Math.min(left, 2);
    };
    window.addEventListener(COPIED, onCopy);
    return () => {
      gone = true;
      clearInterval(clock);
      window.removeEventListener(COPIED, onCopy);
    };
  }, []);

  useEffect(() => {
    opened.current = open !== null;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(null);
      if (open === "button") trigger.current?.focus();
    };
    const onDown = (event: PointerEvent) => {
      if (open === "button" && !root.current?.contains(event.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  function close() {
    setOpen(null);
    if (open === "button") trigger.current?.focus();
  }

  const card = (at: "button" | "auto") => (
    <motion.section
      key={at}
      aria-labelledby={headingId}
      initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduced ? { opacity: 0, transition: STILL } : { opacity: 0, scale: 0.98, transition: CLOSE }}
      transition={reduced ? STILL : OPEN}
      style={{ transformOrigin: at === "button" ? "top right" : "bottom right" }}
      className={`mat-float z-40 rounded-[14px] p-4 ${
        at === "button"
          ? "absolute right-0 top-[calc(100%+8px)] w-[340px]"
          : "fixed inset-x-4 bottom-4 sm:left-auto sm:w-[340px]"
      }`}
    >
      <button
        type="button"
        aria-label="Close"
        onClick={close}
        className="press absolute right-2 top-2 grid size-8 place-items-center rounded-[8px] text-ink-3 transition-colors duration-150 hover:text-ink focus-visible:shadow-[inset_0_0_0_1px_var(--accent)] focus-visible:outline-none"
      >
        <XIcon size={13} weight="bold" aria-hidden />
      </button>
      <h2 id={headingId} className="pr-8 text-[15px] font-medium tracking-[-0.01em] text-ink">
        Get the next ones by email
      </h2>
      <p className="mb-3.5 mt-1 text-[13.5px] leading-relaxed text-ink-2">New components as they land.</p>
      <UpdatesForm focus={at === "button"} />
    </motion.section>
  );

  return (
    <div ref={root} className="relative hidden sm:block">
      <button
        ref={trigger}
        type="button"
        aria-expanded={open === "button"}
        onClick={() => setOpen((now) => (now === "button" ? null : "button"))}
        className="mat-cap press flex h-7 items-center rounded-[7px] px-2.5 text-[11.5px] text-ink-3 hover:text-ink-2"
      >
        Updates
      </button>
      <AnimatePresence>
        {open === "button" ? card("button") : null}
      </AnimatePresence>
      {host ? createPortal(<AnimatePresence>{open === "auto" ? card("auto") : null}</AnimatePresence>, host) : null}
    </div>
  );
}
