"use client";

import { useEffect, useRef, useState, type ButtonHTMLAttributes } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

const SWING = { type: "spring", stiffness: 250, damping: 4.4, mass: 0.5, restDelta: 0.05 } as const;
const HUSH = { type: "spring", visualDuration: 0.16, bounce: 0 } as const;
const CLAPPER = { stiffness: 280, damping: 9, mass: 0.5 } as const;
const PRESS = { type: "spring", stiffness: 800, damping: 28, mass: 0.5 } as const;
const GROW = { type: "spring", visualDuration: 0.26, bounce: 0.4 } as const;
const SHRINK = { type: "spring", visualDuration: 0.16, bounce: 0 } as const;
const DIGIT = { duration: 0.16, ease: [0.23, 1, 0.32, 1] } as const;
const INSTANT = { duration: 0 } as const;

const PUSH = 480;
const HARDEST = 760;
const LOOSE = 1.7;

const BODY =
  "M56,104a72,72,0,0,1,144,0c0,35.82,8.3,64.6,14.9,76A8,8,0,0,1,208,192H48a8,8,0,0,1-6.88-12C47.71,168.6,56,139.81,56,104Z";
const TONGUE = "M96,192a32,32,0,0,0,64,0";

export function useBell(count: number) {
  const reduced = useReducedMotion();
  const angle = useMotionValue(0);
  const follower = useSpring(angle, CLAPPER);
  const tongue = useTransform(() => Math.max(-26, Math.min(26, (angle.get() - follower.get()) * LOOSE)));
  const last = useRef(count);

  useEffect(() => {
    const more = count > last.current;
    const same = count === last.current;
    last.current = count;
    if (same || reduced) return;
    if (!more) {
      animate(angle, 0, HUSH);
      return;
    }
    const now = angle.getVelocity();
    const velocity = Math.max(-HARDEST, Math.min(HARDEST, now + (now < 0 ? -PUSH : PUSH)));
    animate(angle, 0, { ...SWING, velocity });
  }, [angle, count, reduced]);

  useEffect(() => () => angle.stop(), [angle]);

  return { angle, tongue };
}

export type BellProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
> & {
  count: number;
  max?: number;
  label?: string;
};

export function Bell({ count, max = 9, label = "Notifications", className = "", ...rest }: BellProps) {
  const reduced = useReducedMotion();
  const { angle, tongue } = useBell(count);
  const shown = count > 0;
  const text = count > max ? `${max}+` : String(count);
  const [kept, setKept] = useState(text);
  if (shown && kept !== text) setKept(text);

  const size = useMotionValue(shown ? 1 : 0);
  const hole = useTransform(size, (v) => Math.max(0, v) * 9.5);
  const mask = useMotionTemplate`radial-gradient(circle at 31px 11px, transparent ${hole}px, #000 calc(${hole}px + 0.5px))`;

  useEffect(() => {
    if (reduced) {
      size.set(shown ? 1 : 0);
      return;
    }
    const run = animate(size, shown ? 1 : 0, shown ? GROW : SHRINK);
    return () => run.stop();
  }, [reduced, shown, size]);

  return (
    <motion.button
      type="button"
      {...rest}
      aria-label={shown ? `${label}, ${count} new` : label}
      whileTap={reduced ? undefined : { scale: 0.9 }}
      transition={PRESS}
      style={{ WebkitTapHighlightColor: "transparent" }}
      className={`relative grid size-11 shrink-0 cursor-pointer select-none place-items-center rounded-[12px] bg-black/[0.05] text-[#171717] outline-none transition-colors duration-150 hover:bg-black/[0.08] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[#0F6FFF] dark:bg-white/[0.08] dark:text-[#EDEDED] dark:hover:bg-white/[0.12] dark:focus-visible:outline-[#2E8BFF] ${className}`}
    >
      <span aria-hidden className="relative block size-[26px]">
        <motion.span style={{ maskImage: mask, WebkitMaskImage: mask }} className="absolute -inset-2 p-2">
          <motion.svg
            viewBox="0 0 256 256"
            fill="none"
            stroke="currentColor"
            strokeWidth="16"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ rotate: angle, transformOrigin: "50% 10%" }}
            className="size-[26px] overflow-visible"
          >
            <path d={BODY} />
            <motion.path d={TONGUE} style={{ x: tongue }} />
          </motion.svg>
        </motion.span>
        <motion.span
          style={{ scale: size }}
          className="absolute left-[15px] top-[-5px] grid size-4 place-items-center overflow-hidden rounded-full bg-[#0F6FFF] text-[10px] font-semibold leading-none tabular-nums text-white"
        >
          <AnimatePresence initial={false}>
            <motion.span
              key={kept}
              initial={{ y: 7, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -7, opacity: 0 }}
              transition={reduced ? INSTANT : DIGIT}
              className="col-start-1 row-start-1"
            >
              {kept}
            </motion.span>
          </AnimatePresence>
        </motion.span>
      </span>
    </motion.button>
  );
}
