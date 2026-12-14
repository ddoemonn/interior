"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { NewItemsPill, useNewItems } from "@/components/interior/new-items-pill";

const WHO = ["Wren", "Ada", "Iris", "Noor", "Kaz", "Milo", "Sena", "Otto"];
const WHAT = [
  "shipped the scroll restoration fix",
  "left a note on the pricing page",
  "moved two tickets to review",
  "published the changelog",
  "renamed the staging cluster",
  "closed the flaky test issue",
];

export function NewItemsPillDemo() {
  const [ids, setIds] = useState<number[]>(() =>
    Array.from({ length: 14 }, (_, i) => 13 - i),
  );
  const [marked, setMarked] = useState(0);
  const next = useRef(14);

  const { scrollProps, unread, pinned, jump } = useNewItems<HTMLDivElement>({
    itemCount: ids.length,
  });
  const scroller = scrollProps.ref;
  const atTop = useRef(pinned);
  const fresh = useRef(new Set<number>());

  useEffect(() => {
    atTop.current = pinned;
  }, [pinned]);

  useLayoutEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = 164;
  }, [scroller]);

  useEffect(() => {
    const timer = setInterval(() => {
      next.current += 1;
      const id = next.current;
      if (atTop.current) fresh.current.add(id);
      setIds((prev) => [id, ...prev]);
    }, 2000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (marked === 0) return;
    const timer = setTimeout(() => setMarked(0), 2000);
    return () => clearTimeout(timer);
  }, [marked]);

  return (
    <div className="relative h-full w-full">
      <div className="fade-y h-full">
        <div
          {...scrollProps}
          role="region"
          aria-label="Team activity"
          className="h-full overflow-y-auto overscroll-contain px-3 py-3 outline-none"
        >
          {ids.map((id, i) => (
            <motion.article
              key={id}
              initial={fresh.current.has(id) ? { height: 0, opacity: 0 } : false}
              animate={{ height: "auto", opacity: 1 }}
              transition={{
                height: { duration: 0.42, ease: [0.4, 0, 0.1, 1] },
                opacity: { duration: 0.2, delay: 0.14, ease: "linear" },
              }}
              className="relative overflow-hidden rounded-[8px] text-[12.5px] leading-5"
            >
              <div className="px-2.5 py-[9px]">
                <motion.span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-[8px] bg-[#0F6FFF]/[0.09] dark:bg-[#0F6FFF]/[0.12]"
                  initial={false}
                  animate={{ opacity: i < marked ? 1 : 0 }}
                  transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
                />
                <span className="relative font-medium text-ink">
                  {WHO[id % WHO.length]}
                </span>{" "}
                <span className="relative text-ink-3">{WHAT[id % WHAT.length]}</span>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
      <NewItemsPill
        count={unread}
        onJump={() => setMarked(jump())}
        className="px-3"
      />
    </div>
  );
}
