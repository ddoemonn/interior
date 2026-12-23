"use client";

import { useId, useState } from "react";
import { PasswordStrength } from "@/components/interior/password-strength";

export function PasswordStrengthDemo() {
  const id = useId();
  const [value, setValue] = useState("");

  return (
    <div className="mx-auto w-full max-w-[320px]">
      <label
        htmlFor={id}
        className="block text-[13px] font-medium text-neutral-900 dark:text-neutral-100"
      >
        New password
      </label>

      <input
        id={id}
        type="password"
        value={value}
        autoComplete="new-password"
        spellCheck={false}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Type a password"
        className="mt-1.5 h-10 w-full rounded-[10px] border border-black/[0.06] dark:border-transparent bg-white dark:bg-white/[0.05] px-3 text-[13px] text-neutral-900 outline-none transition-[border-color] duration-150 placeholder:text-neutral-400 focus:border-[#0F6FFF] dark:focus:border-[#0F6FFF] focus-visible:outline-none dark:text-neutral-100 dark:placeholder:text-neutral-500"
      />

      <PasswordStrength value={value} className="mt-3" />
    </div>
  );
}
