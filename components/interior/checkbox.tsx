"use client";

import { useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";

const DRAW = { type: "spring", visualDuration: 0.32, bounce: 0 } as const;
const BEND = { type: "spring", visualDuration: 0.22, bounce: 0 } as const;
const PRESS = { stiffness: 900, damping: 34, mass: 0.5 } as const;

const SUNK = 0.86;
const HINT = 0.08;

const TICK = [2.3, 6.4, 4.8, 8.9, 9.7, 3.3] as const;
const DASH = [2.5, 6, 6, 6, 9.5, 6] as const;

export type CheckedState = boolean | "mixed";

export type UseCheckboxOptions = {
  checked?: CheckedState;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  delay?: number;
};

export type CheckboxState = {
  checked: CheckedState;
  draw: MotionValue<number>;
  bend: MotionValue<number>;
  press: MotionValue<number>;
  root: {
    onPointerDown: () => void;
    onPointerUp: () => void;
    onPointerLeave: () => void;
    onPointerCancel: () => void;
  };
  input: {
    ref: RefObject<HTMLInputElement | null>;
    type: "checkbox";
    checked: boolean;
    disabled: boolean;
    onChange: (event: ChangeEvent<HTMLInputElement>) => void;
    onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
    onKeyUp: () => void;
    onBlur: () => void;
  };
};

export function useCheckbox({
  checked,
  defaultChecked = false,
  onCheckedChange,
  disabled = false,
  delay = 0,
}: UseCheckboxOptions = {}): CheckboxState {
  const reduced = useReducedMotion();
  const [internal, setInternal] = useState<CheckedState>(defaultChecked);
  const [held, setHeld] = useState(false);
  const current = checked ?? internal;
  const filled = current !== false;
  const mixed = current === "mixed";

  const field = useRef<HTMLInputElement>(null);
  const draw = useMotionValue(filled ? 1 : 0);
  const bend = useMotionValue(mixed ? 1 : 0);
  const press = useSpring(1, PRESS);

  useEffect(() => {
    const target = held ? (filled ? 1 - HINT : HINT) : filled ? 1 : 0;
    if (reduced) {
      draw.set(filled ? 1 : 0);
      return;
    }
    const run = animate(draw, target, { ...DRAW, delay: held ? 0 : delay / 1000 });
    return () => run.stop();
  }, [delay, draw, filled, held, reduced]);

  useEffect(() => {
    if (field.current) field.current.indeterminate = mixed;
    if (!filled) return;
    if (reduced || draw.get() < 0.02) {
      bend.set(mixed ? 1 : 0);
      return;
    }
    const run = animate(bend, mixed ? 1 : 0, BEND);
    return () => run.stop();
  }, [bend, draw, filled, mixed, reduced]);

  useEffect(() => {
    press.set(held && !reduced ? SUNK : 1);
  }, [held, press, reduced]);

  useEffect(() => {
    if (!held) return;
    const release = () => setHeld(false);
    window.addEventListener("blur", release);
    document.addEventListener("visibilitychange", release);
    return () => {
      window.removeEventListener("blur", release);
      document.removeEventListener("visibilitychange", release);
    };
  }, [held]);

  const release = () => setHeld(false);

  return {
    checked: current,
    draw,
    bend,
    press,
    root: {
      onPointerDown: () => {
        if (!disabled) setHeld(true);
      },
      onPointerUp: release,
      onPointerLeave: release,
      onPointerCancel: release,
    },
    input: {
      ref: field,
      type: "checkbox",
      checked: current === true,
      disabled,
      onChange: () => {
        const next = current !== true;
        setInternal(next);
        onCheckedChange?.(next);
      },
      onKeyDown: (event) => {
        if (event.key === " " && !event.repeat) setHeld(true);
      },
      onKeyUp: release,
      onBlur: release,
    },
  };
}

function useStroke(bend: MotionValue<number>) {
  const at = (i: number) => (b: number) => TICK[i] + (DASH[i] - TICK[i]) * b;
  const x1 = useTransform(bend, at(0));
  const y1 = useTransform(bend, at(1));
  const x2 = useTransform(bend, at(2));
  const y2 = useTransform(bend, at(3));
  const x3 = useTransform(bend, at(4));
  const y3 = useTransform(bend, at(5));
  return useMotionTemplate`M${x1} ${y1}L${x2} ${y2}L${x3} ${y3}`;
}

export type CheckboxProps = UseCheckboxOptions & {
  children?: ReactNode;
  label?: string;
  name?: string;
  value?: string;
  className?: string;
};

export function Checkbox({
  children,
  label,
  name,
  value,
  className = "",
  ...options
}: CheckboxProps) {
  const { draw, bend, press, root, input } = useCheckbox(options);
  const d = useStroke(bend);
  const lit = useTransform(draw, [0, 0.05], [0, 1]);
  const plate = useTransform(draw, [0, 0.4], [1, 0]);
  const ink = useTransform(draw, [0.4, 0.86], [0, 1]);
  const wet = useTransform(draw, [0.4, 0.42], [0, 1]);

  return (
    <label
      {...root}
      style={{ WebkitTapHighlightColor: "transparent" }}
      className={`relative inline-flex cursor-pointer select-none items-start gap-3 has-[:disabled]:cursor-default has-[:disabled]:opacity-50 ${className}`}
    >
      <input
        {...input}
        name={name}
        value={value}
        aria-label={children ? undefined : label}
        className="peer absolute left-0 top-0 size-[22px] cursor-pointer appearance-none opacity-0 disabled:cursor-default"
      />
      <motion.span
        aria-hidden
        style={{ scale: press }}
        className="relative size-[22px] shrink-0 rounded-[7px] outline-offset-2 outline-[#0F6FFF] peer-focus-visible:outline-2 peer-focus-visible:outline-solid dark:outline-[#2E8BFF]"
      >
        <motion.span style={{ opacity: lit }} className="absolute inset-0 rounded-[7px] bg-[#0F6FFF]" />
        <motion.span
          style={{ scale: plate }}
          className="absolute inset-0 rounded-[7px] border border-black/[0.18] bg-white dark:border-white/[0.24] dark:bg-[#0A0A0A]"
        />
        <svg viewBox="0 0 12 12" fill="none" className="absolute inset-[3px] size-4 overflow-visible">
          <motion.path
            d={d}
            stroke="#fff"
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ pathLength: ink, opacity: wet }}
          />
        </svg>
      </motion.span>
      {children ? (
        <span className="min-w-0 text-[14px] leading-[22px] text-[#171717] dark:text-[#EDEDED]">
          {children}
        </span>
      ) : null}
    </label>
  );
}
