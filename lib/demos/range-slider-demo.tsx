"use client";

import { useState } from "react";
import { RangeSlider, type RangeValue } from "@/components/interior/range-slider";

const STAYS = [
  { name: "Attic room", price: 64 },
  { name: "Garden studio", price: 118 },
  { name: "Canal loft", price: 175 },
  { name: "Harbour house", price: 260 },
] as const;

const dollars = (value: number) => `$${value}`;

export function RangeSliderDemo() {
  const [range, setRange] = useState<RangeValue>([90, 210]);

  return (
    <div className="mx-auto w-full max-w-[320px]">
      <RangeSlider
        label="Price per night"
        min={40}
        max={300}
        step={5}
        format={dollars}
        value={range}
        onValueChange={setRange}
      />
      <ul className="pt-4">
        {STAYS.map((stay) => {
          const fits = stay.price >= range[0] && stay.price <= range[1];
          return (
            <li
              key={stay.name}
              className={`flex justify-between py-1.5 text-[13.5px] transition-colors duration-200 ${
                fits ? "text-ink" : "text-ink/30"
              }`}
            >
              <span>{stay.name}</span>
              <span className="tabular-nums">{dollars(stay.price)}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
