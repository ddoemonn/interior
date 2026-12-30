"use client";

import { useState } from "react";
import { SegmentMeter } from "@/components/interior/segment-meter";
import { SegmentedControl } from "@/components/interior/segmented-control";

const LEVELS = ["180", "520", "760", "940"].map((level) => ({ value: level, label: level }));

export function SegmentMeterDemo() {
  const [value, setValue] = useState("520");

  return (
    <div className="mx-auto flex w-full max-w-[360px] flex-col items-center gap-5">
      <SegmentMeter value={Number(value)} max={1000} label="Build minutes" unit="min" />
      <SegmentedControl label="Minutes used" options={LEVELS} value={value} onValueChange={setValue} />
    </div>
  );
}
