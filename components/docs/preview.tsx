"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { visualElementStore } from "motion/react";
import { ArrowClockwiseIcon } from "@phosphor-icons/react";

type Held = { shouldSkipAnimations: boolean; getProps: () => Record<string, unknown> };

function loops(value: unknown, depth = 0): boolean {
  if (!value || typeof value !== "object" || depth > 4) return false;
  for (const [key, inner] of Object.entries(value as Record<string, unknown>)) {
    if (key === "repeat" && typeof inner === "number" && inner > 0) return true;
    if (typeof inner === "object" && loops(inner, depth + 1)) return true;
  }
  return false;
}

export function Preview({
  children,
  label = "preview",
  bleed = false,
}: {
  children: ReactNode;
  label?: string;
  bleed?: boolean;
}) {
  const [take, setTake] = useState(0);
  const stage = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = stage.current;
    if (!root) return;
    const held: Held[] = [];
    root.setAttribute("data-boot", "");
    for (const el of root.querySelectorAll("*")) {
      const found = visualElementStore.get(el) as Held | undefined;
      if (!found) continue;
      const props = found.getProps();
      if (loops(props.transition) || loops(props.animate) || loops(props.variants)) continue;
      found.shouldSkipAnimations = true;
      held.push(found);
    }
    const free = () => {
      root.removeAttribute("data-boot");
      for (const one of held) one.shouldSkipAnimations = false;
    };
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(free);
    });
    return () => {
      cancelAnimationFrame(raf);
      free();
    };
  }, []);

  return (
    <div className="docs-card overflow-hidden rounded-[20px]">
      <div className="flex h-12 items-center gap-2 px-4">
        <span className="text-[13.5px] font-medium text-ink">Preview</span>
        <span className="truncate text-[12.5px] text-ink-3">{label}</span>
        <span className="flex-1" />
        <button
          type="button"
          onClick={() => setTake((t) => t + 1)}
          className="mat-cap press inline-flex h-7 items-center gap-1.5 rounded-[9px] pl-2 pr-2.5 text-[12.5px] font-medium text-ink-2 hover:text-ink"
        >
          <ArrowClockwiseIcon
            size={12}
            weight="bold"
            aria-hidden
            className="transition-transform duration-[420ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
            style={{ transform: `rotate(${take * 360}deg)` }}
          />
          Replay
        </button>
      </div>
      <div
        data-stage
        className={
          bleed
            ? "stage-room relative h-[340px] overflow-hidden"
            : "stage-room relative grid min-h-[264px] place-items-center px-6 py-14"
        }
      >
        {bleed ? null : <span aria-hidden className="stage-floor" />}
        <div ref={stage} key={take} className={bleed ? "h-full" : "relative z-[1] w-full min-w-0"}>
          {children}
        </div>
      </div>
    </div>
  );
}
