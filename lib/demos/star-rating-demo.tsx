"use client";

import { useState } from "react";
import { StarRating } from "@/components/interior/star-rating";

const PARTS = [
  { id: "room", name: "Room", start: 4.5 },
  { id: "breakfast", name: "Breakfast", start: 3 },
  { id: "location", name: "Location", start: 0 },
] as const;

export function StarRatingDemo() {
  const [scores, setScores] = useState<Record<string, number>>(
    Object.fromEntries(PARTS.map((part) => [part.id, part.start])),
  );

  return (
    <div className="mx-auto w-full max-w-[320px]">
      <p className="pb-2 text-[12.5px] text-ink-3">How was your stay?</p>
      {PARTS.map((part) => (
        <div key={part.id} className="flex items-center gap-4 py-2">
          <span className="flex-1 text-[14px] text-ink">{part.name}</span>
          <StarRating
            label={part.name}
            size={26}
            value={scores[part.id]}
            onValueChange={(next) => setScores((prev) => ({ ...prev, [part.id]: next }))}
          />
          <span className="w-6 text-right text-[13px] tabular-nums text-ink-2">
            {scores[part.id] ? scores[part.id].toFixed(1) : ""}
          </span>
        </div>
      ))}
    </div>
  );
}
