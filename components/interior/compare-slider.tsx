"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";

const REACH = { duration: 0.14, ease: "easeOut" } as const;
const FOLLOW = { type: "spring", stiffness: 1500, damping: 62, mass: 0.5 } as const;
const STRING = { stiffness: 560, damping: 25, mass: 0.5 } as const;
const GRIP = { type: "spring", visualDuration: 0.16, bounce: 0.1 } as const;
const INSTANT = { duration: 0 } as const;

const BEND = 30;
const EDGE = 30;
const LABEL = 96;

const useBrowserLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;
type Drag = { from: number; x: number; y: number; hold: number; awayX: number; awayY: number };
const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));

export type UseCompareSliderOptions = {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  label?: string;
};

export function useCompareSlider({
  value,
  defaultValue = 50,
  onValueChange,
  label = "Compare",
}: UseCompareSliderOptions = {}) {
  const reduced = useReducedMotion();
  const [internal, setInternal] = useState(defaultValue);
  const [held, setHeld] = useState(false);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const current = value ?? internal;
  const root = useRef<HTMLDivElement>(null);
  const live = useRef(current);
  live.current = current;
  const drag = useRef<Drag | null>(null);

  const at = useMotionValue(current);
  const ends = useSpring(at, STRING);
  const grip = useMotionValue(0.5);

  useBrowserLayout(() => {
    const node = root.current;
    if (!node) return;
    const measure = () => setSize({ width: node.clientWidth, height: node.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (held) return;
    if (reduced) {
      at.jump(current);
      ends.jump(current);
      return;
    }
    const run = animate(at, current, FOLLOW);
    return () => run.stop();
  }, [at, current, ends, held, reduced]);

  useEffect(() => {
    if (!held) return;
    const drop = () => {
      drag.current = null;
      setHeld(false);
    };
    window.addEventListener("blur", drop);
    return () => window.removeEventListener("blur", drop);
  }, [held]);

  const commit = (to: number) => {
    const next = Math.round(clamp(to, 0, 100) * 10) / 10;
    if (next === live.current) return;
    live.current = next;
    setInternal(next);
    onValueChange?.(next);
  };

  const place = (now: Drag) => {
    const box = root.current?.getBoundingClientRect();
    if (!box) return;
    const x = clamp(now.x - now.hold - box.left, 0, box.width);
    const y = clamp(now.y - box.top, EDGE, box.height - EDGE);
    at.set(((x - now.awayX) / box.width) * 100);
    if (reduced) ends.jump(at.get());
    else grip.set((y - now.awayY) / box.height);
    commit((x / box.width) * 100);
  };

  const follow = (event: PointerEvent<HTMLDivElement>, now: Drag) => {
    now.x = event.clientX;
    now.y = event.clientY;
    place(now);
  };

  const release = () => {
    drag.current = null;
    setHeld(false);
  };

  const props = {
    ref: root,
    role: "slider" as const,
    tabIndex: 0,
    "aria-label": label,
    "aria-valuemin": 0,
    "aria-valuemax": 100,
    "aria-valuenow": Math.round(current),
    "aria-valuetext": `${Math.round(current)}%`,
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      if (event.button !== 0 || event.ctrlKey) return;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      const box = event.currentTarget.getBoundingClientRect();
      const x = event.clientX - box.left;
      const y = clamp(event.clientY - box.top, EDGE, box.height - EDGE);
      const away = x - (at.get() / 100) * box.width;
      const onLine = Math.abs(away) < 16;
      const awayX = onLine || reduced ? 0 : away;
      const awayY = reduced ? 0 : y - grip.get() * box.height;
      const now = { from: live.current, x: event.clientX, y: event.clientY, hold: onLine ? away : 0, awayX, awayY };
      drag.current = now;
      at.stop();
      setHeld(true);
      place(now);
      if (awayX || awayY)
        animate(1, 0, {
          ...REACH,
          onUpdate: (left) => {
            now.awayX = awayX * left;
            now.awayY = awayY * left;
            if (drag.current === now) place(now);
          },
        });
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      if (!drag.current) return;
      if (event.buttons === 0) release();
      else follow(event, drag.current);
    },
    onPointerUp: (event: PointerEvent<HTMLDivElement>) => {
      if (drag.current) follow(event, drag.current);
      release();
    },
    onPointerCancel: release,
    onLostPointerCapture: release,
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
      const from = live.current;
      const leap = event.shiftKey ? 20 : 5;
      if (event.key === "Escape" && drag.current) {
        commit(drag.current.from);
        release();
      } else if (event.key === "ArrowRight" || event.key === "ArrowUp") commit(from + leap);
      else if (event.key === "ArrowLeft" || event.key === "ArrowDown") commit(from - leap);
      else if (event.key === "Home") commit(0);
      else if (event.key === "End") commit(100);
      else return;
      event.preventDefault();
    },
  };

  return { value: current, at, ends, grip, size, held, reduced, props };
}

function bend(at: number, ends: number, grip: number, width: number, height: number) {
  const mid = (clamp(at, 0, 100) / 100) * width;
  const end = clamp((ends / 100) * width, mid - BEND, mid + BEND);
  const top = grip * height;
  const rest = height - top;
  return `${end} -2C${end} ${top * 0.45} ${mid} ${top * 0.5} ${mid} ${top}C${mid} ${top + rest * 0.5} ${end} ${top + rest * 0.55} ${end} ${height + 2}`;
}

export type CompareSliderProps = UseCompareSliderOptions & {
  before: ReactNode;
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;
};

export function CompareSlider({
  before,
  after,
  beforeLabel,
  afterLabel,
  className = "",
  ...options
}: CompareSliderProps) {
  const { at, ends, grip, size, held, reduced, props } = useCompareSlider(options);
  const { width, height } = size;
  const x = useTransform(() => (clamp(at.get(), 0, 100) / 100) * width);
  const y = useTransform(() => grip.get() * height);
  const line = useTransform(() => `M${bend(at.get(), ends.get(), grip.get(), width, height)}`);
  const clip = useTransform(() => {
    if (!width) return `inset(0 ${100 - at.get()}% 0 0)`;
    return `path("M-2 -2L${bend(at.get(), ends.get(), grip.get(), width, height)}L-2 ${height + 2}Z")`;
  });
  const left = useTransform(() => (width ? clamp(((at.get() / 100) * width - LABEL) / 28 + 1, 0, 1) : 1));
  const right = useTransform(() => (width ? clamp((width - (at.get() / 100) * width - LABEL) / 28 + 1, 0, 1) : 1));

  const chip = "pointer-events-none absolute bottom-2.5 rounded-[7px] bg-black/55 px-2 py-1 text-[11.5px] font-medium leading-4 text-white";

  return (
    <div
      {...props}
      style={{ touchAction: "pan-y", WebkitTapHighlightColor: "transparent" }}
      className={`relative cursor-ew-resize select-none overflow-hidden rounded-[14px] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[#0F6FFF] dark:focus-visible:outline-[#2E8BFF] ${className}`}
    >
      <div className="pointer-events-none">{after}</div>
      <motion.div style={{ clipPath: clip }} className="pointer-events-none absolute inset-0">
        {before}
      </motion.div>
      <svg aria-hidden fill="none" className="pointer-events-none absolute inset-0 size-full">
        <motion.path d={line} stroke="#000" strokeOpacity="0.18" strokeWidth="4" />
        <motion.path d={line} stroke="#fff" strokeWidth="2" />
      </svg>
      <motion.span aria-hidden style={{ x, y }} className="pointer-events-none absolute left-0 top-0 size-0">
        <motion.span
          initial={false}
          animate={{ scaleX: held ? 1.25 : 1, scaleY: held ? 0.9 : 1 }}
          transition={reduced ? INSTANT : GRIP}
          className="absolute -left-[4px] -top-[20px] block h-10 w-2 rounded-full bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.12)]"
        />
      </motion.span>
      {beforeLabel ? (
        <motion.span aria-hidden style={{ opacity: left }} className={`left-2.5 ${chip}`}>
          {beforeLabel}
        </motion.span>
      ) : null}
      {afterLabel ? (
        <motion.span aria-hidden style={{ opacity: right }} className={`right-2.5 ${chip}`}>
          {afterLabel}
        </motion.span>
      ) : null}
    </div>
  );
}
