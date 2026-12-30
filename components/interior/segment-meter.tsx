"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "motion/react";

const FLOW = { type: "spring", visualDuration: 0.38, bounce: 0 } as const;
const CUT = 2;

const plain = (value: number) => value.toLocaleString("en-US");

export type MeterTone = "good" | "warn" | "over";

export type UseSegmentMeterOptions = {
  value: number;
  max?: number;
  segments?: number;
  warnAt?: number;
  overAt?: number;
};

export type SegmentMeterState = {
  ratio: number;
  filled: number;
  tone: MeterTone;
  tones: MeterTone[];
};

export function useSegmentMeter({
  value,
  max = 100,
  segments = 28,
  warnAt = 0.7,
  overAt = 0.9,
}: UseSegmentMeterOptions): SegmentMeterState {
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const filled = Math.round(ratio * segments);
  const rank = (share: number): MeterTone =>
    share > overAt ? "over" : share > warnAt ? "warn" : "good";
  const tones = Array.from({ length: segments }, (_, i) => rank((i + 1) / segments));
  return { ratio, filled, tone: rank(ratio), tones };
}

const FILL: Record<MeterTone, string> = {
  good: "bg-[#06B457]",
  warn: "bg-[#F2711C] dark:bg-[#FF5A12]",
  over: "bg-[#F0141E] dark:bg-[#FF2D2D]",
};

const INK: Record<MeterTone, string> = {
  good: "text-[#058A43] dark:text-[#06B457]",
  warn: "text-[#CC4E00] dark:text-[#FF5A12]",
  over: "text-[#D11F2E] dark:text-[#FF2D2D]",
};

export type SegmentMeterProps = UseSegmentMeterOptions & {
  label: string;
  unit?: string;
  format?: (value: number) => string;
  className?: string;
};

export function SegmentMeter({
  value,
  max = 100,
  segments = 28,
  warnAt = 0.7,
  overAt = 0.9,
  label,
  unit,
  format = plain,
  className = "",
}: SegmentMeterProps) {
  const reduced = useReducedMotion();
  const { filled, tone, tones, ratio } = useSegmentMeter({
    value,
    max,
    segments,
    warnAt,
    overAt,
  });

  const level = useMotionValue(0);
  const amount = useMotionValue(value);
  const figure = useRef<HTMLSpanElement>(null);
  const [first] = useState(() => format(value));
  const [passed, setPassed] = useState<MeterTone>(tone);

  useEffect(() => {
    if (reduced) {
      level.jump(filled);
      amount.jump(value);
      return;
    }
    const runs = [animate(level, filled, FLOW), animate(amount, value, FLOW)];
    return () => runs.forEach((run) => run.stop());
  }, [amount, filled, level, reduced, value]);

  useMotionValueEvent(amount, "change", (now) => {
    if (figure.current) figure.current.textContent = format(Math.round(now));
    const share = max > 0 ? now / max : 0;
    setPassed(share > overAt ? "over" : share > warnAt ? "warn" : "good");
  });

  const clip = useTransform(level, (now) => {
    const at = Math.min(segments, Math.max(0, now));
    const whole = Math.floor(at);
    const x = `(100% + 3px) * ${whole / segments} - 1.5px + ((100% + 3px) / ${segments} - 1.5px) * ${at - whole}`;
    return `inset(0 calc(100% - (${x})) 0 0 round ${CUT}px)`;
  });

  const row = "grid h-[18px] gap-[3px]";
  const columns = { gridTemplateColumns: `repeat(${segments}, minmax(0, 1fr))` };

  return (
    <div className={`w-full ${className}`}>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <span className="text-[12.5px] font-medium text-neutral-900 dark:text-neutral-100">
          {label}
        </span>
        <span className="text-[12.5px] tabular-nums text-neutral-500 dark:text-neutral-400">
          <span ref={figure} className={`font-medium ${INK[passed]}`}>
            {first}
          </span>
          {" / "}
          {format(max)}
          {unit ? ` ${unit}` : ""}
        </span>
      </div>

      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${format(value)} of ${format(max)}${unit ? ` ${unit}` : ""}, ${Math.round(ratio * 100)} percent`}
        className="relative"
      >
        <div aria-hidden className={row} style={columns}>
          {tones.map((_, i) => (
            <span key={i} className="rounded-[2px] bg-neutral-900/[0.08] dark:bg-white/[0.1]" />
          ))}
        </div>
        <motion.div aria-hidden className={`absolute inset-0 ${row}`} style={{ ...columns, clipPath: clip }}>
          {tones.map((segmentTone, i) => (
            <span key={i} className={`rounded-[2px] ${FILL[segmentTone]}`} />
          ))}
        </motion.div>
      </div>

      <div aria-hidden className="relative mt-1.5 h-4 text-[10.5px] tabular-nums">
        {[
          { at: warnAt, tone: "warn" as const },
          { at: overAt, tone: "over" as const },
        ].map((mark) => (
          <span
            key={mark.tone}
            className={`absolute top-0 flex -translate-x-1/2 flex-col items-center gap-0.5 ${
              (mark.tone === "warn" ? passed !== "good" : passed === "over") ? `opacity-100 ${INK[mark.tone]}` : "text-neutral-400 opacity-70 dark:text-neutral-500"
            }`}
            style={{ left: `${mark.at * 100}%` }}
          >
            <span className="block h-[3px] w-px bg-current" />
            {Math.round(mark.at * 100)}%
          </span>
        ))}
      </div>
    </div>
  );
}
