"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";

const SOFT = [0.4, 0, 0.1, 1] as const;
const LEAD = { duration: 0.3, ease: SOFT } as const;
const TRAIL = { duration: 0.38, ease: SOFT } as const;

const SEG =
  "px-3 py-[7px] text-center text-[13px] font-medium leading-[18px] tracking-[-0.01em] whitespace-nowrap";

export type SegmentedOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

export type SegmentedControlProps = {
  options: SegmentedOption[];
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
};

export function SegmentedControl({
  options,
  label,
  value,
  defaultValue,
  onValueChange,
  className = "",
}: SegmentedControlProps) {
  const count = Math.max(1, options.length);
  const template = `repeat(${count}, minmax(0, 1fr))`;

  const [internal, setInternal] = useState(
    () => defaultValue ?? options[0]?.value ?? "",
  );
  const [hovered, setHovered] = useState(-1);

  const controlled = value !== undefined;
  const current = controlled ? value : internal;
  const found = options.findIndex((o) => o.value === current);
  const index = found < 0 ? 0 : found;

  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const emit = useRef(onValueChange);
  emit.current = onValueChange;

  const reduced = useReducedMotion();
  const left = useMotionValue(index);
  const right = useMotionValue(index + 1);
  const cut = useTransform([left, right], ([l, r]: number[]) => {
    const part = 100 / count;
    return `inset(0 ${(count - r) * part}% 0 ${l * part}% round 6px)`;
  });

  const face = useTransform([left, right], ([l, r]: number[]) => {
    const part = 100 / count;
    return `inset(1px calc(${(count - r) * part}% + 1px) 1px calc(${l * part}% + 1px) round 5px)`;
  });

  const last = useRef(index);
  useEffect(() => {
    const forward = index >= last.current;
    last.current = index;
    if (reduced) {
      left.set(index);
      right.set(index + 1);
      return;
    }
    const near = animate(left, index, forward ? TRAIL : LEAD);
    const far = animate(right, index + 1, forward ? LEAD : TRAIL);
    return () => {
      near.stop();
      far.stop();
    };
  }, [index, reduced, left, right]);

  const select = useCallback(
    (next: string) => {
      if (!controlled) setInternal(next);
      if (next !== current) emit.current?.(next);
    },
    [controlled, current],
  );

  const seek = useCallback(
    (from: number, dir: number) => {
      let i = from;
      for (let k = 0; k < count; k++) {
        i = (i + dir + count) % count;
        if (!options[i]?.disabled) return i;
      }
      return from;
    },
    [count, options],
  );

  const go = useCallback(
    (i: number) => {
      const option = options[i];
      if (!option || option.disabled) return;
      buttons.current[i]?.focus();
      select(option.value);
    },
    [options, select],
  );

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      go(seek(i, 1));
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      go(seek(i, -1));
    } else if (e.key === "Home") {
      e.preventDefault();
      go(seek(count - 1, 1));
    } else if (e.key === "End") {
      e.preventDefault();
      go(seek(0, -1));
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`relative inline-block select-none rounded-[9px] border border-transparent p-[3px] ${className}`}
    >
      <div
        className="relative grid"
        style={{ gridTemplateColumns: template, touchAction: "manipulation" }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
        >
          <motion.div
            className="absolute inset-0 bg-[#F0F0F0] dark:bg-[#272727]"
            style={{ clipPath: cut }}
          />
          <motion.div
            className="absolute inset-0 bg-white dark:bg-[#272727]"
            style={{ clipPath: face }}
          />
        </div>
        {options.map((option, i) => (
          <span
            key={option.value}
            aria-hidden
            className={`${SEG} pointer-events-none relative transition-colors duration-150 ${
              option.disabled
                ? "text-neutral-300 dark:text-neutral-600"
                : hovered === i || i === index
                  ? "text-neutral-900 dark:text-neutral-100"
                  : "text-neutral-500 dark:text-neutral-400"
            }`}
          >
            {option.label}
          </span>
        ))}

        <div
          className="absolute inset-0 grid"
          style={{ gridTemplateColumns: template }}
          onPointerLeave={() => setHovered(-1)}
        >
          {options.map((option, i) => (
            <button
              key={option.value}
              ref={(node) => {
                buttons.current[i] = node;
              }}
              type="button"
              role="radio"
              aria-checked={i === index}
              aria-disabled={option.disabled || undefined}
              tabIndex={i === index ? 0 : -1}
              onClick={() => !option.disabled && select(option.value)}
              onKeyDown={(e) => onKeyDown(e, i)}
              onPointerEnter={() => !option.disabled && setHovered(i)}
              className="cursor-default rounded-[6px] outline-none focus-visible:bg-[#0F6FFF]/[0.06] focus-visible:shadow-[inset_0_0_0_1px_#0F6FFF] dark:focus-visible:bg-[#0F6FFF]/[0.08]"
            >
              <span className="sr-only">{option.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
