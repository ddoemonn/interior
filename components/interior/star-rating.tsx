"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";

const FOLLOW = { type: "spring", visualDuration: 0.2, bounce: 0 } as const;
const PRESS = { stiffness: 900, damping: 22, mass: 0.5 } as const;

const SUNK = 0.8;
const RIPPLE = 0.18;
const FADE = 0.55;
const LAG = 0.032;

const STAR =
  "M12 2.6c.5 0 .93.28 1.15.72l2.3 4.67 5.15.75c1.05.15 1.47 1.44.71 2.18l-3.73 3.63.88 5.13c.18 1.05-.92 1.84-1.86 1.35L12 18.61l-4.6 2.42c-.94.5-2.04-.3-1.86-1.35l.88-5.13-3.73-3.63c-.76-.74-.34-2.03.71-2.18l5.15-.75 2.3-4.67c.22-.44.65-.72 1.15-.72Z";

export type UseStarRatingOptions = {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  max?: number;
  half?: boolean;
  size?: number;
  gap?: number;
  label?: string;
  readOnly?: boolean;
};

export type StarStrike = { star: number; count: number };

export function useStarRating({
  value,
  defaultValue = 0,
  onValueChange,
  max = 5,
  half = true,
  size = 28,
  gap = 6,
  label = "Rating",
  readOnly = false,
}: UseStarRatingOptions = {}) {
  const reduced = useReducedMotion();
  const [internal, setInternal] = useState(defaultValue);
  const [preview, setPreview] = useState<number | null>(null);
  const [held, setHeld] = useState(-1);
  const [strike, setStrike] = useState<StarStrike>({ star: -1, count: 0 });
  const current = value ?? internal;
  const shown = preview ?? current;
  const step = half ? 0.5 : 1;
  const level = useMotionValue(current);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduced) {
      level.set(shown);
      return;
    }
    const run = animate(level, shown, FOLLOW);
    return () => run.stop();
  }, [level, reduced, shown]);

  useEffect(() => {
    if (held < 0) return;
    const drop = () => {
      setHeld(-1);
      setPreview(null);
    };
    window.addEventListener("blur", drop);
    return () => window.removeEventListener("blur", drop);
  }, [held]);

  const read = (clientX: number) => {
    const box = root.current?.getBoundingClientRect();
    if (!box) return current;
    const x = Math.min(box.width - 1, Math.max(0, clientX - box.left));
    const star = Math.min(max - 1, Math.floor(x / (size + gap)));
    const left = half && x - star * (size + gap) < size / 2;
    return star + (left ? 0.5 : 1);
  };

  const commit = (next: number) => {
    const settled = Math.min(max, Math.max(0, next));
    if (settled === current) return;
    setInternal(settled);
    onValueChange?.(settled);
  };

  const valueText = current ? `${current} out of ${max}` : "Not rated";

  const props = readOnly
    ? { role: "img" as const, "aria-label": `${label}: ${valueText}` }
    : {
        role: "slider" as const,
        tabIndex: 0,
        "aria-label": label,
        "aria-valuemin": 0,
        "aria-valuemax": max,
        "aria-valuenow": current,
        "aria-valuetext": valueText,
        onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
          if (event.pointerType !== "touch") setPreview(read(event.clientX));
        },
        onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
          if (event.button !== 0) return;
          const at = read(event.clientX);
          setPreview(at);
          setHeld(Math.ceil(at) - 1);
        },
        onPointerUp: (event: PointerEvent<HTMLDivElement>) => {
          setHeld(-1);
          if (event.pointerType === "touch") setPreview(null);
        },
        onPointerLeave: () => {
          setHeld(-1);
          setPreview(null);
        },
        onPointerCancel: () => {
          setHeld(-1);
          setPreview(null);
        },
        onClick: (event: { clientX: number }) => {
          const next = read(event.clientX);
          setStrike((was) => ({ star: Math.ceil(next) - 1, count: was.count + 1 }));
          commit(next);
        },
        onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
          const digit = Number(event.key);
          if (event.key === "ArrowRight" || event.key === "ArrowUp") commit(current + step);
          else if (event.key === "ArrowLeft" || event.key === "ArrowDown") commit(current - step);
          else if (event.key === "Home") commit(0);
          else if (event.key === "End") commit(max);
          else if (event.key !== " " && Number.isInteger(digit) && digit <= max) commit(digit);
          else return;
          event.preventDefault();
          setPreview(null);
        },
      };

  return { root, props, level, shown, current, held, strike, max, size, gap };
}

type StarProps = {
  index: number;
  size: number;
  level: MotionValue<number>;
  held: boolean;
  strike: StarStrike;
};

function Star({ index, size, level, held, strike }: StarProps) {
  const reduced = useReducedMotion();
  const press = useSpring(1, PRESS);
  const wave = useMotionValue(1);
  const scale = useTransform(() => press.get() * wave.get());
  const clip = useTransform(level, (v) => {
    const part = Math.min(1, Math.max(0, v - index));
    return `inset(0 ${(1 - part) * 100}% 0 0)`;
  });

  useEffect(() => {
    press.set(held && !reduced ? SUNK : 1);
  }, [held, press, reduced]);

  useEffect(() => {
    const away = strike.star - index;
    if (!strike.count || away <= 0 || reduced) return;
    const depth = RIPPLE * FADE ** (away - 1);
    const run = animate(wave, [wave.get(), 1 - depth, 1], {
      duration: 0.3,
      times: [0, 0.35, 1],
      delay: away * LAG,
      ease: "easeInOut",
    });
    return () => run.stop();
  }, [index, reduced, strike, wave]);

  return (
    <motion.span aria-hidden style={{ scale, width: size, height: size }} className="relative block shrink-0">
      <svg viewBox="0 0 24 24" className="absolute inset-0 size-full fill-[#E2E2E2] dark:fill-[#2B2B2B]">
        <path d={STAR} />
      </svg>
      <motion.svg viewBox="0 0 24 24" style={{ clipPath: clip }} className="absolute inset-0 size-full fill-[#0F6FFF]">
        <path d={STAR} />
      </motion.svg>
    </motion.span>
  );
}

export type StarRatingProps = UseStarRatingOptions & { className?: string };

export function StarRating({ className = "", ...options }: StarRatingProps) {
  const { root, props, level, held, strike, max, size, gap } = useStarRating(options);

  return (
    <div
      ref={root}
      {...props}
      style={{ gap, touchAction: "manipulation", WebkitTapHighlightColor: "transparent" }}
      className={`inline-flex select-none rounded-[6px] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-4 focus-visible:outline-[#0F6FFF] dark:focus-visible:outline-[#2E8BFF] ${
        options.readOnly ? "" : "cursor-pointer"
      } ${className}`}
    >
      {Array.from({ length: max }, (_, i) => (
        <Star key={i} index={i} size={size} level={level} held={held === i} strike={strike} />
      ))}
    </div>
  );
}
