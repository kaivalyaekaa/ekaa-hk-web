"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RegisterSheet } from "./RegisterSheet";

// Mounted once in app/layout.tsx. Intercepts clicks on any element
// marked `data-open-register` and opens the sheet on phone/tablet
// (<1,100px). On laptop it lets the native link go (href="#register"),
// so the page scrolls to the inline form instead. Reduced-motion is
// delegated to the sheet's own CSS — we just open/close the state.
export function RegisterSheetProvider() {
  const [open, setOpen] = useState(false);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const trigger = target.closest<HTMLElement>("[data-open-register]");
      if (!trigger) return;
      // Laptop: ignore, let the anchor scroll to the inline form.
      if (window.matchMedia("(min-width: 1100px)").matches) return;
      e.preventDefault();
      openerRef.current = trigger;
      setOpen(true);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    // Return focus to the button that opened the sheet.
    setTimeout(() => openerRef.current?.focus(), 30);
  }, []);

  return <RegisterSheet open={open} onClose={close} />;
}
