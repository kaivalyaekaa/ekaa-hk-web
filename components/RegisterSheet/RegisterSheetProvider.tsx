"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RegisterSheet } from "./RegisterSheet";

// Mounted once in app/layout.tsx. Intercepts clicks on any element
// marked `data-open-register` and opens the sheet at every width.
// Phone / tablet (<1,100): renders as a bottom sheet. Laptop (≥1,100):
// renders as a centred dialog — same component, media-queried CSS.
// Reduced-motion is delegated to the sheet's own CSS; we only own
// open / close state and the focus-return ref.
export function RegisterSheetProvider() {
  const [open, setOpen] = useState(false);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const trigger = target.closest<HTMLElement>("[data-open-register]");
      if (!trigger) return;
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
