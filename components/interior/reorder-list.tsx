"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Reorder, useReducedMotion } from "motion/react";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

const CELL = { type: "spring", visualDuration: 0.3, bounce: 0 } as const;
const INSTANT = { duration: 0 } as const;

const moveItem = <T,>(list: readonly T[], from: number, to: number): T[] => {
  const next = [...list];
  const [taken] = next.splice(from, 1);
  next.splice(to, 0, taken);
  return next;
};

export type UseReorderListOptions<T> = {
  items: readonly T[];
  getId: (item: T) => string;
  getLabel: (item: T) => string;
  onReorder: (next: T[]) => void;
  onCommit?: (next: T[]) => void;
  disabled?: boolean;
};

export function useReorderList<T>({
  items,
  getId,
  getLabel,
  onReorder,
  onCommit,
  disabled = false,
}: UseReorderListOptions<T>) {
  const [grabbed, setGrabbed] = useState<string | null>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [spoken, setSpoken] = useState("");

  const emit = useRef(onReorder);
  emit.current = onReorder;
  const settle = useRef(onCommit);
  settle.current = onCommit;
  const live = useRef(items);
  live.current = items;
  const snapshot = useRef<readonly T[] | null>(null);

  const indexOf = useCallback(
    (id: string) => live.current.findIndex((item) => getId(item) === id),
    [getId],
  );

  const grab = useCallback(
    (id: string) => {
      snapshot.current = live.current;
      setGrabbed(id);
      const at = indexOf(id);
      const item = live.current[at];
      setSpoken(
        `${getLabel(item)} grabbed, position ${at + 1} of ${live.current.length}.`,
      );
    },
    [getLabel, indexOf],
  );

  const drop = useCallback(
    (id: string) => {
      snapshot.current = null;
      setGrabbed(null);
      const at = indexOf(id);
      const item = live.current[at];
      setSpoken(`${getLabel(item)} dropped at position ${at + 1}.`);
      settle.current?.([...live.current]);
    },
    [getLabel, indexOf],
  );

  const abandon = useCallback((restore: boolean) => {
    if (restore && snapshot.current) emit.current([...snapshot.current]);
    if (restore) {
      snapshot.current = null;
      setSpoken("Reorder cancelled, original order restored.");
    }
    window.dispatchEvent(new PointerEvent("pointercancel", { isPrimary: true }));
  }, []);

  useEffect(() => {
    if (dragging === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") abandon(true);
    };
    const leave = () => abandon(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("blur", leave);
    document.addEventListener("visibilitychange", leave);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("blur", leave);
      document.removeEventListener("visibilitychange", leave);
    };
  }, [dragging, abandon]);

  const cancel = useCallback(() => {
    if (snapshot.current) emit.current([...snapshot.current]);
    snapshot.current = null;
    setGrabbed(null);
    setSpoken("Reorder cancelled, original order restored.");
  }, []);

  const step = useCallback(
    (id: string, delta: -1 | 1) => {
      const from = indexOf(id);
      const to = from + delta;
      if (from < 0 || to < 0 || to >= live.current.length) return;
      const next = moveItem(live.current, from, to);
      emit.current(next);
      const item = next[to];
      setSpoken(
        `${getLabel(item)}, position ${to + 1} of ${next.length}.`,
      );
      if (snapshot.current === null) settle.current?.(next);
    },
    [getLabel, indexOf],
  );

  const rowKeyDown = useCallback(
    (id: string) => (event: React.KeyboardEvent<HTMLElement>) => {
      if (disabled || event.target !== event.currentTarget) return;
      const held = grabbed === id;
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        if (held) drop(id);
        else grab(id);
        return;
      }
      if ((event.key === "ArrowUp" || event.key === "ArrowDown") && held) {
        event.preventDefault();
        step(id, event.key === "ArrowUp" ? -1 : 1);
        return;
      }
      if (event.key === "Escape" && held) {
        event.preventDefault();
        cancel();
      }
    },
    [disabled, grabbed, grab, drop, step, cancel],
  );

  const onDragStart = useCallback(
    (id: string) => {
      snapshot.current = live.current;
      setDragging(id);
    },
    [],
  );

  const onDragEnd = useCallback(
    (id: string) => {
      const kept = snapshot.current !== null;
      snapshot.current = null;
      setDragging(null);
      if (!kept) return;
      const at = indexOf(id);
      const item = live.current[at];
      setSpoken(`${getLabel(item)} dropped at position ${at + 1}.`);
      settle.current?.([...live.current]);
    },
    [getLabel, indexOf],
  );

  return {
    grabbed,
    dragging,
    spoken,
    grab,
    drop,
    cancel,
    step,
    rowKeyDown,
    onDragStart,
    onDragEnd,
  };
}

export type ReorderListProps<T> = UseReorderListOptions<T> & {
  children: (item: T) => React.ReactNode;
  label: string;
  className?: string;
};

const GRIP = (
  <svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor" aria-hidden>
    <circle cx="2.5" cy="2.5" r="1.2" />
    <circle cx="7.5" cy="2.5" r="1.2" />
    <circle cx="2.5" cy="7" r="1.2" />
    <circle cx="7.5" cy="7" r="1.2" />
    <circle cx="2.5" cy="11.5" r="1.2" />
    <circle cx="7.5" cy="11.5" r="1.2" />
  </svg>
);

export function ReorderList<T>({
  children,
  label,
  className = "",
  ...options
}: ReorderListProps<T>) {
  const { items, getId, getLabel, onReorder, disabled = false } = options;
  const list = useReorderList(options);
  const reduced = useReducedMotion() === true;
  const hintId = useId();
  const boxRef = useRef<HTMLDivElement>(null);
  const stepping = useRef<string | null>(null);

  useIsoLayoutEffect(() => {
    const id = stepping.current;
    if (!id) return;
    stepping.current = null;
    const rows = boxRef.current?.querySelectorAll<HTMLElement>("[data-reorder-id]") ?? [];
    for (const row of rows) {
      if (row.dataset.reorderId === id) {
        if (document.activeElement !== row) row.focus({ preventScroll: true });
        break;
      }
    }
  }, [items]);

  return (
    <div ref={boxRef} className={`w-full ${className}`}>
      <Reorder.Group
        axis="y"
        values={items as T[]}
        onReorder={onReorder}
        aria-label={label}
        className="m-0 list-none space-y-1.5 p-0"
      >
        {items.map((item) => {
          const id = getId(item);
          const held = list.grabbed === id;
          const lifted = held || list.dragging === id;
          return (
            <Reorder.Item
              key={id}
              value={item}
              drag={disabled ? false : "y"}
              dragListener={!disabled}
              tabIndex={disabled ? -1 : 0}
              aria-describedby={hintId}
              aria-roledescription="sortable row"
              data-reorder-id={id}
              onKeyDown={(event) => {
                if (held && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
                  stepping.current = id;
                  requestAnimationFrame(() => {
                    if (stepping.current === id) stepping.current = null;
                  });
                }
                list.rowKeyDown(id)(event);
              }}
              onDragStart={() => list.onDragStart(id)}
              onDragEnd={() => list.onDragEnd(id)}
              onBlur={() => {
                if (stepping.current === id) return;
                if (held) list.cancel();
              }}
              transition={reduced ? INSTANT : CELL}
              dragTransition={{ bounceStiffness: 700, bounceDamping: 53 }}
              style={{ touchAction: "pan-x" }}
              className={`relative flex items-center gap-2.5 rounded-[10px] px-3 py-2.5 outline-none transition-[box-shadow,background-color] duration-150 ${
                lifted ? "z-10 cursor-grabbing" : "cursor-grab"
              } ${
                held
                  ? "bg-[#E1EDFF] shadow-[inset_0_0_0_1px_rgba(15,111,255,0.4)] dark:bg-[#0B1E3B]"
                  : lifted
                    ? "bg-white shadow-[inset_0_0_0_1px_rgba(0,0,0,0.14)] dark:bg-[#1F1F1F] dark:shadow-none"
                    : "bg-white shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] dark:shadow-none focus-visible:shadow-[inset_0_0_0_1px_#0F6FFF] dark:bg-[#151515] dark:focus-visible:shadow-[inset_0_0_0_1px_#0F6FFF]"
              }`}
            >
              <span
                aria-hidden
                className={`shrink-0 transition-colors duration-150 ${
                  lifted
                    ? "text-neutral-500 dark:text-neutral-300"
                    : "text-neutral-300 dark:text-neutral-600"
                }`}
              >
                {GRIP}
              </span>
              <span className="sr-only">{getLabel(item)}</span>
              <div aria-hidden className="min-w-0 flex-1">
                {children(item)}
              </div>
            </Reorder.Item>
          );
        })}
      </Reorder.Group>
      <span id={hintId} className="sr-only">
        Drag to reorder. With the keyboard, Space grabs the row, the arrow keys
        move it, Space drops it, and Escape puts everything back.
      </span>
      <span role="status" aria-live="polite" className="sr-only">
        {list.spoken}
      </span>
    </div>
  );
}
