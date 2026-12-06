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
        className="mt-1.5 h-10 w-full rounded-[10px] border border-black/[0.12] bg-transparent px-3 text-[13px] text-neutral-900 outline-none transition-[background-color,border-color,box-shadow] duration-150 placeholder:text-neutral-400 focus:border-[#0F6FFF] focus:bg-white focus:shadow-none focus-visible:outline-none dark:border-white/[0.14] dark:bg-transparent dark:text-neutral-100 dark:shadow-none dark:placeholder:text-neutral-500 dark:focus:border-[#2E8BFF] dark:focus:bg-[#242424]"
      />

      <PasswordStrength value={value} className="mt-3" />
    </div>
  );
}
