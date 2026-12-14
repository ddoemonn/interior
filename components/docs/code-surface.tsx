"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionStyle } from "motion/react";
import { CaretDownIcon } from "@phosphor-icons/react";

const COLLAPSED = 288;
const EXPANDED_MAX = 620;

const REST = 104;
const REST_END = 23;
const EDGE = 28;
const LINE = 21.25;
const PAD = 28;

const OPEN = { type: "spring", stiffness: 150, damping: 27, mass: 1 } as const;
const FADE = { type: "spring", stiffness: 260, damping: 34, mass: 0.8 } as const;

export function CodeSurface({ html, lines }: { html: string; lines: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const guess = Math.round(lines * LINE + PAD);
  const [full, setFull] = useState(guess);
  const [live, setLive] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const tall = guess > COLLAPSED + 40;
  const base = useMotionValue(tall ? REST : 0);
  const end = useMotionValue(tall ? REST_END : 0);
  const near = useMotionValue(1);
  const top = useMotionValue(0);
  const bottom = useTransform(() => Math.max(base.get() * near.get(), end.get()));
  const ready = useRef(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    const measure = () =>
      setFull((prev) => (prev === el.scrollHeight ? prev : el.scrollHeight));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const raf = requestAnimationFrame(() => setLive(true));
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [html]);

  const overflows = full > COLLAPSED + 40;
  const open = expanded || !overflows;
  const target = open ? Math.min(full, EXPANDED_MAX) : COLLAPSED;
  const capped = open && full > EXPANDED_MAX;

  const scrolls = expanded && capped;
  const measured = full > 0;
  const fade = !overflows ? 0 : !expanded ? REST : capped ? EDGE : 0;
  const fadeEnd = overflows && !expanded ? REST_END : 0;

  useEffect(() => {
    if (!measured) return;
    if (!ready.current || reduce) {
      ready.current = true;
      base.set(fade);
      end.set(fadeEnd);
      return;
    }
    const a = animate(base, fade, FADE);
    const b = animate(end, fadeEnd, FADE);
    return () => {
      a.stop();
      b.stop();
    };
  }, [measured, fade, fadeEnd, reduce, base, end]);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    if (!scrolls) {
      const rest = Math.min(el.scrollTop, EDGE);
      if (reduce) {
        top.set(rest);
        near.set(1);
        return;
      }
      const a = animate(top, rest, FADE);
      const b = animate(near, 1, FADE);
      return () => {
        a.stop();
        b.stop();
      };
    }
    const read = () => {
      top.set(Math.min(el.scrollTop, EDGE));
      near.set(Math.min(1, Math.max(0, (full - EXPANDED_MAX - el.scrollTop) / EDGE)));
    };
    read();
    el.addEventListener("scroll", read, { passive: true });
    return () => el.removeEventListener("scroll", read);
  }, [scrolls, full, reduce, top, near]);

  function toggle() {
    if (!expanded) {
      setExpanded(true);
      return;
    }
    setExpanded(false);
    const el = wrap.current;
    if (!el) return;
    requestAnimationFrame(() => {
      if (el.getBoundingClientRect().top < 72) {
        el.scrollIntoView({
          block: "start",
          behavior: reduce ? "auto" : "smooth",
        });
      }
    });
  }

  return (
    <motion.div ref={wrap} className="relative scroll-mt-24" initial={false} animate={{ paddingBottom: expanded && overflows ? 48 : 0 }} transition={reduce || !live ? { duration: 0 } : OPEN}>
      <motion.div
        ref={scroller}
        className={`relative ${
          scrolls ? "overflow-y-auto" : "overflow-hidden"
        }`}
        initial={false}
        animate={{ height: target }}
        transition={reduce || !live ? { duration: 0 } : OPEN}
        style={
          {
            overflowAnchor: "none",
            contain: "paint",
            "--cs-t": top,
            "--cs-b": bottom,
            "--cs-e": end,
            maskImage: "linear-gradient(to bottom, transparent 0, #000 calc(var(--cs-t) * 1px), #000 calc(100% - var(--cs-b) * 1px), transparent calc(100% - var(--cs-e) * 1px))",
          } as MotionStyle
        }
      >
        <div
          ref={inner}
          className="overflow-x-auto py-3.5 text-[12.5px] leading-[1.7]"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </motion.div>

      {overflows && (
        <motion.div
          className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center"
        >
          <button
            type="button"
            onClick={toggle}
            className="mat-cap press pointer-events-auto inline-flex h-[26px] items-center gap-1.5 rounded-[7px] pl-2.5 pr-2 text-[11.5px] font-medium text-ink-2 hover:text-ink"
          >
            {expanded ? "Collapse" : `Show all ${lines} lines`}
            <motion.span
              className="flex items-center"
              initial={false}
              animate={{ rotate: expanded ? 180 : 0 }}
              transition={reduce ? { duration: 0 } : FADE}
            >
              <CaretDownIcon size={10} weight="bold" />
            </motion.span>
          </button>
        </motion.div>
      )}
    </motion.div>
  );
}
