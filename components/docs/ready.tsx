"use client";

import { useEffect } from "react";

export function Ready() {
  useEffect(() => {
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        document.documentElement.dataset.ready = "";
      });
    });
    return () => cancelAnimationFrame(raf);
  }, []);
  return null;
}
