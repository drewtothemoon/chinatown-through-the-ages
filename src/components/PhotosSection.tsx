import { useState } from "react";
import { photoGallery } from "../data/photos";
import { locations } from "../data/locations";
import Lightbox from "./Lightbox";

/**
 * The "Photos" tab: photos from the team's fieldwork that aren't tied to a confirmed map site.
 * Shown only when "showPhotosTab" is on in src/content/site.json (Site text in /admin).
 */
export default function PhotosSection({ onShowOnMap }: { onShowOnMap: (locationId: string) => void }) {
  const [viewing, setViewing] = useState<number | null>(null);
  const { heading, intro, photos } = photoGallery;
  if (photos.length === 0) return null;

  const siteName = (id?: string) => (id ? locations.find((l) => l.id === id)?.name : undefined);

  return (
    <section id="photos" className="scroll-mt-20 border-t border-line">
      <div className="mx-auto max-w-[1400px] px-4 py-14 sm:px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-cinnabar">Photos</p>
        <h2 className="mt-2 font-serif text-3xl font-semibold leading-tight text-ink">{heading}</h2>
        {intro && <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-ink-soft">{intro}</p>}

        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((p, i) => {
            const linked = siteName(p.locationId);
            return (
              <li key={p.src} className="flex flex-col">
                <button
                  type="button"
                  onClick={() => setViewing(i)}
                  aria-label={`Enlarge photo: ${p.caption || p.alt}`}
                  className="group block w-full cursor-zoom-in overflow-hidden rounded-lg border border-line bg-paper-dark"
                >
                  <img
                    src={p.src}
                    alt={p.alt}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </button>
                {p.caption && <p className="mt-2 text-sm leading-snug text-ink">{p.caption}</p>}
                {linked && p.locationId && (
                  <button
                    type="button"
                    onClick={() => onShowOnMap(p.locationId!)}
                    title={`Show ${linked} on the map`}
                    aria-label={`Show ${linked} on the map`}
                    className="mt-1 self-start text-left text-xs font-medium text-cinnabar underline decoration-cinnabar/30 underline-offset-2 hover:decoration-cinnabar"
                  >
                    See on the map →
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {viewing !== null && (
        <Lightbox photos={photos} index={viewing} onIndexChange={setViewing} onClose={() => setViewing(null)} />
      )}
    </section>
  );
}
