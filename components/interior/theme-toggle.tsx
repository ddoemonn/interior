"use client";

import { useEffect, useId, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "motion/react";

const PASS = { type: "spring", visualDuration: 0.42, bounce: 0.18 } as const;
const PRESS = { type: "spring", stiffness: 800, damping: 28, mass: 0.5 } as const;

const HINT = 0.12;
const RAYS = 8;

const clamp = (v: number) => Math.min(1, Math.max(0, v));

export type UseThemeToggleOptions = {
  dark?: boolean;
  defaultDark?: boolean;
  onDarkChange?: (dark: boolean) => void;
};

export function useThemeToggle({ dark, defaultDark = false, onDarkChange }: UseThemeToggleOptions = {}) {
  const reduced = useReducedMotion();
  const [internal, setInternal] = useState(defaultDark);
  const [held, setHeld] = useState(false);
  const current = dark ?? internal;
  const pass = useMotionValue(current ? 1 : 0);

  useEffect(() => {
    if (reduced) {
      pass.set(current ? 1 : 0);
      return;
    }
    const run = animate(pass, current ? (held ? 1 - HINT : 1) : held ? HINT : 0, PASS);
    return () => run.stop();
  }, [current, held, pass, reduced]);

  useEffect(() => {
    if (!held) return;
    const release = () => setHeld(false);
    window.addEventListener("blur", release);
    return () => window.removeEventListener("blur", release);
  }, [held]);

  const release = () => setHeld(false);

  return {
    dark: current,
    pass,
    held,
    button: {
      role: "switch" as const,
      "aria-checked": current,
      onClick: () => {
        setInternal(!current);
        onDarkChange?.(!current);
      },
      onPointerDown: () => setHeld(true),
      onPointerUp: release,
      onPointerLeave: release,
      onPointerCancel: release,
    },
  };
}

function Ray({ index, pass }: { index: number; pass: MotionValue<number> }) {
  const start = 0.05 + index * 0.05;
  const left = useTransform(pass, (v) => 1 - clamp((v - start) / 0.22));
  const y1 = useTransform(left, (v) => 5.1 - 1.2 * v);
  const y2 = useTransform(left, (v) => 5.1 - 3.4 * v);
  const opacity = useTransform(left, [0, 0.15], [0, 1]);

  return (
    <g transform={`rotate(${(index * 360) / RAYS} 12 12)`}>
      <motion.line x1="12" x2="12" y1={y1} y2={y2} style={{ opacity }} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </g>
  );
}

export type ThemeToggleProps = UseThemeToggleOptions & {
  label?: string;
  className?: string;
};

export function ThemeToggle({ label = "Dark theme", className = "", ...options }: ThemeToggleProps) {
  const id = useId();
  const reduced = useReducedMotion();
  const { pass, held, button } = useThemeToggle(options);
  const disc = useTransform(pass, (v) => 4.4 + 4.1 * clamp((v - 0.2) / 0.8));
  const cx = useTransform(pass, (v) => 25 - 9 * clamp((v - 0.15) / 0.85) - Math.max(0, v - 1) * 6);
  const cy = useTransform(pass, (v) => 0 + 7.6 * clamp((v - 0.15) / 0.85) + Math.max(0, v - 1) * 5);

  return (
    <motion.button
      type="button"
      aria-label={label}
      {...button}
      animate={{ scale: held && !reduced ? 0.9 : 1 }}
      transition={PRESS}
      style={{ WebkitTapHighlightColor: "transparent" }}
      className={`grid size-11 shrink-0 cursor-pointer select-none place-items-center rounded-[12px] bg-current/[0.06] outline-none transition-[background-color] duration-150 hover:bg-current/[0.1] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[#0F6FFF] ${className}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden className="size-6">
        <mask id={id}>
          <rect width="24" height="24" fill="#fff" />
          <motion.circle cx={cx} cy={cy} r="7.4" fill="#000" />
        </mask>
        <motion.circle cx="12" cy="12" r={disc} fill="currentColor" mask={`url(#${id})`} />
        {Array.from({ length: RAYS }, (_, i) => (
          <Ray key={i} index={i} pass={pass} />
        ))}
      </svg>
    </motion.button>
  );
}
