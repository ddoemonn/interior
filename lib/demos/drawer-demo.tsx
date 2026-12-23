"use client";

import { useState } from "react";
import { Drawer } from "@/components/interior/drawer";

const FIELD =
  "h-10 w-full rounded-[10px] border border-transparent bg-black/[0.05] dark:bg-white/[0.05] px-3 text-[13px] text-neutral-900 outline-none transition-[border-color] duration-150 placeholder:text-neutral-400 focus:border-[#0F6FFF] dark:focus:border-[#0F6FFF] dark:text-neutral-100 dark:placeholder:text-neutral-500";

const LABEL =
  "block text-[11px] font-medium uppercase tracking-[0.06em] text-neutral-400 dark:text-neutral-500";

export function DrawerDemo() {
  const [open, setOpen] = useState(false);

  return (
    <div className="grid w-full place-items-center">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mat-cap press h-9 rounded-[9px] px-3.5 text-[13px] font-medium text-ink"
      >
        Edit profile
      </button>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        width={420}
        title="Edit profile"
        description="Visible to everyone in the workspace"
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="h-8 rounded-[8px] border border-transparent bg-black/[0.05] dark:bg-white/[0.05] px-3 text-[12.5px] font-medium text-neutral-900 outline-none transition-colors duration-150 hover:bg-black/[0.08] focus-visible:border-[#0F6FFF] dark:focus-visible:border-[#0F6FFF] dark:text-neutral-100 dark:hover:bg-white/[0.08]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="h-8 rounded-[8px] bg-[#171717] px-3 text-[12.5px] font-medium text-white outline-none transition-colors duration-150 hover:bg-[#383838] dark:text-neutral-900 dark:bg-[#EDEDED] dark:hover:bg-[#CCCCCC]"
            >
              Save changes
            </button>
          </div>
        }
      >
        <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
          <div className="space-y-1.5">
            <label htmlFor="drawer-name" className={LABEL}>
              Display name
            </label>
            <input
              id="drawer-name"
              defaultValue="Mira Sandoval"
              className={FIELD}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="drawer-role" className={LABEL}>
              Role
            </label>
            <select id="drawer-role" defaultValue="design" className={FIELD}>
              <option value="design">Design</option>
              <option value="eng">Engineering</option>
              <option value="ops">Operations</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="drawer-email" className={LABEL}>
              Email
            </label>
            <input
              id="drawer-email"
              type="email"
              defaultValue="mira@studio.co"
              className={FIELD}
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="drawer-bio" className={LABEL}>
              About
            </label>
            <textarea
              id="drawer-bio"
              rows={4}
              defaultValue="Interiors, mostly residential. Currently rebuilding a 1930s terrace in Lisbon."
              className={`${FIELD} h-auto resize-none py-2.5 leading-relaxed`}
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px] text-neutral-600 dark:text-neutral-300">
            <input
              type="checkbox"
              defaultChecked
              className="size-3.5 rounded-[5px] accent-[#0F6FFF]"
            />
            Show my local time to teammates
          </label>
        </form>
      </Drawer>
    </div>
  );
}
