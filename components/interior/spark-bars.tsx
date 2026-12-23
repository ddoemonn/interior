"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const SNAP = { type: "spring", visualDuration: 0.22, bounce: 0 } as const;
const GROW = { type: "spring", visualDuration: 0.42, bounce: 0 } as const;
const SWAP = { duration: 0.15, ease: "linear" } as const;
const LEAVE = { duration: 0.15, ease: "linear" } as const;
const INSTANT = { duration: 0 } as const;

const STAGGER = 0.022;

const plain = (value: number) => value.toLocaleString("en-US");

export type SparkPoint = { label: string; value: number };

export type UseSparkBarsOptions = {
  data: SparkPoint[];
};

export type SparkBarsState = {
  active: number | null;
  best: number;
  max: number;
  total: number;
  plot: {
    ref: (node: HTMLDivElement | null) => void;
    tabIndex: number;
    role: "slider";
    "aria-valuemin": number;
    "aria-valuemax": number;
    "aria-valuenow": number;
    "aria-valuetext": string;
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
    onPointerLeave: () => void;
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
    onBlur: () => void;
  };
};

export function useSparkBars({ data }: UseSparkBarsOptions): SparkBarsState {
  const [active, setActive] = useState<number | null>(null);
  const node = useRef<HTMLDivElement | null>(null);
  const count = data.length;

  const max = data.reduce((m, p) => Math.max(m, p.value), 0);
  const total = data.reduce((sum, p) => sum + p.value, 0);
  const best = data.reduce((at, p, i) => (p.value > data[at].value ? i : at), 0);

  useEffect(() => {
    setActive((current) => (current !== null && current >= count ? null : current));
  }, [count]);

  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      const box = node.current?.getBoundingClientRect();
      if (!box || count === 0) return;
      const share = (event.clientX - box.left) / box.width;
      setActive(Math.min(count - 1, Math.max(0, Math.floor(share * count))));
    },
    [count],
  );

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (count === 0) return;
      const at = active ?? best;
      const next =
        event.key === "ArrowRight" || event.key === "ArrowUp"
          ? Math.min(count - 1, at + 1)
          : event.key === "ArrowLeft" || event.key === "ArrowDown"
            ? Math.max(0, at - 1)
            : event.key === "Home"
              ? 0
              : event.key === "End"
                ? count - 1
                : event.key === "Escape"
                  ? -1
                  : null;
      if (next === null) return;
      event.preventDefault();
      setActive(next < 0 ? null : next);
    },
    [active, best, count],
  );

  const shown = active ?? best;

  return {
    active,
    best,
    max,
    total,
    plot: {
      ref: (el) => {
        node.current = el;
      },
      tabIndex: 0,
      role: "slider",
      "aria-valuemin": 0,
      "aria-valuemax": Math.max(0, count - 1),
      "aria-valuenow": shown,
      "aria-valuetext": count ? `${data[shown].label}: ${data[shown].value}` : "",
      onPointerMove,
      onPointerLeave: () => setActive(null),
      onKeyDown,
      onBlur: () => setActive(null),
    },
  };
}

export type SparkBarsProps = {
  data: SparkPoint[];
  label: string;
  unit?: string;
  mark?: string;
  format?: (value: number) => string;
  className?: string;
};

export function SparkBars({
  data,
  label,
  unit,
  mark,
  format = plain,
  className = "",
}: SparkBarsProps) {
  const reduced = useReducedMotion();
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setDrawn(true), 900);
    return () => clearTimeout(timer);
  }, []);
  const { active, best, max, total, plot } = useSparkBars({ data });
  const count = Math.max(1, data.length);
  const point = active !== null ? data[active] : null;
  const [prevActive, setPrevActive] = useState(active);
  const [plateAt, setPlateAt] = useState(active ?? 0);
  const [plateJumps, setPlateJumps] = useState(true);
  if (prevActive !== active) {
    setPrevActive(active);
    setPlateJumps(prevActive === null);
    if (active !== null) setPlateAt(active);
  }

  return (
    <div
      className={`w-full rounded-[14px] bg-white p-3.5 border border-black/[0.06] dark:border-transparent dark:bg-[#151515] dark:shadow-none ${className}`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="min-w-0 truncate text-[12.5px] text-neutral-500 dark:text-neutral-400">
          {point ? point.label : label}
        </span>
        <span className="shrink-0 text-[11px] text-neutral-400 dark:text-neutral-500">
          {mark}
        </span>
      </div>
      <div className="mt-0.5 flex items-baseline gap-1.5 tabular-nums">
        <span className="relative inline-grid overflow-hidden text-[22px] font-medium leading-7 tracking-[-0.03em] text-neutral-900 dark:text-neutral-100">
          <span aria-hidden className="invisible col-start-1 row-start-1">
            {format(total)}
          </span>
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={point ? "point" : "total"}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: "0.5em", filter: "blur(3px)" }}
              animate={{ opacity: 1, y: "0em", filter: "blur(0px)" }}
              exit={
                reduced
                  ? { opacity: 0, transition: INSTANT }
                  : { opacity: 0, y: "-0.5em", filter: "blur(3px)", transition: LEAVE }
              }
              transition={reduced ? INSTANT : SWAP}
              className="col-start-1 row-start-1"
            >
              {format(point ? point.value : total)}
            </motion.span>
          </AnimatePresence>
        </span>
        {unit ? (
          <span className="text-[12.5px] text-neutral-500 dark:text-neutral-400">{unit}</span>
        ) : null}
      </div>

      <div
        {...plot}
        aria-label={label}
        className="relative mt-3 grid h-[88px] cursor-crosshair touch-none items-end rounded-[6px] outline-none focus-visible:shadow-[0_0_0_2px_#0F6FFF]"
        style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
      >
        <motion.span
          aria-hidden
          initial={false}
          animate={{ x: `${plateAt * 100}%`, opacity: active !== null ? 1 : 0 }}
          transition={
            reduced
              ? INSTANT
              : { x: plateJumps ? INSTANT : SNAP, opacity: { duration: 0.15, ease: "easeOut" } }
          }
          className="pointer-events-none absolute inset-y-[-4px] left-0 rounded-[5px] bg-neutral-900/[0.06] dark:bg-white/[0.07]"
          style={{ width: `${100 / count}%` }}
        />

        {max > 0 ? (
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 flex items-center gap-1.5"
            style={{ bottom: `${Math.round((total / count / max) * 100)}%` }}
          >
            <span className="h-px flex-1 bg-[repeating-linear-gradient(90deg,currentColor_0_3px,transparent_3px_6px)] text-neutral-400/70 dark:text-white/25" />
            <span className="text-[10.5px] tabular-nums text-neutral-400 dark:text-neutral-500">
              avg {format(Math.round(total / count))}
            </span>
          </span>
        ) : null}

        {data.map((p, i) => {
          const height = max > 0 ? Math.max(4, Math.round((p.value / max) * 100)) : 4;
          const dim = active !== null && active !== i;
          return (
            <motion.span
              key={p.label}
              aria-hidden
              initial={false}
              animate={{ y: active === i && !reduced ? -3 : 0 }}
              transition={reduced ? INSTANT : SNAP}
              className="relative block h-full"
            >
              <span className="absolute inset-x-[1.5px] inset-y-0 block overflow-hidden rounded-b-[3px]">
                <motion.span
                  initial={reduced ? false : { y: "100%" }}
                  animate={{ y: `${100 - height}%` }}
                  transition={reduced ? INSTANT : drawn ? GROW : { ...GROW, delay: i * STAGGER }}
                  className={`block h-full rounded-t-[3px] bg-[#0F6FFF] transition-opacity duration-150 ${
                    dim ? "opacity-45" : "opacity-100"
                  }`}
                />
              </span>
              {i === best ? (
                <span
                  aria-hidden={active !== null}
                  className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full transition-opacity duration-150 motion-reduce:transition-none ${
                    active === null ? "opacity-100" : "opacity-0"
                  } bg-[#0F6FFF]/[0.12] px-1.5 text-[10.5px] font-medium leading-4 text-[#0F6FFF] dark:bg-[#0F6FFF]/[0.22] dark:text-[#4C9DFF]`}
                  style={{ bottom: `calc(${height}% + 5px)` }}
                >
                  Best
                </span>
              ) : null}
            </motion.span>
          );
        })}
      </div>

      <div className="mt-2 flex justify-between text-[11px] tabular-nums text-neutral-400 dark:text-neutral-500">
        <span>{data[0]?.label}</span>
        <span>{data[data.length - 1]?.label}</span>
      </div>
    </div>
  );
}
