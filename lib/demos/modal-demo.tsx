"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Modal } from "@/components/interior/modal";

const WORD = {
  opacity: { duration: 0.15, ease: "linear" },
  filter: { duration: 0.15, ease: "linear" },
  y: { type: "spring", duration: 0.28, bounce: 0 },
} as const;
const PRESS = { type: "spring", duration: 0.24, bounce: 0 } as const;
const DOWN = { scaleX: 0.97, scaleY: 0.93 } as const;

export function ModalDemo() {
  const [open, setOpen] = useState(false);
  const [working, setWorking] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const confirm = () => {
    setWorking(true);
    timers.current.push(
      setTimeout(() => {
        setWorking(false);
        setOpen(false);
      }, 900),
    );
  };

  return (
    <div className="grid w-full place-items-center">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mat-cap press h-9 rounded-[9px] px-3.5 text-[13px] font-medium text-ink"
      >
        Delete project
      </button>

      <Modal
        open={open}
        onClose={() => (working ? undefined : setOpen(false))}
        initialFocusRef={cancelRef}
        closeOnBackdrop={!working}
        closeOnEscape={!working}
        title="Delete atlas-edge?"
        description="This removes the project, its deployments and its domains. It cannot be undone."
        footer={
          <>
            <motion.button
              ref={cancelRef}
              type="button"
              whileTap={DOWN}
              transition={PRESS}
              onClick={() => setOpen(false)}
              className="h-8 rounded-[8px] border border-transparent bg-black/[0.05] dark:bg-white/[0.05] px-3 text-[12.5px] font-medium text-neutral-900 outline-none transition-colors duration-150 hover:bg-black/[0.08] focus-visible:border-[#0F6FFF] dark:focus-visible:border-[#0F6FFF] dark:text-neutral-100 dark:hover:bg-white/[0.08]"
            >
              Cancel
            </motion.button>
            <motion.button
              type="button"
              whileTap={working ? undefined : DOWN}
              transition={PRESS}
              onClick={confirm}
              className="grid h-8 place-items-center rounded-[8px] bg-[#171717] px-3 text-[12.5px] font-medium text-white outline-none transition-[background-color] duration-150 hover:bg-[#383838] focus-visible:shadow-[0_0_0_2px_#fff,0_0_0_4px_#0F6FFF] disabled:opacity-60 dark:bg-[#EDEDED] dark:text-[#0A0A0A] dark:hover:bg-[#CCCCCC] dark:focus-visible:shadow-[0_0_0_2px_#0A0A0A,0_0_0_4px_#0F6FFF]"
            >
              <span aria-hidden className="invisible col-start-1 row-start-1">
                Deleting
              </span>
              <motion.span
                aria-hidden
                className="col-start-1 row-start-1"
                initial={false}
                animate={
                  working
                    ? { opacity: 0, y: -5, filter: "blur(3px)" }
                    : { opacity: 1, y: 0, filter: "blur(0px)" }
                }
                transition={WORD}
              >
                Delete
              </motion.span>
              <motion.span
                aria-hidden
                className="col-start-1 row-start-1"
                initial={false}
                animate={
                  working
                    ? { opacity: 1, y: 0, filter: "blur(0px)" }
                    : { opacity: 0, y: 5, filter: "blur(3px)" }
                }
                transition={WORD}
              >
                Deleting
              </motion.span>
              <span className="sr-only">{working ? "Deleting" : "Delete"}</span>
            </motion.button>
          </>
        }
      >
        <p className="text-neutral-500 dark:text-neutral-400">
          Four deployments and one custom domain are attached.
        </p>
      </Modal>
    </div>
  );
}
