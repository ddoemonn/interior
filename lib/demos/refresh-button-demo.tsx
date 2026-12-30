"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { RefreshButton } from "@/components/interior/refresh-button";

const PAIRS = [
  { from: "EUR", to: "USD", rates: ["1.0842", "1.0851", "1.0837"] },
  { from: "GBP", to: "USD", rates: ["1.2716", "1.2709", "1.2731"] },
  { from: "USD", to: "JPY", rates: ["151.24", "151.38", "151.07"] },
] as const;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function RefreshButtonDemo() {
  const [round, setRound] = useState(0);

  return (
    <div className="mx-auto w-full max-w-[280px]">
      <div className="flex items-center justify-between pb-2">
        <p className="text-[14px] font-medium text-ink">Exchange rates</p>
        <RefreshButton
          label="Refresh rates"
          onRefresh={async () => {
            await wait(1100);
            setRound((n) => n + 1);
          }}
        />
      </div>
      {PAIRS.map((pair) => (
        <div key={pair.from} className="flex justify-between py-1.5 text-[13.5px]">
          <span className="text-ink-2">
            {pair.from} to {pair.to}
          </span>
          <span className="grid justify-items-end tabular-nums text-ink">
            <AnimatePresence initial={false}>
              <motion.span
                key={round}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="col-start-1 row-start-1"
              >
                {pair.rates[round % pair.rates.length]}
              </motion.span>
            </AnimatePresence>
          </span>
        </div>
      ))}
    </div>
  );
}
