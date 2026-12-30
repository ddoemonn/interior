"use client";

import { useLayoutEffect, useRef } from "react";
import { BackToTop } from "@/components/interior/back-to-top";

const RECIPE = [
  ["The night before", "Mix the flour, water and salt with a pinch of yeast. It should look too wet. Cover it and leave it on the counter."],
  ["Morning", "It will have doubled and smell a little sour. Tip it onto a floured board and fold each side into the middle, once."],
  ["Second rise", "Put it seam down on baking paper and leave it for an hour. Press it with a finger. If the dent comes back slowly, it is ready."],
  ["The pot", "Heat a heavy pot with its lid in the oven at 240 degrees for half an hour. It has to be properly hot or the crust stays pale."],
  ["Bake", "Lower the bread in by the paper. Thirty minutes with the lid on, fifteen without, until it is darker than feels right."],
  ["Wait", "Give it an hour on a rack before you cut it. The inside is still cooking, and it will crackle while it cools."],
] as const;

export function BackToTopDemo() {
  const scroller = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 250;
  }, []);

  return (
    <div className="relative mx-auto w-full max-w-[380px]">
      <div
        ref={scroller}
        role="region"
        aria-label="Overnight bread"
        className="fade-y no-bar h-[270px] overflow-y-auto overscroll-contain rounded-[10px] py-4 pr-14 outline-none focus-visible:shadow-[inset_0_0_0_1px_#0F6FFF]"
      >
        <p className="text-[17px] font-medium tracking-[-0.02em] text-ink">Overnight bread</p>
        {RECIPE.map(([step, text]) => (
          <div key={step} className="pt-4">
            <p className="text-[13.5px] font-medium text-ink">{step}</p>
            <p className="mt-1 text-[13.5px] leading-relaxed text-ink-2">{text}</p>
          </div>
        ))}
      </div>
      <BackToTop target={scroller} className="absolute bottom-3 right-0" />
    </div>
  );
}
