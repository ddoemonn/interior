"use client";

import { useLayoutEffect, useState } from "react";
import { ThemeToggle } from "@/components/interior/theme-toggle";

export function ThemeToggleDemo() {
  const [dark, setDark] = useState(false);

  useLayoutEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  return (
    <div
      className={`mx-auto w-full max-w-[300px] rounded-[16px] p-4 transition-colors duration-150 ${
        dark ? "bg-[#171717] text-[#EDEDED]" : "bg-white text-[#171717]"
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[14px] font-medium">Sunday, 21:40</p>
          <p className="mt-0.5 text-[12.5px] opacity-60">Lisbon, clear sky</p>
        </div>
        <ThemeToggle dark={dark} onDarkChange={setDark} />
      </div>
      <p className="mt-5 text-[13.5px] leading-relaxed opacity-80">
        The last ferry leaves at eleven. Bring a jacket, it gets cold on the water.
      </p>
    </div>
  );
}
