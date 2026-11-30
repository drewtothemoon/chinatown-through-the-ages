import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import type { LocationImage } from "../types";

interface LightboxProps {
  photos: LocationImage[];
  index: number;
  onIndexChange: (i: number) => void;
  onClose: () => void;
}

/** Full-screen photo viewer. Esc closes, ←/→ move between photos. */
export default function Lightbox({ photos, index, onIndexChange, onClose }: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const photo = photos[index];
  const many = photos.length > 1;
  const go = (dir: 1 | -1) => onIndexChange((index + dir + photos.length) % photos.length);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight" && many) go(1);
      else if (e.key === "ArrowLeft" && many) go(-1);
      else return;
      // Keep the page's own Esc handler (which closes the site panel) from also firing.
      e.stopImmediatePropagation();
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey, true);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = prevOverflow;
    };
  });

  if (!photo) return null;
  const credit = [photo.credit, photo.license].filter(Boolean).join(" · ");

  // Rendered into <body> so it covers the whole page (the side panel's animation would otherwise trap it).
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      className="fade-up fixed inset-0 z-[2000] flex items-center justify-center bg-ink/90 p-4"
      onClick={onClose}
    >
      <figure className="flex max-h-full w-full max-w-4xl flex-col items-center" onClick={(e) => e.stopPropagation()}>
        <img src={photo.src} alt={photo.alt} className="max-h-[78vh] w-auto max-w-full rounded-md object-contain shadow-lg" />
        <figcaption className="mt-3 max-w-2xl text-center text-sm text-paper">
          {photo.caption && <span className="block">{photo.caption}</span>}
          {credit && <span className="mt-0.5 block text-xs text-paper/70">{credit}</span>}
          {many && (
            <span className="mt-1 block text-xs tabular-nums text-paper/60">
              {index + 1} / {photos.length}
            </span>
          )}
        </figcaption>
      </figure>

      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close photo"
        className="absolute right-3 top-3 rounded-full bg-paper/10 px-3 py-1.5 text-lg leading-none text-paper transition-colors hover:bg-paper/25"
      >
        ×
      </button>
      {many && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              go(-1);
            }}
            aria-label="Previous photo"
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-paper/10 px-3 py-2 text-2xl leading-none text-paper transition-colors hover:bg-paper/25 sm:left-4"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              go(1);
            }}
            aria-label="Next photo"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-paper/10 px-3 py-2 text-2xl leading-none text-paper transition-colors hover:bg-paper/25 sm:right-4"
          >
            ›
          </button>
        </>
      )}
    </div>,
    document.body,
  );
}
