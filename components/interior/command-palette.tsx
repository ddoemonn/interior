"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const SLIDE = { type: "spring", visualDuration: 0.2, bounce: 0 } as const;
const MARK = { duration: 0.12, ease: "linear" } as const;
const INSTANT = { duration: 0 } as const;
const BOUNDARY = /[\s\-_/.:]/;
const ROW = 36;
const GAP = 2;
const PAD = 5;

export type CommandItem = {
  id: string;
  label: string;
  hint?: string;
  keywords?: string;
  shortcut?: string[];
};

export type UseCommandPaletteOptions = {
  items: CommandItem[];
  onSelect: (item: CommandItem) => void;
  onDismiss?: () => void;
};

function scoreOne(text: string, query: string): number {
  const t = text.toLowerCase();
  let cursor = 0;
  let total = 0;
  let streak = 0;

  for (let i = 0; i < query.length; i++) {
    const at = t.indexOf(query[i], cursor);
    if (at < 0) return -1;
    streak = at === cursor && i > 0 ? streak + 1 : 0;
    total += 2 + streak * 4;
    if (at === 0) total += 12;
    else if (BOUNDARY.test(t[at - 1])) total += 8;
    cursor = at + 1;
  }

  return total;
}

function rank(items: CommandItem[], query: string): CommandItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;

  const scored: { item: CommandItem; score: number; order: number }[] = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const direct = scoreOne(item.label, q);
    const aliased = item.keywords ? scoreOne(item.keywords, q) - 3 : -1;
    const best = Math.max(direct, item.keywords ? aliased : -1);
    if (best < 0) continue;
    scored.push({ item, score: best - item.label.length * 0.05, order: i });
  }

  scored.sort((a, b) => b.score - a.score || a.order - b.order);
  return scored.map((s) => s.item);
}

export function useCommandPalette({
  items,
  onSelect,
  onDismiss,
}: UseCommandPaletteOptions) {
  const [query, setQuery] = useState("");
  const [pinned, setPinned] = useState<string | null>(null);

  const listRef = useRef<HTMLUListElement>(null);
  const pointer = useRef({ x: -1, y: -1 });

  const select = useRef(onSelect);
  select.current = onSelect;
  const dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;

  const results = useMemo(() => rank(items, query), [items, query]);

  const activeId = results.some((r) => r.id === pinned)
    ? pinned
    : (results[0]?.id ?? null);
  const activeIndex = results.findIndex((r) => r.id === activeId);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [query]);

  const reveal = (index: number) => {
    const list = listRef.current;
    const row = list?.children[index];
    if (!list || !(row instanceof HTMLElement)) return;
    const top = row.offsetTop - PAD;
    const bottom = row.offsetTop + row.offsetHeight + PAD;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = bottom - list.clientHeight;
    }
  };

  const jump = (index: number) => {
    if (results.length === 0) return;
    const next = Math.max(0, Math.min(results.length - 1, index));
    setPinned(results[next].id);
    reveal(next);
  };

  const move = (delta: number) => {
    if (results.length === 0) return;
    const from = activeIndex < 0 ? 0 : activeIndex;
    jump((from + delta + results.length) % results.length);
  };

  const run = (item?: CommandItem) => {
    const target = item ?? results.find((r) => r.id === activeId);
    if (target) select.current(target);
  };

  const pointerActivate = (id: string, event: React.PointerEvent) => {
    const { x, y } = pointer.current;
    if (event.clientX === x && event.clientY === y) return;
    pointer.current = { x: event.clientX, y: event.clientY };
    if (id !== activeId) setPinned(id);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      move(1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      move(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      jump(0);
    } else if (event.key === "End") {
      event.preventDefault();
      jump(results.length - 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      run();
    } else if (event.key === "Escape") {
      event.preventDefault();
      dismiss.current?.();
    }
  };

  return {
    query,
    setQuery,
    results,
    activeId,
    activeIndex,
    listRef,
    onKeyDown,
    pointerActivate,
    jump,
    move,
    run,
  };
}

export type CommandPaletteProps = {
  items: CommandItem[];
  onSelect: (item: CommandItem) => void;
  onDismiss?: () => void;

  open?: boolean;
  placeholder?: string;
  emptyLabel?: string;
  label?: string;
  maxRows?: number;
  autoFocus?: boolean;
  className?: string;
};

export function CommandPalette({
  items,
  onSelect,
  onDismiss,
  open,
  placeholder = "Search commands",
  emptyLabel = "No command matches",
  label = "Command palette",
  maxRows = 6,
  autoFocus = false,
  className = "",
}: CommandPaletteProps) {
  const uid = useId();
  const reduced = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const liveRef = useRef<HTMLSpanElement>(null);

  const {
    query,
    setQuery,
    results,
    activeId,
    listRef,
    onKeyDown,
    pointerActivate,
    run,
  } = useCommandPalette({ items, onSelect, onDismiss });

  const rows = Math.max(1, Math.min(maxRows, items.length));
  const height = PAD * 2 + rows * ROW + (rows - 1) * GAP;
  const count = results.length;
  const activeIndex = results.findIndex((item) => item.id === activeId);
  const [glides, setGlides] = useState(false);

  useEffect(() => {
    if (autoFocus && open === undefined) inputRef.current?.focus({ preventScroll: true });
  }, [autoFocus, open]);

  useEffect(() => {
    if (open) setQuery("");
  }, [open, setQuery]);

  useEffect(() => {
    const id = setTimeout(() => {
      if (!liveRef.current) return;
      liveRef.current.textContent =
        count === 0
          ? emptyLabel
          : `${count} ${count === 1 ? "command" : "commands"} available`;
    }, 400);
    return () => clearTimeout(id);
  }, [count, emptyLabel]);

  const overlaid = open !== undefined;

  const surface = (
    <div
      ref={panelRef}
      className={`overflow-hidden rounded-[20px] border border-black/[0.06] dark:border-transparent bg-white p-2 dark:bg-[#151515] ${
        overlaid
          ? "w-full max-w-[540px] shadow-[0_2px_6px_rgba(0,0,0,0.08),0_16px_32px_-8px_rgba(0,0,0,0.2)] dark:shadow-[0_0_24px_4px_rgba(0,0,0,0.7),0_20px_40px_-8px_rgba(0,0,0,0.8)]"
          : ""
      } ${className}`}
    >
      <div className="flex h-11 items-center gap-2.5 px-2.5 pb-1">
        <svg
          viewBox="0 0 16 16"
          className="size-[14px] shrink-0 text-neutral-500 dark:text-neutral-400"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          aria-hidden
        >
          <circle cx="7" cy="7" r="4.25" />
          <path d="M10.2 10.2 13.5 13.5" />
        </svg>
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label={label}
          aria-expanded
          aria-controls={`${uid}-list`}
          aria-autocomplete="list"
          aria-activedescendant={activeId ? `${uid}-${activeId}` : undefined}
          autoComplete="off"
          spellCheck={false}
          value={query}
          placeholder={placeholder}
          onChange={(e) => {
            setGlides(false);
            setQuery(e.target.value);
          }}
          onKeyDown={(e) => {
            setGlides(false);
            onKeyDown(e);
          }}
          className="h-full min-w-0 flex-1 bg-transparent text-[13.5px] text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-neutral-100 dark:placeholder:text-neutral-500"
        />
        <span className="inline-grid h-[22px] shrink-0 items-center justify-items-center rounded-full bg-neutral-900/[0.08] px-2 text-[11.5px] font-medium tabular-nums text-neutral-600 dark:bg-white/[0.12] dark:text-neutral-300">
          <span aria-hidden className="invisible col-start-1 row-start-1">
            {String(items.length).replace(/\d/g, "0")}
          </span>
          <span className="col-start-1 row-start-1">{count}</span>
        </span>
      </div>
      <div
        className="relative -mx-2"
        style={{ height }}
      >
        <ul
          ref={listRef}
          id={`${uid}-list`}
          role="listbox"
          aria-label={label}
          onMouseDown={(e) => e.preventDefault()}
          className="absolute inset-0 flex flex-col gap-[2px] overflow-y-auto overscroll-contain px-2 py-[5px] [scrollbar-gutter:stable]"
        >
          <motion.li
            role="presentation"
            aria-hidden
            initial={false}
            animate={{ y: Math.max(0, activeIndex) * (ROW + GAP), opacity: activeIndex < 0 ? 0 : 1 }}
            transition={{ y: glides && !reduced ? SLIDE : INSTANT, opacity: INSTANT }}
            className="pointer-events-none absolute inset-x-2 top-[5px] h-9 rounded-[9px] bg-neutral-900/[0.06] dark:bg-white/[0.07]"
          />
          {results.map((item) => {
            const active = item.id === activeId;
            return (
              <motion.li
                key={item.id}
                id={`${uid}-${item.id}`}
                role="option"
                aria-selected={active}
                onPointerMove={(e) => {
                  if (!active) setGlides(true);
                  pointerActivate(item.id, e);
                }}
                onClick={() => run(item)}
                className="relative flex h-9 shrink-0 cursor-default items-center rounded-[9px] px-2.5"
              >
                <span className="relative flex min-w-0 flex-1 items-center gap-2.5">
                  <span className="truncate text-[13px] font-medium text-neutral-900 dark:text-neutral-100">
                    {item.label}
                  </span>

                  {item.hint ? (
                    <span className="hidden shrink-0 text-[12px] text-neutral-500 sm:inline dark:text-neutral-400">
                      {item.hint}
                    </span>
                  ) : null}

                  {item.shortcut ? (
                    <span className="ml-auto flex shrink-0 items-center gap-1">
                      {item.shortcut.map((key) => (
                        <span
                          key={key}
                          className="flex h-[18px] min-w-[18px] items-center justify-center rounded-[5px] bg-black/[0.07] dark:bg-white/[0.07] px-1 tabular-nums text-[9.5px] tabular-nums text-neutral-500 dark:text-neutral-400"
                        >
                          {key}
                        </span>
                      ))}
                    </span>
                  ) : null}

                  <motion.span
                    aria-hidden
                    initial={false}
                    animate={{ opacity: active ? 1 : 0 }}
                    transition={reduced ? INSTANT : MARK}
                    className={`${item.shortcut ? "" : "ml-auto"} grid h-[20px] min-w-[20px] shrink-0 place-items-center rounded-[6px] bg-black/[0.07] dark:bg-white/[0.07] px-1 text-neutral-700 dark:text-neutral-200`}
                  >
                    <svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12.5 3.5v4a2 2 0 0 1-2 2h-7M6 7 3.5 9.5 6 12" />
                    </svg>
                  </motion.span>
                </span>
              </motion.li>
            );
          })}
        </ul>

        {count === 0 ? (
          <p
            className="pointer-events-none absolute inset-0 flex items-center justify-center px-3 text-center text-[12.5px] text-neutral-500 dark:text-neutral-400"
          >
            {emptyLabel}
          </p>
        ) : null}
      </div>
      <div
        aria-hidden
        className="flex h-9 items-center gap-3 px-2.5 pt-1 text-[11.5px] text-neutral-500 dark:text-neutral-400"
      >
        {[
          { keys: ["↑", "↓"], text: "move" },
          { keys: ["↵"], text: "open" },
          { keys: ["esc"], text: "close" },
        ].map((hint) => (
          <span key={hint.text} className="inline-flex items-center gap-1.5">
            {hint.keys.map((key) => (
              <span
                key={key}
                className="grid h-[18px] min-w-[18px] place-items-center rounded-[5px] bg-black/[0.07] dark:bg-white/[0.07] px-1 text-[10.5px] font-medium text-neutral-700 dark:text-neutral-200"
              >
                {key}
              </span>
            ))}
            {hint.text}
          </span>
        ))}
      </div>
      <span ref={liveRef} role="status" aria-live="polite" className="sr-only" />
    </div>
  );

  if (!overlaid) return surface;
  return (
    <PaletteLayer
      open={open}
      onDismiss={onDismiss}
      reduced={Boolean(reduced)}
      panelRef={panelRef}
      inputRef={inputRef}
      label={label}
    >
      {surface}
    </PaletteLayer>
  );
}

const PANEL = { type: "spring", visualDuration: 0.34, bounce: 0 } as const;

function PaletteLayer({
  open,
  onDismiss,
  reduced,
  panelRef,
  inputRef,
  label,
  children,
}: {
  open: boolean;
  onDismiss?: () => void;
  reduced: boolean;
  panelRef: React.RefObject<HTMLDivElement | null>;
  inputRef: React.RefObject<HTMLInputElement | null>;
  label: string;
  children: React.ReactNode;
}) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  const downedOutside = useRef(false);
  const leave = useRef(onDismiss);
  leave.current = onDismiss;

  useEffect(() => setHost(document.body), []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      leave.current?.();
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    const padding = root.style.paddingRight;
    const gutter = window.innerWidth - root.clientWidth;
    const base = Number.parseFloat(window.getComputedStyle(root).paddingRight);
    root.style.overflow = "hidden";
    if (gutter > 0) root.style.paddingRight = `${(Number.isFinite(base) ? base : 0) + gutter}px`;
    return () => {
      root.style.overflow = overflow;
      root.style.paddingRight = padding;
    };
  }, [open]);

  useEffect(() => {
    if (!open || !host) return;
    const previous =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    inputRef.current?.focus({ preventScroll: true });
    return () => {
      if (previous && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, [open, host, inputRef]);

  const onTrap = (event: React.KeyboardEvent) => {
    if (event.key !== "Tab") return;
    const panel = panelRef.current;
    if (!panel) return;
    const items = Array.from(
      panel.querySelectorAll<HTMLElement>(
        "input:not([disabled]), button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])",
      ),
    ).filter((el) => el.getClientRects().length > 0);
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (!first || !last) {
      event.preventDefault();
      return;
    }
    if (event.shiftKey && (active === first || !panel.contains(active))) {
      event.preventDefault();
      last.focus({ preventScroll: true });
    } else if (!event.shiftKey && (active === last || !panel.contains(active))) {
      event.preventDefault();
      first.focus({ preventScroll: true });
    }
  };

  if (!host) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          key="palette-layer"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial="closed"
          animate="open"
          exit="gone"
          variants={{ closed: {}, open: {}, gone: {} }}
          onPointerDown={(event) => {
            const panel = panelRef.current;
            downedOutside.current = !panel?.contains(event.target as Node);
          }}
          onClick={(event) => {
            const panel = panelRef.current;
            if (panel?.contains(event.target as Node)) return;
            if (!downedOutside.current) return;
            downedOutside.current = false;
            leave.current?.();
          }}
        >
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-neutral-900/40 dark:bg-black/65"
            variants={{
              closed: { opacity: 0 },
              open: {
                opacity: 1,
                transition: reduced
                  ? { duration: 0 }
                  : { duration: 0.15, ease: "linear" },
              },
              gone: {
                opacity: 0,
                transition: reduced
                  ? { duration: 0 }
                  : { duration: 0.12, ease: "linear" },
              },
            }}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={label}
            onKeyDown={onTrap}
            className="relative flex w-full justify-center"
            variants={{
              closed: reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 },
              open: {
                opacity: 1,
                scale: 1,
                y: 0,
                transition: reduced
                  ? { duration: 0 }
                  : { ...PANEL, opacity: { duration: 0.11, ease: "linear" } },
              },
              gone: reduced
                ? { opacity: 0, transition: { duration: 0 } }
                : {
                    opacity: 0,
                    scale: 0.98,
                    y: 6,
                    transition: { duration: 0.12, ease: "linear" },
                  },
            }}
          >
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    host,
  );
}
