"use client";

import { useState } from "react";
import { WheelPicker } from "@/components/interior/wheel-picker";

const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1));
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0"));
const HALVES = ["AM", "PM"] as const;
const BEDTIME = 22 * 60 + 30;

export function WheelPickerDemo() {
  const [hour, setHour] = useState("7");
  const [minute, setMinute] = useState("15");
  const [half, setHalf] = useState("AM");

  const wake = (Number(hour) % 12) * 60 + Number(minute) + (half === "PM" ? 720 : 0);
  const sleep = (wake - BEDTIME + 1440) % 1440;

  return (
    <div className="mx-auto w-fit">
      <div className="flex gap-1.5">
        <WheelPicker label="Hour" loop options={HOURS} value={hour} onValueChange={setHour} />
        <WheelPicker label="Minute" loop options={MINUTES} value={minute} onValueChange={setMinute} />
        <WheelPicker label="Morning or evening" options={HALVES} value={half} onValueChange={setHalf} />
      </div>
      <p className="flex justify-between px-1 pt-3 text-[13px]">
        <span className="text-ink-3">Sleep</span>
        <span className="tabular-nums text-ink">
          {Math.floor(sleep / 60)} h {String(sleep % 60).padStart(2, "0")} min
        </span>
      </p>
    </div>
  );
}
