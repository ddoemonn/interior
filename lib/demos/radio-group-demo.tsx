"use client";

import { useState } from "react";
import { RadioGroup } from "@/components/interior/radio-group";

const SPEEDS = [
  { value: "standard", label: "Standard", note: "3 to 5 days", end: "Free" },
  { value: "express", label: "Express", note: "Tomorrow, before noon", end: "$9" },
  { value: "today", label: "Same day", note: "Tonight, by 8 pm", end: "$19" },
] as const;

export function RadioGroupDemo() {
  const [speed, setSpeed] = useState("express");

  return (
    <div className="mx-auto w-full max-w-[316px]">
      <p className="px-3 pb-1.5 text-[12.5px] text-ink-3">Delivery</p>
      <RadioGroup label="Delivery" options={SPEEDS} value={speed} onValueChange={setSpeed} />
    </div>
  );
}
