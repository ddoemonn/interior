"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { animate, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring } from "motion/react";

const ROWS = 7;
const CELL = 11;
const PITCH = 14;
const FILL = { duration: 0.95, ease: [0.3, 0, 0.3, 1] } as const;
const GLIDE = { stiffness: 700, damping: 48, mass: 0.6 } as const;
const RISE = { stiffness: 420, damping: 42 } as const;

const near = (distance: number, reach: number) => Math.exp(-(distance * distance) / (2 * reach * reach));

export type HeatDay = { label: string; value: number };

export type UseHeatCellsOptions = {
  data: HeatDay[];
  levels?: number;
};

export type HeatCellsState = {
  cells: Array<HeatDay & { level: number; column: number; row: number; index: number }>;
  columns: number;
  active: number | null;
  total: number;
  peak: number;
  setActive: (index: number | null) => void;
  grid: {
    tabIndex: number;
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
    onBlur: () => void;
    onPointerLeave: () => void;
  };
};

export function useHeatCells({ data, levels = 4 }: UseHeatCellsOptions): HeatCellsState {
  const [active, setActive] = useState<number | null>(null);
  const count = data.length;
  const peak = data.reduce((m, d) => Math.max(m, d.value), 0);
  const total = data.reduce((sum, d) => sum + d.value, 0);

  const cells = useMemo(
    () =>
      data.map((day, index) => ({
        ...day,
        index,
        column: Math.floor(index / ROWS),
        row: index % ROWS,
        level: day.value <= 0 || peak <= 0 ? 0 : Math.max(1, Math.ceil((day.value / peak) * levels)),
      })),
    [data, levels, peak],
  );

  useEffect(() => {
    setActive((current) => (current !== null && current >= count ? null : current));
  }, [count]);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (count === 0) return;
      const at = active ?? count - 1;
      const move: Record<string, number> = {
        ArrowUp: -1,
        ArrowDown: 1,
        ArrowLeft: -ROWS,
        ArrowRight: ROWS,
      };
      if (event.key === "Escape") {
        setActive(null);
        return;
      }
      const next =
        event.key === "Home" ? 0 : event.key === "End" ? count - 1 : at + (move[event.key] ?? NaN);
      if (Number.isNaN(next)) return;
      event.preventDefault();
      setActive(Math.min(count - 1, Math.max(0, next)));
    },
    [active, count],
  );

  return {
    cells,
    columns: Math.ceil(count / ROWS),
    active,
    total,
    peak,
    setActive,
    grid: {
      tabIndex: 0,
      onKeyDown,
      onBlur: () => setActive(null),
      onPointerLeave: () => setActive(null),
    },
  };
}

export type HeatTone = "green" | "blue" | "violet" | "orange" | "pink";

const TONE: Record<HeatTone, string> = {
  green: "[--heat:#06B457]",
  blue: "[--heat:#0F6FFF]",
  violet: "[--heat:#7A3DFF] dark:[--heat:#9B6BFF]",
  orange: "[--heat:#FF5A12] dark:[--heat:#FF7A2B]",
  pink: "[--heat:#F02D92] dark:[--heat:#FF4BAB]",
};

const longest = (options: string[]) =>
  options.reduce((a, b) => (b.length > a.length ? b : a), "");

export type HeatCellsProps = UseHeatCellsOptions & {
  label: string;
  unit?: string;
  tone?: HeatTone;
  className?: string;
};

export function HeatCells({
  data,
  levels = 4,
  label,
  unit = "",
  tone = "green",
  className = "",
}: HeatCellsProps) {
  const reduced = useReducedMotion();
  const id = useId();
  const { cells, columns, active, total, setActive, grid } = useHeatCells({ data, levels });
  const field = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLSpanElement>(null);
  const seen = useInView(field, { once: true, amount: 0.4 });
  const pointing = useRef(false);
  const fill = useMotionValue(0);
  const x = useSpring(0, GLIDE);
  const y = useSpring(0, GLIDE);
  const focus = useSpring(0, RISE);

  const paint = useCallback(() => {
    const nodes = field.current?.children;
    if (!nodes) return;
    const front = fill.get() * (columns + ROWS * 0.5 + 2);
    const on = focus.get();
    let sum = 0;
    for (const cell of cells) {
      const node = nodes[cell.index] as HTMLElement | undefined;
      const heat = node?.firstElementChild as HTMLElement | null | undefined;
      if (!node || !heat) continue;
      const here = Math.min(1, Math.max(0, (front - cell.column - cell.row * 0.5) / 2));
      if (here >= 0.5) sum += cell.value;
      const away = Math.hypot(cell.column + 0.5 - x.get(), cell.row + 0.5 - y.get());
      heat.style.opacity = String(here * (cell.level / levels));
      node.style.opacity = String(1 - on * 0.55 * (1 - near(away, 2.4)));
      node.style.transform = `scale(${1 + on * (0.4 * near(away, 1.5) - 0.16)})`;
    }
    if (figure.current) figure.current.textContent = sum.toLocaleString("en-US");
  }, [cells, columns, fill, focus, levels, x, y]);

  useEffect(paint, [paint]);
  useMotionValueEvent(fill, "change", paint);
  useMotionValueEvent(focus, "change", paint);
  useMotionValueEvent(x, "change", paint);
  useMotionValueEvent(y, "change", paint);

  useEffect(() => {
    if (reduced) {
      fill.jump(1);
      return;
    }
    if (!seen) return;
    const run = animate(fill, 1, FILL);
    return () => run.stop();
  }, [fill, reduced, seen]);

  const look = useCallback(
    (column: number, row: number) => {
      if (reduced) return;
      if (focus.get() < 0.05) {
        x.jump(column);
        y.jump(row);
      } else {
        x.set(column);
        y.set(row);
      }
      focus.set(1);
    },
    [focus, reduced, x, y],
  );

  const point = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const column = Math.min(columns - 0.01, Math.max(0, (event.clientX - box.left - 4) / PITCH));
    const row = Math.min(ROWS - 0.01, Math.max(0, (event.clientY - box.top - 4) / PITCH));
    const index = Math.floor(column) * ROWS + Math.floor(row);
    if (index >= cells.length) return;
    look(column, row);
    pointing.current = index !== active;
    setActive(index);
  };

  useEffect(() => {
    if (active === null) focus.set(0);
    else if (!pointing.current) look(Math.floor(active / ROWS) + 0.5, (active % ROWS) + 0.5);
    pointing.current = false;
  }, [active, focus, look]);

  const widestLabel = longest([label, ...cells.map((cell) => cell.label)]);
  const widestValue = longest([total, ...cells.map((cell) => cell.value)].map((n) => n.toLocaleString("en-US")));

  const day = active !== null ? cells[active] : null;

  return (
    <div className={`inline-block ${TONE[tone]} ${className}`}>
      <div className="mb-2 flex items-baseline justify-between gap-6">
        <span className="grid whitespace-nowrap text-[12.5px] text-neutral-500 dark:text-neutral-400">
          <span aria-hidden className="invisible col-start-1 row-start-1">
            {widestLabel}
          </span>
          <span className="col-start-1 row-start-1">{day ? day.label : label}</span>
        </span>
        <span className="text-[12.5px] tabular-nums text-neutral-500 dark:text-neutral-400">
          <span className="inline-grid justify-items-end font-medium text-neutral-900 dark:text-neutral-100">
            <span aria-hidden className="invisible col-start-1 row-start-1">
              {widestValue}
            </span>
            <span ref={figure} className={`col-start-1 row-start-1 ${day ? "invisible" : ""}`}>
              0
            </span>
            {day ? <span className="col-start-1 row-start-1">{day.value.toLocaleString("en-US")}</span> : null}
          </span>
          {unit ? ` ${unit}` : ""}
        </span>
      </div>

      <div
        ref={field}
        role="listbox"
        aria-label={label}
        aria-activedescendant={day ? `${id}-${day.index}` : undefined}
        tabIndex={0}
        onKeyDown={grid.onKeyDown}
        onBlur={grid.onBlur}
        onPointerMove={point}
        onPointerDown={point}
        onPointerLeave={grid.onPointerLeave}
        className="grid grid-flow-col gap-[3px] -m-1 rounded-[6px] p-1 outline-none focus-visible:shadow-[0_0_0_2px_#0F6FFF]"
        style={{
          gridTemplateRows: `repeat(${ROWS}, ${CELL}px)`,
          gridTemplateColumns: `repeat(${columns}, ${CELL}px)`,
        }}
      >
        {cells.map((cell) => {
          const on = cell.index === active;
          return (
            <span
              key={cell.index}
              id={`${id}-${cell.index}`}
              role="option"
              aria-label={`${cell.label}: ${cell.value}${unit ? ` ${unit}` : ""}`}
              aria-selected={on}
              className="relative block rounded-[3px] bg-neutral-900/[0.07] dark:bg-white/[0.07]"
            >
              <span aria-hidden className="absolute inset-0 rounded-[3px] bg-[var(--heat)]" style={{ opacity: 0 }} />
              {on ? <span aria-hidden className="absolute inset-0 rounded-[3px] shadow-[inset_0_0_0_1.5px_#171717] dark:shadow-[inset_0_0_0_1.5px_#FFFFFF]" /> : null}
            </span>
          );
        })}
      </div>

      <div className="mt-2 flex items-center justify-end gap-1.5 text-[11px] text-neutral-400 dark:text-neutral-500">
        <span>Less</span>
        {Array.from({ length: levels + 1 }, (_, i) => (
          <span
            key={i}
            aria-hidden
            className="relative block size-[9px] rounded-[2px] bg-neutral-900/[0.07] dark:bg-white/[0.07]"
          >
            <span
              className="absolute inset-0 rounded-[2px] bg-[var(--heat)]"
              style={{ opacity: i / levels }}
            />
          </span>
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
