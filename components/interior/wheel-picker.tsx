"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import {
  cancelFrame,
  frame,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type FrameData,
  type MotionValue,
} from "motion/react";

const ROW = 36;
const HEIGHT = 172;
const SLOTS = 11;
const TURN = Math.PI / 10;
const RADIUS = ROW / TURN;

const TAP = 4;
const FOLLOW = 0.01;
const FEEL = 0.022;
const FASTEST = 45;
const CARRY = 0.18;
const LOOSE = 1 / CARRY;
const FIRM = 10.5;
const SNAP = 20;

const wrap = (index: number, count: number) => ((index % count) + count) % count;

export type UseWheelPickerOptions = {
  options: readonly string[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  loop?: boolean;
  label: string;
  haptic?: boolean;
};

export function useWheelPicker({
  options,
  value,
  defaultValue,
  onValueChange,
  loop = false,
  label,
  haptic = true,
}: UseWheelPickerOptions) {
  const reduced = useReducedMotion();
  const count = options.length;
  const last = count - 1;
  const [internal, setInternal] = useState(defaultValue ?? options[0]);
  const [rests, setRests] = useState(0);
  const [held, setHeld] = useState(false);
  const [keyed, setKeyed] = useState(false);
  const current = value ?? internal;
  const index = Math.max(0, options.indexOf(current));

  const turn = useMotionValue(index);
  const root = useRef<HTMLDivElement>(null);
  const wheel = useRef({ speed: 0, aim: index, goal: index, stiff: SNAP, mode: "rest" as "rest" | "hand" | "free" });
  const drag = useRef<AbortController | null>(null);

  const place = useCallback((at: number) => (loop ? wrap(at, count) : clamp(at, 0, last)), [count, last, loop]);

  const rest = () => {
    const next = options[place(Math.round(turn.get()))];
    if (next !== current) {
      setInternal(next);
      onValueChange?.(next);
    }
    setRests((n) => n + 1);
  };
  const latest = useRef(rest);
  latest.current = rest;

  const tick = useCallback(
    ({ delta }: FrameData) => {
      const now = wheel.current;
      const dt = clamp(delta, 1, 40) / 1000;
      const at = turn.get();
      if (now.mode === "hand") {
        const next = at + (now.aim - at) * (1 - Math.exp(-dt / FOLLOW));
        now.speed += ((next - at) / dt - now.speed) * (1 - Math.exp(-dt / FEEL));
        turn.set(next);
        return;
      }
      const left = now.goal - at;
      const firm = now.stiff || LOOSE + (FIRM - LOOSE) * (1 - Math.min(1, Math.abs(left) / 4));
      const pull = now.speed - firm * left;
      const fade = Math.exp(-firm * dt);
      const gap = (-left + pull * dt) * fade;
      now.speed = (now.speed - firm * pull * dt) * fade;
      if (Math.abs(gap) < 0.012 && Math.abs(now.speed) < 0.4) {
        now.mode = "rest";
        now.speed = 0;
        turn.set(now.goal);
        cancelFrame(tick);
        latest.current();
        return;
      }
      turn.set(now.goal + gap);
    },
    [turn],
  );

  const go = useCallback(
    (to: number, stiff = SNAP) => {
      const now = wheel.current;
      now.goal = loop ? to : clamp(to, 0, last);
      now.stiff = stiff;
      now.mode = "free";
      if (reduced) {
        now.mode = "rest";
        now.speed = 0;
        cancelFrame(tick);
        turn.set(now.goal);
        latest.current();
      } else frame.update(tick, true);
    },
    [last, loop, reduced, tick, turn],
  );

  const lead = useCallback(
    (to: number) => {
      const bound = loop ? to : clamp(to, 0, last);
      const past = to - bound;
      wheel.current.aim = bound + (past * 0.7) / (1 + Math.abs(past));
      wheel.current.mode = "hand";
      frame.update(tick, true);
    },
    [last, loop, tick],
  );

  const letGo = useCallback(() => {
    const now = wheel.current;
    const at = turn.get();
    const outside = !loop && (at < 0 || at > last);
    now.speed = clamp(now.speed, -FASTEST, FASTEST);
    const reach = Math.round(now.aim + now.speed * CARRY);
    if (outside || Math.abs(now.speed) < 1.2) go(Math.round(now.aim), 14);
    else if (!loop && (reach < 0 || reach > last)) {
      const left = Math.abs(clamp(reach, 0, last) - at);
      go(reach, clamp(Math.abs(now.speed) / Math.max(0.4, left), 14, 32));
    } else go(reach, 0);
  }, [go, last, loop, turn]);

  useEffect(() => {
    if (wheel.current.mode !== "rest") return;
    const here = Math.round(turn.get());
    const shift = index - place(here);
    if (shift) go(here + (loop ? shift - Math.round(shift / count) * count : shift), 14);
  }, [count, go, index, loop, place, rests, turn]);

  const row = useRef(index);
  useMotionValueEvent(turn, "change", (at) => {
    const near = Math.round(at);
    if (near === row.current) return;
    row.current = near;
    if (haptic && drag.current) navigator.vibrate?.(4);
  });

  useEffect(
    () => () => {
      cancelFrame(tick);
      drag.current?.abort();
    },
    [tick],
  );

  useEffect(() => {
    const node = root.current;
    if (!node) return;
    let idle: ReturnType<typeof setTimeout>;
    let before = 0;
    let done = false;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      if (drag.current) return;
      const pixels = event.deltaMode === 1 ? event.deltaY * ROW : event.deltaY;
      const now = wheel.current;
      const fresh = event.timeStamp - before > 120;
      before = event.timeStamp;
      if (fresh || Math.abs(pixels) > 12) done = false;
      if (done || !pixels) return;
      clearTimeout(idle);
      if (fresh && Math.abs(pixels) >= 60) {
        go((now.mode === "free" ? now.goal : Math.round(turn.get())) + Math.sign(pixels));
        return;
      }
      if (Math.abs(pixels) < 3 && !fresh) {
        done = true;
        letGo();
        return;
      }
      const from = now.mode === "hand" ? now.aim : turn.get();
      const next = from + clamp((pixels / ROW) * 0.6, -1, 1);
      lead(loop ? next : clamp(next, 0, last));
      idle = setTimeout(letGo, 70);
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      clearTimeout(idle);
      node.removeEventListener("wheel", onWheel);
    };
  }, [go, last, lead, letGo, loop, turn]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || event.ctrlKey || drag.current) return;
    event.preventDefault();
    const node = event.currentTarget;
    const gesture = new AbortController();
    drag.current = gesture;
    node.focus({ preventScroll: true });
    node.setPointerCapture?.(event.pointerId);
    setKeyed(false);
    setHeld(true);

    const id = event.pointerId;
    const startY = event.clientY;
    const from = turn.get();
    const caught = Math.abs(wheel.current.speed) > 1;
    let travelled = 0;
    lead(from);

    const follow = (y: number) => {
      travelled = Math.max(travelled, Math.abs(y - startY));
      lead(from - (y - startY) / ROW);
    };

    const end = () => {
      gesture.abort();
      drag.current = null;
      setHeld(false);
    };

    const drop = () => {
      if (drag.current !== gesture) return;
      end();
      letGo();
    };

    const onMove = (move: PointerEvent) => {
      if (move.pointerId !== id) return;
      if (move.buttons === 0) drop();
      else follow(move.clientY);
    };

    const onUp = (up: PointerEvent) => {
      if (up.pointerId !== id) return;
      const box = node.getBoundingClientRect();
      const off = clamp((up.clientY - box.top - box.height / 2) / RADIUS, -1, 1);
      const seen = turn.get();
      follow(up.clientY);
      if (travelled < TAP) {
        end();
        go(Math.round(seen) + (caught ? 0 : Math.round(Math.asin(off) / TURN)), 14);
        return;
      }
      const jump = (wheel.current.aim - seen) / 0.016;
      if (Math.abs(jump) > Math.abs(wheel.current.speed) * 2 + 20) wheel.current.speed = jump / 2;
      drop();
    };

    const quiet = { signal: gesture.signal };
    window.addEventListener("pointermove", onMove, { ...quiet, capture: true });
    window.addEventListener("pointerup", onUp, { ...quiet, capture: true });
    window.addEventListener("pointercancel", drop, { ...quiet, capture: true });
    window.addEventListener("blur", drop, quiet);
    node.addEventListener("lostpointercapture", drop, quiet);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const now = wheel.current;
    const from = now.mode === "free" ? now.goal : Math.round(turn.get());
    if (event.key === "ArrowDown") go(from + 1);
    else if (event.key === "ArrowUp") go(from - 1);
    else if (event.key === "PageDown") go(from + 5, 14);
    else if (event.key === "PageUp") go(from - 5, 14);
    else if (event.key === "Home") go(from - place(from), 14);
    else if (event.key === "End") go(from - place(from) + last, 14);
    else return;
    setKeyed(true);
    event.preventDefault();
  };

  const textAt = useCallback(
    (at: number) => (loop || (at >= 0 && at <= last) ? options[place(at)] : ""),
    [last, loop, options, place],
  );

  return {
    value: current,
    turn,
    textAt,
    held,
    props: {
      ref: root,
      role: "spinbutton" as const,
      tabIndex: 0,
      "aria-label": label,
      "aria-valuemin": 0,
      "aria-valuemax": last,
      "aria-valuenow": index,
      "aria-valuetext": current,
      "data-keyed": keyed || undefined,
      onFocus: () => {
        if (!drag.current) setKeyed(true);
      },
      onBlur: () => setKeyed(false),
      onPointerDown,
      onKeyDown,
    },
  };
}

function clamp(v: number, low: number, high: number) {
  return Math.min(high, Math.max(low, v));
}

type RowProps = { slot: number; textAt: (at: number) => string; turn: MotionValue<number> };

function Row({ slot, textAt, turn }: RowProps) {
  const at = useTransform(turn, (now) => slot + SLOTS * Math.round((now - slot) / SLOTS));
  const text = useTransform(at, textAt);
  const angle = useTransform(() => clamp((at.get() - turn.get()) * TURN, -1.5, 1.5));
  const y = useTransform(angle, (a) => Math.sin(a) * RADIUS);
  const scaleY = useTransform(angle, (a) => Math.cos(a));
  const opacity = useTransform(angle, (a) => {
    const away = Math.abs(a) / TURN;
    return away < 1 ? 1 - away * 0.58 : Math.max(0, 0.42 - (away - 1) * 0.17);
  });

  return (
    <motion.span
      aria-hidden
      style={{ y, scaleY, opacity, height: ROW, marginTop: -ROW / 2 }}
      className="absolute inset-x-0 top-1/2 grid place-items-center text-[20px] tabular-nums tracking-[-0.02em] text-[#171717] dark:text-[#EDEDED]"
    >
      {text}
    </motion.span>
  );
}

const SLOT_LIST = Array.from({ length: SLOTS }, (_, slot) => slot);

export type WheelPickerProps = UseWheelPickerOptions & { className?: string };

export function WheelPicker({ className = "", ...options }: WheelPickerProps) {
  const { turn, textAt, held, props } = useWheelPicker(options);

  return (
    <div
      {...props}
      style={{ height: HEIGHT, touchAction: "none", WebkitTapHighlightColor: "transparent" }}
      className={`group relative w-16 select-none outline-none before:absolute before:-inset-x-[3px] before:-inset-y-4 before:content-[''] ${
        held ? "cursor-grabbing" : "cursor-grab"
      } ${className}`}
    >
      <span
        aria-hidden
        style={{ height: ROW, marginTop: -ROW / 2 }}
        className="pointer-events-none absolute inset-x-0 top-1/2 rounded-[9px] bg-black/[0.06] group-data-[keyed]:shadow-[inset_0_0_0_1.5px_#0F6FFF] dark:bg-white/[0.1] dark:group-data-[keyed]:shadow-[inset_0_0_0_1.5px_#2E8BFF]"
      />
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {SLOT_LIST.map((slot) => (
          <Row key={slot} slot={slot} textAt={textAt} turn={turn} />
        ))}
      </div>
    </div>
  );
}
