"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";

const CLOSE = { type: "spring", visualDuration: 0.28, bounce: 0.24 } as const;
const OPEN = { type: "spring", visualDuration: 0.28, bounce: 0 } as const;
const SINK = { type: "spring", visualDuration: 0.12, bounce: 0 } as const;
const RISE = { type: "spring", stiffness: 700, damping: 28, mass: 0.5 } as const;

const SUNK = 0.84;
const GIVE = 0.992;
const HINT = 0.08;
const DOT = 0.38;

export type UseRadioGroupOptions = {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
};

export function useRadioGroup({ value, defaultValue = "", onValueChange, name }: UseRadioGroupOptions = {}) {
  const id = useId();
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  const group = name ?? id;

  const item = (option: string, disabled = false) => ({
    type: "radio" as const,
    name: group,
    value: option,
    checked: option === current,
    disabled,
    onChange: () => {
      setInternal(option);
      onValueChange?.(option);
    },
  });

  return { value: current, item };
}

export type RadioMarkState = {
  draw: MotionValue<number>;
  press: MotionValue<number>;
  root: {
    onPointerDown: () => void;
    onPointerUp: () => void;
    onPointerLeave: () => void;
    onPointerCancel: () => void;
  };
};

export function useRadioMark(checked: boolean, disabled = false): RadioMarkState {
  const reduced = useReducedMotion();
  const [held, setHeld] = useState(false);
  const draw = useMotionValue(checked ? 1 : 0);
  const press = useMotionValue(1);

  useEffect(() => {
    const target = checked ? 1 : held ? HINT : 0;
    if (reduced) {
      draw.set(checked ? 1 : 0);
      return;
    }
    const run = animate(draw, target, checked ? CLOSE : OPEN);
    return () => run.stop();
  }, [checked, draw, held, reduced]);

  useEffect(() => {
    if (reduced) {
      press.set(1);
      return;
    }
    const run = held
      ? animate(press, SUNK, SINK)
      : animate(press, 1, RISE);
    return () => run.stop();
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
    draw,
    press,
    root: {
      onPointerDown: () => {
        if (!disabled) setHeld(true);
      },
      onPointerUp: release,
      onPointerLeave: release,
      onPointerCancel: release,
    },
  };
}

export type RadioOption = {
  value: string;
  label: string;
  note?: string;
  end?: ReactNode;
  disabled?: boolean;
};

type RowProps = {
  option: RadioOption;
  input: ReturnType<ReturnType<typeof useRadioGroup>["item"]>;
};

function Row({ option, input }: RowProps) {
  const { draw, press, root } = useRadioMark(input.checked, input.disabled);
  const lit = useTransform(draw, [0, 0.05], [0, 1]);
  const plate = useTransform(draw, (v) => Math.min(1, 1 - (v > 1 ? 1 + (v - 1) * 1.5 : v) * (1 - DOT)));
  const cap = useTransform(draw, [0.3, 0.7], [0, 1]);
  const seat = useTransform(draw, [0.1, 0.9], [0, 1]);
  const spread = useTransform(draw, (v) => 0.975 + 0.025 * Math.min(1, v));
  const give = useTransform(press, (v) => 1 - (Math.max(0, 1 - v) / (1 - SUNK)) * (1 - GIVE));

  return (
    <motion.label
      {...root}
      style={{ scale: give, WebkitTapHighlightColor: "transparent" }}
      className="relative flex cursor-pointer select-none items-start gap-3 p-3 has-[:disabled]:cursor-default has-[:disabled]:opacity-50"
    >
      <motion.span
        aria-hidden
        style={{ opacity: seat, scale: spread }}
        className="absolute inset-0 rounded-[11px] bg-black/[0.05] dark:bg-white/[0.08]"
      />
      <input
        {...input}
        className="peer absolute left-3 top-3 size-[22px] cursor-pointer appearance-none opacity-0 disabled:cursor-default"
      />
      <motion.span
        aria-hidden
        style={{ scale: press }}
        className="relative size-[22px] shrink-0 rounded-full outline-offset-2 outline-[#0F6FFF] peer-focus-visible:outline-2 peer-focus-visible:outline-solid dark:outline-[#2E8BFF]"
      >
        <motion.span style={{ opacity: lit }} className="absolute inset-0 rounded-full bg-[#0F6FFF]" />
        <motion.span
          style={{ scale: plate }}
          className="absolute inset-0 rounded-full border border-black/[0.18] bg-white dark:border-white/[0.24] dark:bg-[#0A0A0A]"
        >
          <motion.span style={{ opacity: cap }} className="absolute -inset-px rounded-full bg-white" />
        </motion.span>
      </motion.span>
      <span className="relative min-w-0 flex-1">
        <span className="block text-[14px] leading-[22px] text-[#171717] dark:text-[#EDEDED]">{option.label}</span>
        {option.note ? (
          <span className="block text-[12.5px] leading-[18px] text-[#7D7D7D] dark:text-[#8F8F8F]">{option.note}</span>
        ) : null}
      </span>
      {option.end ? (
        <span className="relative text-[13px] leading-[22px] tabular-nums text-[#4C4C4C] dark:text-[#A1A1A1]">{option.end}</span>
      ) : null}
    </motion.label>
  );
}

export type RadioGroupProps = UseRadioGroupOptions & {
  options: readonly RadioOption[];
  label: string;
  className?: string;
};

export function RadioGroup({ options, label, className = "", ...state }: RadioGroupProps) {
  const { item } = useRadioGroup(state);

  return (
    <div role="radiogroup" aria-label={label} className={`grid gap-1 ${className}`}>
      {options.map((option) => (
        <Row key={option.value} option={option} input={item(option.value, option.disabled)} />
      ))}
    </div>
  );
}
