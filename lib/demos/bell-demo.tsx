"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bell } from "@/components/interior/bell";

const NEWS = [
  { who: "Mara", what: "left a comment on Pricing" },
  { who: "Jonas", what: "asked for a review" },
  { who: "Ines", what: "joined the Berlin trip" },
  { who: "Theo", what: "shared the May invoice" },
] as const;

const FIRST = 900;
const EVERY = 2400;
const REST = 2800;

export function BellDemo() {
  const [arrived, setArrived] = useState(0);
  const [read, setRead] = useState(0);
  const count = arrived - read;

  useEffect(() => {
    if (count >= NEWS.length) return;
    const wait = arrived === 0 ? FIRST : count === 0 ? REST : EVERY;
    const timer = setTimeout(() => setArrived((n) => n + 1), wait);
    return () => clearTimeout(timer);
  }, [arrived, count]);

  const news = count > 0 ? NEWS[(arrived - 1) % NEWS.length] : null;

  return (
    <div className="mx-auto flex w-full max-w-[290px] items-center justify-between gap-4">
      <div className="grid h-10 flex-1">
        <AnimatePresence initial={false}>
          <motion.p
            key={news ? arrived : "none"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.14, delay: 0.09 } }}
            exit={{ opacity: 0, transition: { duration: 0.09 } }}
            className="col-start-1 row-start-1 text-[13.5px] leading-5"
          >
            <span className="block font-medium text-ink">{news ? news.who : "All caught up"}</span>
            <span className="block text-ink-3">{news ? news.what : "Nothing new since you looked"}</span>
          </motion.p>
        </AnimatePresence>
      </div>
      <Bell count={count} onClick={() => setRead(arrived)} />
    </div>
  );
}
