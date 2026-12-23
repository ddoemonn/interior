"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { KeyboardEvent, ReactNode } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useIsPresent,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";

const SOFT = [0.4, 0, 0.1, 1] as const;
const LEAD = { duration: 0.3, ease: SOFT } as const;
const TRAIL = { duration: 0.38, ease: SOFT } as const;

const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const REEL = { duration: 0.62, ease: [0.5, 0, 0.18, 1] } as const;
const FOG = 26;

type PanelAttrs = {
  id: string;
  role: "tabpanel";
  "aria-labelledby": string;
  tabIndex: number;
};

function TabPanel({
  attrs,
  reduced,
  dir,
  onHeight,
  children,
}: {
  attrs: PanelAttrs;
  reduced: boolean | null;
  dir: number;
  onHeight: (height: number) => void;
  children: ReactNode;
}) {
  const present = useIsPresent();
  const ref = useRef<HTMLDivElement | null>(null);

  useIsoLayoutEffect(() => {
    const node = ref.current;
    if (!node || !present) return;
    const read = () => onHeight(node.offsetHeight);
    read();
    const observer = new ResizeObserver(read);
    observer.observe(node);
    return () => observer.disconnect();
  }, [present, onHeight]);

  return (
    <motion.div
      ref={ref}
      {...(present ? attrs : { "aria-hidden": true })}
      custom={dir}
      variants={{
        enter: (d: number) => (reduced ? { x: "0%" } : { x: `${d * 100}%` }),
        rest: { x: "0%", transition: reduced ? { duration: 0 } : REEL },
        leave: (d: number) =>
          reduced
            ? { opacity: 0, transition: { duration: 0 } }
            : { x: `${-d * 100}%`, transition: REEL },
      }}
      initial="enter"
      animate="rest"
      exit="leave"
      style={{ pointerEvents: present ? undefined : "none" }}
      className="col-start-1 row-start-1 self-start rounded-[11px] outline-none focus-visible:shadow-[inset_0_0_0_1px_#0F6FFF]"
    >
      {children}
    </motion.div>
  );
}

export type TabItem = {
  value: string;
  label: string;
  disabled?: boolean;
};

export type TabsActivation = "automatic" | "manual";
export type UseTabsOptions = {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  activation?: TabsActivation;
};

export function useTabs({
  items,
  value: controlled,
  defaultValue,
  onValueChange,
  activation = "automatic",
}: UseTabsOptions) {
  const base = useId();
  const nodes = useRef(new Map<string, HTMLButtonElement>());
  const direction = useRef(1);

  const [internal, setInternal] = useState(
    () => defaultValue ?? items.find((i) => !i.disabled)?.value ?? items[0]?.value ?? "",
  );

  const value = controlled ?? internal;

  const emit = useRef(onValueChange);
  emit.current = onValueChange;

  const select = useCallback(
    (next: string) => {
      if (next === value) return;
      const from = items.findIndex((i) => i.value === value);
      const to = items.findIndex((i) => i.value === next);
      direction.current = to < from ? -1 : 1;
      if (controlled === undefined) setInternal(next);
      emit.current?.(next);
    },
    [controlled, items, value],
  );

  const focusAt = useCallback(
    (i: number) => {
      const item = items[i];
      if (!item) return;
      nodes.current.get(item.value)?.focus();
    },
    [items],
  );

  const nextEnabled = useCallback(
    (from: number, dir: number) => {
      const n = items.length;
      let i = from < 0 ? 0 : from;
      for (let k = 0; k < n; k += 1) {
        i = (i + dir + n) % n;
        if (!items[i].disabled) return i;
      }
      return from;
    },
    [items],
  );

  const endStop = useCallback(
    (dir: number) => {
      const n = items.length;
      if (dir > 0) {
        for (let i = 0; i < n; i += 1) if (!items[i].disabled) return i;
      } else {
        for (let i = n - 1; i >= 0; i -= 1) if (!items[i].disabled) return i;
      }
      return 0;
    },
    [items],
  );

  const getTabProps = useCallback(
    (item: TabItem, index: number) => ({
      id: `${base}-tab-${item.value}`,
      role: "tab" as const,
      type: "button" as const,
      "aria-selected": item.value === value,
      "aria-controls": `${base}-panel-${item.value}`,
      "aria-disabled": item.disabled ? (true as const) : undefined,
      tabIndex: item.value === value ? 0 : -1,
      ref: (node: HTMLButtonElement | null) => {
        if (node) nodes.current.set(item.value, node);
        else nodes.current.delete(item.value);
      },
      onClick: () => {
        if (!item.disabled) select(item.value);
      },
      onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          const to = nextEnabled(index, e.key === "ArrowRight" ? 1 : -1);
          focusAt(to);
          if (activation === "automatic") select(items[to].value);
          return;
        }
        if (e.key === "Home" || e.key === "End") {
          e.preventDefault();
          const to = endStop(e.key === "Home" ? 1 : -1);
          focusAt(to);
          if (activation === "automatic") select(items[to].value);
          return;
        }
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (!item.disabled) select(item.value);
        }
      },
    }),
    [activation, base, endStop, focusAt, items, nextEnabled, select, value],
  );

  const getPanelProps = useCallback(
    (panelValue: string) => ({
      id: `${base}-panel-${panelValue}`,
      role: "tabpanel" as const,
      "aria-labelledby": `${base}-tab-${panelValue}`,
      tabIndex: 0,
    }),
    [base],
  );

  const tabListProps = {
    role: "tablist" as const,
    "aria-orientation": "horizontal" as const,
  };

  return {
    value,
    select,
    direction: direction.current,
    tabListProps,
    getTabProps,
    getPanelProps,
  };
}

function selectedIndexOf(items: TabItem[], value: string) {
  return items.findIndex((item) => item.value === value);
}

export type UseTabsReturn = ReturnType<typeof useTabs>;

export type TabsProps = {
  items: TabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  activation?: TabsActivation;
  renderPanel?: (value: string) => ReactNode;
  label?: string;
  panelClassName?: string;
  className?: string;
};

export function Tabs({
  items,
  value,
  defaultValue,
  onValueChange,
  activation = "automatic",
  renderPanel,
  label = "Tabs",
  panelClassName = "",
  className = "",
}: TabsProps) {
  const tabs = useTabs({ items, value, defaultValue, onValueChange, activation });
  const reduced = useReducedMotion();

  const rowRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [plateau, setPlateau] = useState({ left: 0, right: 0, ready: false });
  const moved = useRef(false);
  const first = useRef(selectedIndexOf(items, tabs.value));
  if (first.current !== selectedIndexOf(items, tabs.value)) moved.current = true;

  const [panelHeight, setPanelHeight] = useState<number | null>(null);

  const selectedIndex = items.findIndex((item) => item.value === tabs.value);
  const [shown, setShown] = useState(selectedIndex);
  const [dir, setDir] = useState(1);
  if (shown !== selectedIndex) {
    setDir(selectedIndex > shown ? 1 : -1);
    setShown(selectedIndex);
  }

  const fog = useMotionValue(0);
  const reach = useTransform(fog, (v) => v * FOG);
  const edge = useMotionTemplate`linear-gradient(to right, transparent 0, #000 ${reach}%, #000 calc(100% - ${reach}%), transparent 100%)`;
  const lastSwap = useRef(selectedIndex);
  useEffect(() => {
    if (lastSwap.current === selectedIndex) return;
    lastSwap.current = selectedIndex;
    if (reduced) return;
    const run = animate(fog, [fog.get(), 1, 0], {
      duration: REEL.duration,
      times: [0, 0.42, 1],
      ease: "easeInOut",
    });
    return () => run.stop();
  }, [selectedIndex, reduced, fog]);

  useIsoLayoutEffect(() => {
    const node = tabRefs.current[selectedIndex];
    if (!node) return;

    const row = rowRef.current;
    if (!row) return;

    const read = () => {
      const left = node.offsetLeft;
      const right = row.clientWidth - left - node.offsetWidth;
      setPlateau((prev) =>
        prev.left === left && prev.right === right && prev.ready
          ? prev
          : { left, right, ready: true },
      );
    };

    read();
    const observer = new ResizeObserver(read);
    observer.observe(row);
    return () => observer.disconnect();
  }, [selectedIndex, items]);

  return (
    <div
      className={`w-full overflow-hidden rounded-[12px] bg-white border border-black/[0.06] dark:border-transparent dark:bg-[#151515] ${className}`}
    >
      <div
        {...tabs.tabListProps}
        ref={rowRef}
        aria-label={label}
        className="relative flex w-full gap-1 p-1.5"
      >
        <motion.span
          aria-hidden
          initial={false}
          animate={{ left: plateau.left, right: plateau.right, opacity: plateau.ready ? 1 : 0 }}
          transition={
            reduced || !moved.current
              ? { duration: 0 }
              : {
                  left: dir > 0 ? TRAIL : LEAD,
                  right: dir > 0 ? LEAD : TRAIL,
                  opacity: { duration: 0 },
                }
          }
          className="absolute inset-y-1.5 rounded-[8px] bg-black/[0.07] dark:bg-white/[0.12]"
        />

        {items.map((item, index) => {
          const selected = item.value === tabs.value;
          return (
            <button
              key={item.value}
              {...tabs.getTabProps(item, index)}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              className={`relative flex h-8 shrink-0 items-center justify-center rounded-[8px] px-3.5 text-[12.5px] outline-none transition-colors duration-150 after:pointer-events-none after:absolute after:inset-0 after:rounded-[8px] after:content-[''] focus-visible:after:shadow-[inset_0_0_0_1px_#0F6FFF] ${
                item.disabled
                  ? "cursor-default text-neutral-400 dark:text-neutral-500"
                  : selected
                    ? "text-neutral-900 dark:text-neutral-100"
                    : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
              }`}
            >
              <span className="relative grid place-items-center leading-[1.4]">
                <span aria-hidden className="invisible col-start-1 row-start-1 font-medium">
                  {item.label}
                </span>
                <span
                  className={`col-start-1 row-start-1 ${selected ? "font-medium" : ""}`}
                >
                  {item.label}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {renderPanel ? (
        <motion.div
          initial={false}
          animate={panelHeight === null ? undefined : { height: panelHeight }}
          transition={reduced ? { duration: 0 } : REEL}
          style={{ maskImage: edge, WebkitMaskImage: edge }}
          className={`grid overflow-hidden text-[13.5px] leading-relaxed text-neutral-900 dark:text-neutral-100 ${panelClassName}`}
        >
          <AnimatePresence initial={false} custom={dir}>
            <TabPanel
              key={tabs.value}
              attrs={tabs.getPanelProps(tabs.value)}
              reduced={reduced}
              dir={dir}
              onHeight={setPanelHeight}
            >
              {renderPanel(tabs.value)}
            </TabPanel>
          </AnimatePresence>
        </motion.div>
      ) : null}
    </div>
  );
}
