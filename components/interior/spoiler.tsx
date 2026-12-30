"use client";

import { useEffect, useRef, useState, type PointerEvent, type MouseEvent, type ReactNode } from "react";
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useTransform } from "motion/react";

const OPEN = { type: "spring", visualDuration: 0.42, bounce: 0 } as const;
const SHUT = { type: "spring", visualDuration: 0.3, bounce: 0 } as const;

const PEEK = 13;
const SOFT = 14;

export type UseSpoilerOptions = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function useSpoiler({ open, defaultOpen = false, onOpenChange }: UseSpoilerOptions = {}) {
  const reduced = useReducedMotion();
  const [internal, setInternal] = useState(defaultOpen);
  const [held, setHeld] = useState(false);
  const current = open ?? internal;
  const root = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const radius = useMotionValue(current ? 4000 : 0);
  const settled = useRef(current);

  useEffect(() => {
    const box = root.current;
    if (!box) return;
    const far = Math.hypot(Math.max(x.get(), box.offsetWidth - x.get()), Math.max(y.get(), box.offsetHeight - y.get())) + SOFT;
    if (reduced) {
      radius.set(current ? 4000 : 0);
      return;
    }
    if (radius.get() > far) radius.set(far);
    const changed = settled.current !== current;
    settled.current = current;
    if (!changed && current) {
      radius.set(4000);
      return;
    }
    const run = animate(radius, current ? far : held ? PEEK : 0, {
      ...(current ? OPEN : SHUT),
      onComplete: () => {
        if (current) radius.set(4000);
      },
    });
    return () => run.stop();
  }, [current, held, radius, reduced, x, y]);

  const aim = (clientX: number, clientY: number) => {
    const box = root.current?.getBoundingClientRect();
    if (!box) return;
    x.set(clientX - box.left);
    y.set(clientY - box.top);
  };

  const release = () => setHeld(false);

  return {
    open: current,
    x,
    y,
    radius,
    button: {
      ref: root,
      "aria-expanded": current,
      onPointerDown: (event: PointerEvent) => {
        aim(event.clientX, event.clientY);
        setHeld(true);
      },
      onPointerUp: release,
      onPointerLeave: release,
      onPointerCancel: release,
      onClick: (event: MouseEvent) => {
        if (event.detail === 0 && root.current) {
          x.set(root.current.offsetWidth / 2);
          y.set(root.current.offsetHeight / 2);
        }
        setInternal(!current);
        onOpenChange?.(!current);
      },
    },
  };
}

export type SpoilerProps = UseSpoilerOptions & {
  children: ReactNode;
  label?: string;
  className?: string;
};

export function Spoiler({ children, label = "Hidden, press to show", className = "", ...options }: SpoilerProps) {
  const { open, x, y, radius, button } = useSpoiler(options);
  const inner = useTransform(radius, (r) => Math.max(0, r - SOFT));
  const outer = useTransform(radius, (r) => Math.max(0.01, r));
  const text = useMotionTemplate`radial-gradient(circle at ${x}px ${y}px, #000 ${inner}px, transparent ${outer}px)`;
  const cover = useMotionTemplate`radial-gradient(circle at ${x}px ${y}px, transparent ${inner}px, #000 ${outer}px)`;

  return (
    <button
      type="button"
      {...button}
      aria-label={open ? undefined : label}
      style={{ WebkitTapHighlightColor: "transparent" }}
      className={`group relative inline-block max-w-full cursor-pointer select-none rounded-[6px] px-1.5 text-left align-baseline [font:inherit] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[#0F6FFF] dark:focus-visible:outline-[#2E8BFF] ${className}`}
    >
      <motion.span aria-hidden={!open} style={{ maskImage: text, WebkitMaskImage: text }} className="block">
        {children}
      </motion.span>
      <motion.span
        aria-hidden
        style={{ maskImage: cover, WebkitMaskImage: cover }}
        className="absolute inset-0 rounded-[6px] bg-[#DEDEDE] transition-colors duration-150 group-hover:bg-[#D4D4D4] dark:bg-[#303030] dark:group-hover:bg-[#3A3A3A]"
      />
    </button>
  );
}
