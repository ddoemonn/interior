"use client";

import { useCallback, useEffect, useRef, type KeyboardEvent } from "react";
import {
  animate,
  motion,
  useDragControls,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type DragControls,
  type MotionValue,
  type PanInfo,
} from "motion/react";

const SETTLE = { type: "spring", visualDuration: 0.3, bounce: 0 } as const;

const TRAVEL = 20;
const FLICK = 220;
const SLOP = 3;
const CLICK_AFTER_DRAG = 250;

export type UseSpringSwitchOptions = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
};

export type SpringSwitchState = {
  x: MotionValue<number>;
  travel: number;
  reduced: boolean | null;
  button: {
    role: "switch";
    "aria-checked": boolean;
    disabled: boolean;
    onClick: () => void;
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  };
  thumb: {
    drag: "x" | false;
    dragConstraints: { left: number; right: number };
    dragElastic: number;
    dragMomentum: boolean;
    dragControls: DragControls;
    onDragStart: () => void;
    onDragEnd: (event: unknown, info: PanInfo) => void;
  };
};

export function useSpringSwitch({
  checked,
  onCheckedChange,
  disabled = false,
}: UseSpringSwitchOptions): SpringSwitchState {
  const reduced = useReducedMotion();
  const x = useMotionValue(checked ? TRAVEL : 0);
  const dragEndedAt = useRef(-Infinity);
  const fling = useRef(0);
  const dragging = useRef(false);
  const cancelled = useRef(false);
  const controls = useDragControls();

  const settle = useCallback(
    (to: boolean, velocity = 0) => {
      const target = to ? TRAVEL : 0;
      if (reduced) {
        x.set(target);
        return;
      }
      animate(x, target, { ...SETTLE, velocity });
    },
    [reduced, x],
  );

  useEffect(() => {
    settle(checked, fling.current);
    fling.current = 0;
  }, [checked, settle]);

  useEffect(() => {
    const abandon = () => {
      if (!dragging.current) return;
      dragging.current = false;
      cancelled.current = true;
      dragEndedAt.current = performance.now();
      controls.cancel();
      settle(checked);
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") abandon();
    };
    window.addEventListener("blur", abandon);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("blur", abandon);
      window.removeEventListener("keydown", onKey);
    };
  }, [checked, controls, settle]);

  const onClick = useCallback(() => {
    if (performance.now() - dragEndedAt.current < CLICK_AFTER_DRAG) return;
    onCheckedChange(!checked);
  }, [checked, onCheckedChange]);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === "ArrowRight" && !checked) onCheckedChange(true);
      if (event.key === "ArrowLeft" && checked) onCheckedChange(false);
    },
    [checked, onCheckedChange],
  );

  const onDragEnd = useCallback(
    (_event: unknown, info: PanInfo) => {
      dragging.current = false;
      if (cancelled.current) {
        cancelled.current = false;
        return;
      }
      const moved = Math.abs(info.offset.x) > SLOP;
      if (!moved) return;
      dragEndedAt.current = performance.now();
      const next =
        Math.abs(info.velocity.x) > FLICK ? info.velocity.x > 0 : x.get() > TRAVEL / 2;
      if (next === checked) settle(checked, info.velocity.x);
      else {
        fling.current = info.velocity.x;
        onCheckedChange(next);
      }
    },
    [checked, onCheckedChange, settle, x],
  );

  return {
    x,
    travel: TRAVEL,
    reduced,
    button: { role: "switch", "aria-checked": checked, disabled, onClick, onKeyDown },
    thumb: {
      drag: disabled ? false : "x",
      dragConstraints: { left: 0, right: TRAVEL },
      dragElastic: 0.14,
      dragMomentum: false,
      dragControls: controls,
      onDragStart: () => {
        dragging.current = true;
        cancelled.current = false;
      },
      onDragEnd,
    },
  };
}

export type SpringSwitchProps = UseSpringSwitchOptions & {
  label: string;
  className?: string;
};

export function SpringSwitch({
  checked,
  onCheckedChange,
  disabled = false,
  label,
  className = "",
}: SpringSwitchProps) {
  const { x, travel, reduced, button, thumb } = useSpringSwitch({ checked, onCheckedChange, disabled });
  const lit = useTransform(x, [0, travel], [0, 1], { clamp: true });

  return (
    <button
      type="button"
      aria-label={label}
      {...button}
      style={{ touchAction: "pan-y", WebkitTapHighlightColor: "transparent" }}
      className={`relative inline-flex h-[28px] w-[48px] shrink-0 items-center rounded-full bg-neutral-900/[0.08] p-[3px] outline-none focus-visible:shadow-[0_0_0_2px_#fff,0_0_0_4px_#0F6FFF] disabled:opacity-50 dark:bg-white/[0.12] dark:focus-visible:shadow-[0_0_0_2px_#000,0_0_0_4px_#0F6FFF] ${className}`}
    >
      <motion.span
        aria-hidden
        style={{ opacity: lit }}
        className="absolute inset-0 rounded-full bg-[#0F6FFF]"
      />
      <motion.span
        aria-hidden
        {...thumb}
        style={{ x }}
        whileTap={disabled || reduced ? undefined : { scale: 0.94 }}
        transition={{ type: "spring", visualDuration: 0.16, bounce: 0 }}
        className="relative grid size-[22px] place-items-center rounded-full bg-white dark:bg-[#EDEDED]"
      >
        <svg viewBox="0 0 16 16" width="11" height="11" fill="none">
          <motion.path
            d="M3.2 8.4l3 2.9L12.8 5"
            stroke="#0F6FFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ pathLength: lit, opacity: lit }}
          />
        </svg>
      </motion.span>
    </button>
  );
}
