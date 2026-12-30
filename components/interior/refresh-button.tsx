"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, type AnimationPlaybackControls } from "motion/react";

const WIND = { type: "spring", visualDuration: 0.16, bounce: 0 } as const;
const LAND = { type: "spring", stiffness: 130, damping: 15, mass: 0.7 } as const;
const PRESS = { type: "spring", stiffness: 800, damping: 28, mass: 0.5 } as const;

const PULL = 32;
const TURN = 0.62;
const SPEED = 360 / TURN;
const ROOM = 110;

export type UseRefreshOptions = {
  onRefresh: () => Promise<unknown> | void;
};

export function useRefresh({ onRefresh }: UseRefreshOptions) {
  const reduced = useReducedMotion();
  const rotate = useMotionValue(0);
  const [busy, setBusy] = useState(false);
  const [held, setHeld] = useState(false);
  const working = useRef(false);
  const alive = useRef(true);
  const run = useRef<AnimationPlaybackControls | null>(null);
  const work = useRef(onRefresh);
  work.current = onRefresh;

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
      run.current?.stop();
    };
  }, []);

  const move = useCallback(
    (to: number, how: Parameters<typeof animate>[2]) => {
      run.current?.stop();
      run.current = animate(rotate, to, how as typeof WIND);
    },
    [rotate],
  );

  const rest = useCallback(() => Math.round(rotate.get() / 360) * 360, [rotate]);

  const release = useCallback(() => {
    setHeld(false);
    if (!working.current && !reduced) move(rest(), WIND);
  }, [move, reduced, rest]);

  const refresh = useCallback(async () => {
    if (working.current) return;
    working.current = true;
    setBusy(true);
    const from = rotate.get();
    if (!reduced) {
      run.current?.stop();
      run.current = animate(rotate, from + 360, { duration: TURN, ease: "linear", repeat: Infinity, repeatType: "loop" });
    }
    const turned = new Promise((resolve) => setTimeout(resolve, reduced ? 0 : TURN * 700));
    try {
      await Promise.all([work.current(), turned]);
    } finally {
      working.current = false;
      if (alive.current) {
        setBusy(false);
        if (!reduced) {
          const now = rotate.get();
          let stop = Math.ceil(now / 360) * 360;
          if (stop - now < ROOM) stop += 360;
          move(stop, { ...LAND, velocity: SPEED });
        }
      }
    }
  }, [move, reduced, rotate]);

  return {
    rotate,
    busy,
    held,
    refresh,
    button: {
      "aria-busy": busy,
      onClick: () => void refresh(),
      onPointerDown: () => {
        setHeld(true);
        if (!working.current && !reduced) move(rest() - PULL, WIND);
      },
      onPointerLeave: () => {
        if (held) release();
      },
      onPointerCancel: release,
      onPointerUp: () => setHeld(false),
    },
  };
}

export type RefreshButtonProps = UseRefreshOptions & {
  label?: string;
  className?: string;
};

export function RefreshButton({ onRefresh, label = "Refresh", className = "" }: RefreshButtonProps) {
  const reduced = useReducedMotion();
  const { rotate, busy, held, button } = useRefresh({ onRefresh });

  return (
    <motion.button
      type="button"
      aria-label={label}
      {...button}
      animate={{ scale: held && !reduced ? 0.9 : 1 }}
      transition={PRESS}
      style={{ WebkitTapHighlightColor: "transparent" }}
      className={`grid size-9 shrink-0 cursor-pointer select-none place-items-center rounded-[10px] bg-black/[0.05] text-[#171717] outline-none transition-colors duration-150 hover:bg-black/[0.08] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[#0F6FFF] dark:bg-white/[0.08] dark:text-[#EDEDED] dark:hover:bg-white/[0.12] dark:focus-visible:outline-[#2E8BFF] ${className}`}
    >
      <motion.svg
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ rotate }}
        className={`size-5 transition-opacity duration-150 ${busy && reduced ? "opacity-40" : ""}`}
      >
        <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 8.9" />
        <path d="M19.5 4.4v4.5H15" />
      </motion.svg>
    </motion.button>
  );
}
