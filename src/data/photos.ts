import type { GalleryPhoto, PhotoGalleryContent } from "../types";
import raw from "../content/photos.json";
import { arr, assetUrl, obj, optStr, str } from "./normalize";

/**
 * PHOTO GALLERY (the "Photos" tab)
 * Content lives in src/content/photos.json — edit it through the CMS at /admin.
 * For photos whose exact location isn't confirmed; site-specific photos belong on the site itself.
 */
const r = obj(raw);

export const photoGallery: PhotoGalleryContent = {
  heading: str(r.heading),
  intro: str(r.intro),
  photos: arr(r.photos)
    .map(obj)
    .filter((p) => str(p.src))
    .map(
      (p): GalleryPhoto => ({
        src: assetUrl(str(p.src)),
        alt: str(p.alt) || str(p.caption),
        caption: optStr(p.caption),
        credit: str(p.credit),
        license: str(p.license),
        locationId: optStr(p.locationId),
      }),
    ),
};
