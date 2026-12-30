"use client";

import { Spoiler } from "@/components/interior/spoiler";

const LINES = [
  { before: "The final ended", hidden: "3 to 2, in extra time" },
  { before: "The killer was", hidden: "the lighthouse keeper" },
  { before: "Your present is", hidden: "two tickets to Lisbon" },
] as const;

export function SpoilerDemo() {
  return (
    <div className="mx-auto grid w-fit gap-3 text-[14.5px] leading-7 text-ink">
      {LINES.map((line) => (
        <p key={line.before}>
          {line.before} <Spoiler>{line.hidden}</Spoiler>
        </p>
      ))}
    </div>
  );
}
