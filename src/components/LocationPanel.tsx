import { useEffect, useState, type ReactNode } from "react";
import type { Location, PeriodFilter } from "../types";
import { periodById } from "../data/periods";
import Lightbox from "./Lightbox";

/*
 * Note: verificationStatus, needsVerification and researchNotes are internal fields for the
 * project team (editable in /admin). They are intentionally not shown to visitors.
 */

interface LocationPanelProps {
  location: Location;
  index: number;
  total: number;
  period: PeriodFilter;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line pt-4">
      <h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-cinnabar">{title}</h3>
      <div className="text-[15px] leading-relaxed text-ink">{children}</div>
    </section>
  );
}

/** A text section that is hidden when the CMS field is left empty. */
function TextSection({ title, text }: { title: string; text: string }) {
  if (!text) return null;
  return (
    <Section title={title}>
      <p>{text}</p>
    </Section>
  );
}

export default function LocationPanel({ location, index, total, period, onClose, onPrev, onNext }: LocationPanelProps) {
  const loc = location;
  // Index into allPhotos of the photo open in the full-screen viewer, or null when closed.
  const [viewing, setViewing] = useState<number | null>(null);
  const allPhotos = loc.image ? [loc.image, ...loc.gallery] : loc.gallery;
  const offset = loc.image ? 1 : 0;

  // Close the viewer when switching to another site
  useEffect(() => setViewing(null), [loc.id]);

  return (
    <article key={loc.id} className="fade-up flex flex-col gap-4" aria-labelledby="location-title">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-sm text-ink-soft transition-colors hover:bg-paper-dark hover:text-ink"
        >
          <span aria-hidden>←</span> All sites
        </button>
        <div className="flex items-center gap-1 text-sm text-ink-soft">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous site"
            className="rounded-md px-2 py-1 transition-colors hover:bg-paper-dark hover:text-ink"
          >
            ‹
          </button>
          <span className="tabular-nums">
            {index + 1} / {total}
          </span>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next site"
            className="rounded-md px-2 py-1 transition-colors hover:bg-paper-dark hover:text-ink"
          >
            ›
          </button>
        </div>
      </div>

      <header>
        {loc.category && (
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">{loc.category}</p>
        )}
        <h2 id="location-title" className="font-serif text-2xl font-semibold leading-tight text-ink">
          {loc.name}
          {loc.chineseName && <span className="ml-2 font-normal text-ink-soft">{loc.chineseName}</span>}
        </h2>
        {loc.dateSummary && <p className="mt-1 text-sm text-ink-soft">{loc.dateSummary}</p>}
        {loc.address && <p className="mt-0.5 text-sm text-ink-soft">{loc.address}</p>}
        {loc.relevantPeriods.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {loc.relevantPeriods.map((p) => (
              <span
                key={p}
                className={`rounded-full border px-2 py-0.5 text-[11px] ${
                  p === period ? "border-cinnabar bg-cinnabar text-paper" : "border-line text-ink-soft"
                }`}
              >
                {periodById[p]?.label ?? p}
              </span>
            ))}
          </div>
        )}
      </header>

      {loc.image && (
        <figure>
          <button
            type="button"
            onClick={() => setViewing(0)}
            aria-label={`Enlarge photo: ${loc.image.alt}`}
            className="block w-full cursor-zoom-in overflow-hidden rounded-md"
          >
            <img
              src={loc.image.src}
              alt={loc.image.alt}
              loading="lazy"
              className="max-h-[440px] w-full bg-paper-dark object-cover transition-transform duration-300 hover:scale-[1.02]"
            />
          </button>
          {(loc.image.caption || loc.image.credit || loc.image.license) && (
            <figcaption className="mt-1 text-[11px] text-ink-soft">
              {loc.image.caption && <span className="block text-xs text-ink">{loc.image.caption}</span>}
              {[loc.image.credit, loc.image.license].filter(Boolean).join(" · ")}
            </figcaption>
          )}
        </figure>
      )}

      {loc.gallery.length > 0 && (
        <section aria-label="More photos">
          <h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-cinnabar">More photos</h3>
          <ul className="grid grid-cols-3 gap-2">
            {loc.gallery.map((g, i) => (
              <li key={g.src}>
                <button
                  type="button"
                  onClick={() => setViewing(i + offset)}
                  aria-label={`Enlarge photo: ${g.caption || g.alt}`}
                  className="group block w-full cursor-zoom-in overflow-hidden rounded-md border border-line"
                >
                  <img
                    src={g.src}
                    alt={g.alt}
                    loading="lazy"
                    className="aspect-square w-full bg-paper-dark object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-[11px] text-ink-soft">Click a photo to enlarge it and read its caption.</p>
        </section>
      )}

      {viewing !== null && (
        <Lightbox photos={allPhotos} index={viewing} onIndexChange={setViewing} onClose={() => setViewing(null)} />
      )}

      <TextSection title="Historical background" text={loc.description} />

      {loc.historicalEvents.length > 0 && (
        <Section title="Key moments">
          <ol className="relative ml-1 space-y-3 border-l border-line pl-4">
            {loc.historicalEvents.map((e, i) => {
              const highlight = period !== "all" && e.period === period;
              const faded = period !== "all" && e.period !== period;
              return (
                <li key={i} className={`relative transition-opacity ${faded ? "opacity-55" : ""}`}>
                  <span
                    className={`absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-card ${
                      highlight ? "bg-cinnabar" : "bg-gold"
                    }`}
                    aria-hidden
                  />
                  <p className="font-serif text-sm font-semibold text-ink">{e.date}</p>
                  <p className="text-sm leading-relaxed text-ink-soft">{e.text}</p>
                </li>
              );
            })}
          </ol>
        </Section>
      )}

      <TextSection title="Cultural significance" text={loc.culturalSignificance} />
      <TextSection title="Connection to Chinatown history" text={loc.broaderConnection} />
      <TextSection title="Contribution to cultural preservation" text={loc.preservationConnection} />

      {loc.sources.length > 0 && (
        <Section title="Sources">
          <ul className="space-y-1.5 text-sm">
            {loc.sources.map((s, i) => (
              <li key={i}>
                {s.url ? (
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-cinnabar underline decoration-cinnabar/30 underline-offset-2 hover:decoration-cinnabar"
                  >
                    {s.title}
                  </a>
                ) : (
                  <span>{s.title}</span>
                )}
                {s.publisher && <span className="text-ink-soft"> — {s.publisher}</span>}
                {s.note && <span className="block text-xs text-ink-soft/80">{s.note}</span>}
              </li>
            ))}
          </ul>
        </Section>
      )}
    </article>
  );
}
