"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const PLACE = { type: "spring", visualDuration: 0.32, bounce: 0 } as const;
const POP = { duration: 0.55, ease: [0.23, 1, 0.32, 1] } as const;
const ROLL = { type: "spring", visualDuration: 0.32, bounce: 0 } as const;
const DROP = { duration: 0.12, ease: "linear" } as const;
const INSTANT = { duration: 0 } as const;
const FLY = { duration: 0.7, ease: [0.16, 1, 0.3, 1] } as const;

const SPARKS = [-158, -112, -68, -22, 24, 70, 114, 160].map((degrees, i) => {
  const angle = (degrees * Math.PI) / 180;
  const reach = 17 + (i % 2) * 7;
  return { x: Math.round(Math.cos(angle) * reach), y: Math.round(Math.sin(angle) * reach), size: 3 + (i % 2) };
});

export type ReactionTone = "pink" | "amber" | "blue" | "violet" | "green" | "orange";

export type Reaction = {
  id: string;
  emoji: string;
  label: string;
  count: number;
  tone?: ReactionTone;
};

export type UseReactionBarOptions = {
  reactions: Reaction[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string | null) => void;
  sort?: boolean;
};

export type ReactionBarState = {
  items: Array<Reaction & { mine: boolean; shown: number }>;
  selected: string | null;
  toggle: (id: string) => void;
};

export function useReactionBar({
  reactions,
  value,
  defaultValue = null,
  onValueChange,
  sort = true,
}: UseReactionBarOptions): ReactionBarState {
  const [inner, setInner] = useState<string | null>(defaultValue);
  const selected = value !== undefined ? value : inner;

  const toggle = useCallback(
    (id: string) => {
      const next = selected === id ? null : id;
      if (value === undefined) setInner(next);
      onValueChange?.(next);
    },
    [onValueChange, selected, value],
  );

  const items = useMemo(() => {
    const withMine = reactions.map((reaction, index) => ({
      ...reaction,
      mine: reaction.id === selected,
      shown: reaction.count + (reaction.id === selected ? 1 : 0),
      index,
    }));
    if (sort) withMine.sort((a, b) => b.shown - a.shown || a.index - b.index);
    return withMine;
  }, [reactions, selected, sort]);

  return { items, selected, toggle };
}

const TINT: Record<ReactionTone, string> = {
  pink: "bg-[#FDE2F0] text-[#C4186F] dark:bg-[#442033] dark:text-[#FF7DC2]",
  amber: "bg-[#FDF1DB] text-[#A66A00] dark:bg-[#443817] dark:text-[#FFC21F]",
  blue: "bg-[#DDEBFF] text-[#0B5CD6] dark:bg-[#142744] dark:text-[#4C9DFF]",
  violet: "bg-[#ECE4FF] text-[#5F25DB] dark:bg-[#302644] dark:text-[#BFA2FF]",
  green: "bg-[#DCF4E7] text-[#058A43] dark:bg-[#123522] dark:text-[#06B457]",
  orange: "bg-[#FFE8DE] text-[#CC3F00] dark:bg-[#442919] dark:text-[#FF9A5C]",
};

const REST =
  "bg-white shadow-[inset_0_0_0_1px_rgba(0,0,0,0.06)] dark:shadow-none text-neutral-600 hover:text-neutral-900 dark:bg-[#151515] dark:text-neutral-400 dark:hover:text-neutral-100";

export type ReactionBarProps = UseReactionBarOptions & {
  label?: string;
  className?: string;
};

export function ReactionBar({
  label = "Reactions",
  className = "",
  ...options
}: ReactionBarProps) {
  const reduced = useReducedMotion();
  const { items, toggle } = useReactionBar(options);
  const touched = useRef(false);
  const flownAt = useRef<Record<string, number>>({});
  const [bursts, setBursts] = useState<Record<string, number>>({});

  return (
    <div role="group" aria-label={label} className={`flex flex-wrap gap-1.5 ${className}`}>
      {items.map((item) => (
        <motion.button
          key={item.id}
          layout={reduced ? false : "position"}
          transition={reduced ? INSTANT : PLACE}
          type="button"
          aria-pressed={item.mine}
          aria-label={`${item.label}, ${item.shown}`}
          onClick={() => {
            touched.current = true;
            const now = performance.now();
            const flying = now - (flownAt.current[item.id] ?? -Infinity) < FLY.duration * 1000;
            if (!item.mine && !reduced && !flying) {
              flownAt.current[item.id] = now;
              setBursts((b) => ({ ...b, [item.id]: (b[item.id] ?? 0) + 1 }));
            }
            toggle(item.id);
          }}
          whileTap={reduced ? undefined : { scale: 0.95, transition: { duration: 0.12 } }}
          style={{ touchAction: "manipulation", WebkitTapHighlightColor: "transparent" }}
          className={`relative inline-flex h-8 select-none items-center gap-1.5 rounded-full pl-2 pr-2.5 text-[12.5px] font-medium outline-none transition-[background-color,color,box-shadow] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:shadow-[0_0_0_2px_#0F6FFF] dark:focus-visible:shadow-[0_0_0_2px_#0F6FFF] ${
            item.mine ? `z-10 ${TINT[item.tone ?? "blue"]}` : REST
          }`}
        >
          <motion.span
            aria-hidden
            initial={false}
            animate={reduced || !item.mine || !touched.current ? { scale: 1, rotate: 0 } : { scale: [null, 1.32, 1], rotate: [null, 10, 0] }}
            transition={reduced ? INSTANT : POP}
            className="block text-[15px] leading-none"
          >
            {item.emoji}
          </motion.span>
          {bursts[item.id] && !reduced ? (
            <span
              key={bursts[item.id]}
              aria-hidden
              className="pointer-events-none absolute left-[16px] top-1/2 block size-0"
            >
              {SPARKS.map((spark) => (
                <motion.span
                  key={`${spark.x}-${spark.y}`}
                  initial={{ x: 0, y: 0, scale: 0.3, opacity: 1 }}
                  animate={{ x: spark.x, y: spark.y, scale: [0.3, 1, 0.5], opacity: [1, 1, 0] }}
                  transition={FLY}
                  className="absolute block rounded-full bg-current"
                  style={{ width: spark.size, height: spark.size, marginLeft: -spark.size / 2, marginTop: -spark.size / 2 }}
                />
              ))}
            </span>
          ) : null}
          <span aria-hidden className="relative inline-grid overflow-hidden tabular-nums">
            <span className="invisible col-start-1 row-start-1">
              {(item.mine ? item.shown : item.shown + 1).toLocaleString("en-US")}
            </span>
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                key={item.shown}
                initial={
                  reduced ? { opacity: 0 } : { y: item.mine ? "0.9em" : "-0.9em", opacity: 0, filter: "blur(3px)" }
                }
                animate={{ y: "0em", opacity: 1, filter: "blur(0px)" }}
                exit={
                  reduced
                    ? { opacity: 0, transition: INSTANT }
                    : { y: item.mine ? "-0.9em" : "0.9em", opacity: 0, filter: "blur(3px)", transition: DROP }
                }
                transition={reduced ? INSTANT : ROLL}
                className="col-start-1 row-start-1"
              >
                {item.shown.toLocaleString("en-US")}
              </motion.span>
            </AnimatePresence>
          </span>
        </motion.button>
      ))}
    </div>
  );
}
