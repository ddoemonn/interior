"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";

const REACH = { duration: 0.14, ease: "easeOut" } as const;
const CARRIAGE = { type: "spring", stiffness: 620, damping: 27, mass: 0.45 } as const;
const TAIL = { stiffness: 520, damping: 22, mass: 0.4 } as const;
const BAND = { stiffness: 420, damping: 17, mass: 0.5 } as const;
const GRAB = { type: "spring", visualDuration: 0.16, bounce: 0 } as const;
const SQUASH = { type: "spring", visualDuration: 0.24, bounce: 0.55 } as const;
const INSTANT = { duration: 0 } as const;

const THUMB = 18;
const LONGEST = 13;
const PULL = 0.05;

export type RangeValue = readonly [number, number];
type End = 0 | 1;
type Drag = { end: End; x: number; hold: number; away: number; from: RangeValue };

const plain = (value: number) => String(value);
const tidy = (value: number) => Math.round(value * 1e6) / 1e6;

export type UseRangeSliderOptions = {
  value?: RangeValue;
  defaultValue?: RangeValue;
  onValueChange?: (value: RangeValue) => void;
  min?: number;
  max?: number;
  step?: number;
  gap?: number;
  thumbSize?: number;
  disabled?: boolean;
  format?: (value: number) => string;
};

export function useRangeSlider({
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  gap = 0,
  thumbSize = THUMB,
  disabled = false,
  format = plain,
}: UseRangeSliderOptions = {}) {
  const reduced = useReducedMotion();
  const [internal, setInternal] = useState<RangeValue>(defaultValue ?? [min, max]);
  const [held, setHeld] = useState<End | null>(null);
  const [pushing, setPushing] = useState(false);
  const [keyed, setKeyed] = useState(false);
  const current = value ?? internal;
  const span = max - min || 1;

  const track = useRef<HTMLDivElement>(null);
  const thumbs = useRef<(HTMLDivElement | null)[]>([null, null]);
  const live = useRef(current);
  live.current = current;
  const drag = useRef<Drag | null>(null);
  const leader = useRef<End>(0);

  const part = (at: number) => Math.min(1, Math.max(0, (at - min) / span));
  const lowAt = part(current[0]);
  const highAt = part(current[1]);
  const lowSpring = useMotionValue(lowAt);
  const highSpring = useMotionValue(highAt);

  useEffect(() => {
    if (reduced) {
      lowSpring.jump(lowAt);
      highSpring.jump(highAt);
      return;
    }
    const runs = [
      held !== 0 && animate(lowSpring, lowAt, CARRIAGE),
      held !== 1 && animate(highSpring, highAt, CARRIAGE),
    ];
    return () => runs.forEach((run) => run && run.stop());
  }, [held, highAt, highSpring, lowAt, lowSpring, reduced]);

  const tension = useSpring(0, BAND);
  const low = useTransform(() => {
    const own = lowSpring.get();
    const other = highSpring.get();
    const at = leader.current === 1 ? Math.min(own, other) : own;
    return Math.min(1, Math.max(0, at));
  });
  const high = useTransform(() => {
    const own = highSpring.get();
    const other = lowSpring.get();
    const at = leader.current === 0 ? Math.max(own, other) : own;
    return Math.min(1, Math.max(0, at));
  });

  const commit = (next: RangeValue) => {
    if (next[0] === live.current[0] && next[1] === live.current[1]) return;
    live.current = next;
    setInternal(next);
    onValueChange?.(next);
  };

  const move = (end: End, to: number) => {
    leader.current = end;
    const snapped = tidy(min + Math.round((to - min) / step) * step);
    const [a, b] = live.current;
    if (end === 0) {
      const at = Math.min(max - gap, Math.max(min, snapped));
      commit([at, Math.max(b, tidy(at + gap))]);
      return at + gap >= b;
    }
    const at = Math.max(min + gap, Math.min(max, snapped));
    commit([Math.min(a, tidy(at - gap)), at]);
    return at - gap <= a;
  };

  const strain = (to: number) => {
    const over = to > max ? to - max : to < min ? to - min : 0;
    const share = over / span;
    tension.set(reduced ? 0 : Math.sign(share) * (1 - 1 / (1 + Math.abs(share) * 5)));
  };

  const release = () => {
    tension.set(0);
    drag.current = null;
    setHeld(null);
    setPushing(false);
  };

  useEffect(() => {
    if (held === null) return;
    const drop = () => {
      tension.set(0);
      drag.current = null;
      setHeld(null);
      setPushing(false);
    };
    window.addEventListener("blur", drop);
    document.addEventListener("visibilitychange", drop);
    return () => {
      window.removeEventListener("blur", drop);
      document.removeEventListener("visibilitychange", drop);
    };
  }, [held, tension]);

  const centre = (end: End, width: number) =>
    thumbSize * (end + 0.5) + part(live.current[end]) * (width - thumbSize * 2);

  const place = (now: Drag) => {
    const box = track.current?.getBoundingClientRect();
    if (!box || box.width <= thumbSize * 2) return;
    const x = now.x - box.left - now.hold - thumbSize * (now.end + 0.5);
    const to = min + (x / (box.width - thumbSize * 2)) * span;
    if (!reduced) {
      const free = now.end ? Math.min(max, Math.max(min + gap, to)) : Math.min(max - gap, Math.max(min, to));
      const at = now.end ? highSpring : lowSpring;
      at.set(part(free) - now.away / (box.width - thumbSize * 2));
    }
    strain(to);
    setPushing(move(now.end, to));
  };

  const trackProps = {
    ref: track,
    style: { touchAction: "pan-y" as const },
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      if (disabled || event.button !== 0 || event.ctrlKey) return;
      const box = event.currentTarget.getBoundingClientRect();
      const x = event.clientX - box.left;
      const a = centre(0, box.width);
      const b = centre(1, box.width);
      const end: End = x < (a + b) / 2 ? 0 : 1;
      const from = end ? b : a;
      const onThumb = Math.abs(x - from) <= thumbSize / 2 + 2;
      const away = onThumb || reduced ? 0 : x - from;
      const now = { end, x: event.clientX, hold: onThumb ? x - from : 0, away, from: live.current };
      event.preventDefault();
      setKeyed(false);
      event.currentTarget.setPointerCapture?.(event.pointerId);
      drag.current = now;
      (end ? highSpring : lowSpring).stop();
      thumbs.current[end]?.focus({ preventScroll: true });
      setHeld(end);
      if (onThumb) return;
      place(now);
      if (away)
        animate(1, 0, {
          ...REACH,
          onUpdate: (left) => {
            now.away = away * left;
            if (drag.current === now) place(now);
          },
        });
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      const now = drag.current;
      if (!now) return;
      if (event.buttons === 0) {
        release();
        return;
      }
      now.x = event.clientX;
      place(now);
    },
    onPointerUp: (event: PointerEvent<HTMLDivElement>) => {
      const now = drag.current;
      if (now) {
        now.x = event.clientX;
        place(now);
      }
      release();
    },
    onPointerCancel: release,
    onLostPointerCapture: release,
  };

  const thumbProps = (end: End, label: string) => ({
    ref: (node: HTMLDivElement | null) => {
      thumbs.current[end] = node;
    },
    role: "slider" as const,
    tabIndex: disabled ? -1 : 0,
    "aria-label": label,
    "aria-valuemin": min,
    "aria-valuemax": max,
    "aria-valuenow": current[end],
    "aria-valuetext": format(current[end]),
    "aria-disabled": disabled || undefined,
    "data-keyed": keyed || undefined,
    onFocus: () => {
      if (!drag.current) setKeyed(true);
    },
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return;
      setKeyed(true);
      const at = live.current[end];
      const leap = event.shiftKey ? step * 10 : step;
      if (event.key === "Escape" && drag.current) {
        commit(drag.current.from);
        release();
      } else if (event.key === "ArrowRight" || event.key === "ArrowUp") move(end, at + leap);
      else if (event.key === "ArrowLeft" || event.key === "ArrowDown") move(end, at - leap);
      else if (event.key === "PageUp") move(end, at + step * 10);
      else if (event.key === "PageDown") move(end, at - step * 10);
      else if (event.key === "Home") move(end, min);
      else if (event.key === "End") move(end, max);
      else return;
      event.preventDefault();
    },
  });

  return { value: current, low, high, tension, held, pushing, reduced, trackProps, thumbProps };
}

function useTail(at: MotionValue<number>, lane: RefObject<HTMLDivElement | null>, still: boolean) {
  const tail = useSpring(0, TAIL);

  useEffect(() => {
    if (still) tail.set(0);
  }, [still, tail]);

  useMotionValueEvent(at, "change", () => {
    if (still) return;
    const speed = at.getVelocity() * (lane.current?.offsetWidth ?? 0);
    const length = Math.abs(speed) < 40 ? 0 : speed * 0.018;
    tail.set(Math.min(LONGEST, Math.max(-LONGEST, length)));
  });

  return {
    scaleX: useTransform(tail, (v) => 1 + Math.abs(v) / THUMB),
    scaleY: useTransform(tail, (v) => 1 - Math.abs(v) * 0.014),
    originX: useTransform(tail, (v): number => (v > 0 ? 1 : 0)),
  };
}

export type RangeSliderProps = UseRangeSliderOptions & {
  label: string;
  className?: string;
};

export function RangeSlider({ label, className = "", ...options }: RangeSliderProps) {
  const id = useId();
  const { format = plain, disabled = false } = options;
  const { value, low, high, tension, held, pushing, reduced, trackProps, thumbProps } = useRangeSlider({
    ...options,
    thumbSize: THUMB,
  });
  const lowX = useTransform(low, (v) => `${v * 100}%`);
  const highX = useTransform(high, (v) => `${v * 100}%`);
  const clip = useMotionTemplate`inset(0 calc(${THUMB / 2}px + (100% - ${THUMB * 2}px) * (1 - ${high})) 0 calc(${THUMB / 2}px + (100% - ${THUMB * 2}px) * ${low}))`;

  const lane = useRef<HTMLDivElement>(null);
  const touching = pushing && held !== null;
  const lowTail = useTail(low, lane, touching || !!reduced);
  const highTail = useTail(high, lane, touching || !!reduced);
  const stretch = useTransform(tension, (v) => 1 + Math.abs(v) * PULL);
  const thin = useTransform(tension, (v) => 1 - Math.abs(v) * 0.16);
  const anchor = useTransform(tension, (v): number => (v < 0 ? 1 : 0));

  const thumb = (end: End) => {
    const tail = end ? highTail : lowTail;
    const pushed = pushing && held !== null && held !== end;
    return (
      <motion.div
        className={`pointer-events-none absolute inset-y-0 ${end ? "left-[18px] right-[18px]" : "left-0 right-[36px]"}`}
        style={{ x: end ? highX : lowX }}
      >
        <motion.div
          style={{ scaleX: tail.scaleX, scaleY: tail.scaleY, originX: tail.originX }}
          className="absolute left-0 top-2 h-5 w-[18px]"
        >
          <motion.div
            {...thumbProps(end, end ? `${label}, highest` : `${label}, lowest`)}
            initial={false}
            animate={{ scaleX: touching ? 0.72 : 1, scaleY: held === end ? 1.3 : pushed ? 1.16 : 1 }}
            transition={reduced ? INSTANT : pushing || held === null ? SQUASH : GRAB}
            style={{ originX: end ? 0 : 1 }}
            className="size-full rounded-[6px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.3)] outline-none data-keyed:focus:shadow-[0_1px_3px_rgba(0,0,0,0.3),inset_0_0_0_2px_#0F6FFF] dark:bg-[#EDEDED]"
          />
        </motion.div>
      </motion.div>
    );
  };

  return (
    <div role="group" aria-labelledby={id} className={`w-full select-none ${disabled ? "opacity-50" : ""} ${className}`}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <span id={id} className="text-[12.5px] text-[#7D7D7D] dark:text-[#8F8F8F]">
          {label}
        </span>
        <span aria-hidden className="text-[13px] font-medium tabular-nums text-[#171717] dark:text-[#EDEDED]">
          {format(value[0])} to {format(value[1])}
        </span>
      </div>
      <div
        {...trackProps}
        className={`h-9 w-full ${disabled ? "" : held === null ? "cursor-grab" : "cursor-grabbing"}`}
      >
        <motion.div
          ref={lane}
          style={{ scaleX: stretch, scaleY: thin, originX: anchor }}
          className="pointer-events-none relative size-full"
        >
          <motion.div
            initial={false}
            animate={{ scaleY: held === null ? 1 : 1.4 }}
            transition={reduced ? INSTANT : SQUASH}
            className="absolute inset-x-0 top-[13px] h-[10px] overflow-hidden rounded-[5px] bg-neutral-200 dark:bg-white/15"
          >
            <motion.div className="absolute inset-0 bg-[#0F6FFF]" style={{ clipPath: clip }} />
          </motion.div>
          {thumb(0)}
          {thumb(1)}
        </motion.div>
      </div>
    </div>
  );
}
