"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { animate, motion, useReducedMotion, type AnimationPlaybackControls } from "motion/react";

const TRAVEL = { type: "spring", visualDuration: 0.5, bounce: 0 } as const;
const FLIP = { type: "spring", visualDuration: 0.36, bounce: 0.3 } as const;
const SHOW = { type: "spring", visualDuration: 0.22, bounce: 0.2 } as const;
const PRESS = { type: "spring", stiffness: 800, damping: 28, mass: 0.5 } as const;
const INSTANT = { duration: 0 } as const;

const FORGET = 60;

export type UseBackToTopOptions = {
  target?: RefObject<HTMLElement | null>;
  after?: number;
};

export function useBackToTop({ target, after = 160 }: UseBackToTopOptions = {}) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(false);
  const [place, setPlace] = useState<number | null>(null);
  const kept = useRef<number | null>(null);
  const run = useRef<AnimationPlaybackControls | null>(null);

  const read = useCallback(() => (target ? (target.current?.scrollTop ?? 0) : window.scrollY), [target]);
  const write = useCallback(
    (y: number) => {
      if (target) target.current?.scrollTo({ top: y, behavior: "instant" });
      else window.scrollTo({ top: y, behavior: "instant" });
    },
    [target],
  );

  const keep = useCallback((y: number | null) => {
    kept.current = y;
    setPlace(y);
  }, []);

  const look = useCallback(() => {
    if (run.current) return;
    const y = read();
    if (kept.current !== null && y > FORGET) keep(null);
    setShown(y > after || kept.current !== null);
  }, [after, keep, read]);

  useEffect(() => {
    const node: HTMLElement | Window | null = target ? target.current : window;
    if (!node) return;
    const interrupt = () => {
      if (!run.current) return;
      run.current.stop();
      run.current = null;
      look();
    };
    look();
    node.addEventListener("scroll", look, { passive: true });
    node.addEventListener("wheel", interrupt, { passive: true });
    node.addEventListener("touchstart", interrupt, { passive: true });
    return () => {
      node.removeEventListener("scroll", look);
      node.removeEventListener("wheel", interrupt);
      node.removeEventListener("touchstart", interrupt);
      run.current?.stop();
      run.current = null;
    };
  }, [look, target]);

  const press = useCallback(() => {
    const y = read();
    const to = kept.current ?? 0;
    keep(kept.current === null ? y : null);
    run.current?.stop();
    if (reduced) {
      run.current = null;
      write(to);
      return;
    }
    run.current = animate(y, to, {
      ...TRAVEL,
      onUpdate: write,
      onComplete: () => {
        run.current = null;
        look();
      },
    });
  }, [keep, look, read, reduced, write]);

  return { shown, returning: place !== null, press };
}

export type BackToTopProps = UseBackToTopOptions & {
  label?: string;
  returnLabel?: string;
  className?: string;
};

export function BackToTop({
  label = "Back to top",
  returnLabel = "Back to where you were",
  className = "",
  ...options
}: BackToTopProps) {
  const reduced = useReducedMotion();
  const { shown, returning, press } = useBackToTop(options);

  return (
    <motion.div
      initial={false}
      animate={{ opacity: shown ? 1 : 0, scale: shown || reduced ? 1 : 0.8 }}
      transition={reduced ? INSTANT : SHOW}
      inert={!shown}
      className={`w-fit ${className}`}
    >
      <motion.button
        type="button"
        aria-label={returning ? returnLabel : label}
        onClick={press}
        whileTap={reduced ? undefined : { scale: 0.88 }}
        transition={PRESS}
        style={{ WebkitTapHighlightColor: "transparent" }}
        className="grid size-10 cursor-pointer select-none place-items-center rounded-full bg-[#171717] text-white outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-[#0F6FFF] dark:bg-[#EDEDED] dark:text-[#0A0A0A] dark:focus-visible:outline-[#2E8BFF]"
      >
        <motion.svg
          aria-hidden
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{ rotate: returning ? 180 : 0 }}
          transition={reduced ? INSTANT : FLIP}
          className="size-5"
        >
          <path d="M12 19V5M6 11l6-6 6 6" />
        </motion.svg>
      </motion.button>
    </motion.div>
  );
}
