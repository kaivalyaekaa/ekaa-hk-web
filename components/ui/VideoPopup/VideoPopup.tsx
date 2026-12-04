"use client";

import { useCallback, useEffect, useRef } from "react";
import styles from "./VideoPopup.module.css";

type Props = {
  open: boolean;
  onClose: () => void;
  src?: string;     // URL for an <iframe>; if empty the popup is a no-op
  title?: string;   // accessible name for the dialog and iframe
};

// Builds an embed URL for the two providers EKAA uses. Anything else is used
// as-is — if the content supplier pastes an already-embeddable link, we trust
// it rather than mangle it.
function toEmbed(src: string): string {
  try {
    const u = new URL(src);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = u.pathname.replace(/^\/+/, "");
      return `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      const id = u.searchParams.get("v");
      if (id) return `https://www.youtube-nocookie.com/embed/${id}?rel=0`;
      if (u.pathname.startsWith("/embed/")) return `https://www.youtube-nocookie.com${u.pathname}`;
    }
    if (host === "vimeo.com") {
      const id = u.pathname.split("/").filter(Boolean).pop();
      if (id) return `https://player.vimeo.com/video/${id}`;
    }
    return src;
  } catch {
    return src;
  }
}

export function VideoPopup({ open, onClose, src, title = "Video" }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const handleClose = useCallback(() => onClose(), [onClose]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") handleClose(); };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    // Focus the close button for keyboard users once mounted.
    queueMicrotask(() => closeBtnRef.current?.focus());
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, handleClose]);

  if (!open || !src) return null;

  const embed = toEmbed(src);

  return (
    <div
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div className={styles.dialog} ref={dialogRef}>
        <button
          ref={closeBtnRef}
          type="button"
          className={styles.close}
          onClick={handleClose}
          aria-label="Close video"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M6 18L18 6" />
          </svg>
        </button>
        <div className={styles.frameWrap}>
          <iframe
            className={styles.frame}
            src={embed}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}
