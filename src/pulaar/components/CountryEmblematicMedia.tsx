// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useEffect, useRef, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, Globe, Loader2, Maximize2, X } from 'lucide-react';
import { fetchWikimediaDocumentaryPhotos, type WikimediaDocPhotoItem } from './WikimediaDocPhoto';
import { SpeakButton } from './VoiceControls';
import type { PulaarVariantId, UILanguage } from '../types/pulaar';

export interface CountryMediaInput {
  cca2: string;
  nameFr: string;
  nameEn: string;
  capitalFr: string;
  capitalEn?: string;
  wikiTitleFr: string;
  continent: string;
  subregionFr: string;
}

export interface ResolvedCountryPhoto {
  url: string;
  caption: string;
}

const SESSION_CACHE_PREFIX = 'pulaar_country_photo_v3:';
const photoMemCache = new Map<string, ResolvedCountryPhoto | null>();
const inflightRequests = new Map<string, Promise<ResolvedCountryPhoto | null>>();

/**
 * Curated iconic landscape & architectural Wikipedia landmarks for countries whose
 * default Wikipedia lead image is frequently a map, locator, or low-resolution thumbnail.
 */
const CURATED_COUNTRY_PHOTO_LANDMARKS: Record<
  string,
  { wikiFr: string[]; wikiEn: string[]; commonsQuery: string }
> = {
  GN: {
    wikiFr: ['Conakry', 'Chutes_de_Kambadaga', 'Mont_Nimba', 'Fouta-Djalon'],
    wikiEn: ['Conakry', 'Fouta_Djallon', 'Mount_Nimba'],
    commonsQuery: 'Conakry Fouta Djallon Guinea landscape waterfall',
  },
  GW: {
    wikiFr: ['Archipel_des_Bijagos', 'Bissau', 'Île_de_Bolama', "Parc_national_d'Orango"],
    wikiEn: ['Bissagos_Islands', 'Bissau', 'Orango_National_Park'],
    commonsQuery: 'Bijagos Islands Bissau Guinea-Bissau coast landscape',
  },
  GM: {
    wikiFr: ['Banjul', 'Fleuve_Gambie'],
    wikiEn: ['Banjul', 'Gambia_River'],
    commonsQuery: 'Banjul Gambia River beach landscape',
  },
  MR: {
    wikiFr: ['Chinguetti', 'Nouakchott', "Banc_d'Arguin"],
    wikiEn: ['Chinguetti', 'Nouakchott', "Banc_d'Arguin_National_Park"],
    commonsQuery: 'Chinguetti desert Mauritania Nouakchott landscape',
  },
  SL: {
    wikiFr: ['Freetown', 'Îles_Banana'],
    wikiEn: ['Freetown', 'Lumley_Beach'],
    commonsQuery: 'Freetown Sierra Leone mountains coast',
  },
  LR: {
    wikiFr: ['Monrovia', 'Mont_Nimba'],
    wikiEn: ['Monrovia', 'Sapo_National_Park'],
    commonsQuery: 'Monrovia Liberia coast landscape',
  },
  TG: {
    wikiFr: ['Lomé', 'Koutammakou'],
    wikiEn: ['Lomé', 'Koutammakou'],
    commonsQuery: 'Koutammakou Lomé Togo landscape',
  },
  BJ: {
    wikiFr: ['Ganvié', 'Ouidah', 'Cotonou'],
    wikiEn: ['Ganvie', 'Ouidah', 'Cotonou'],
    commonsQuery: 'Ganvie Cotonou Benin landscape',
  },
};

// Gentle concurrency limiter so rendering all 195 country cards remains silky-smooth
const MAX_CONCURRENT = 6;
let activeFetches = 0;
const fetchQueue: Array<() => void> = [];

function runQueued<T>(fn: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const start = () => {
      activeFetches += 1;
      fn()
        .then(resolve, reject)
        .finally(() => {
          activeFetches -= 1;
          const next = fetchQueue.shift();
          if (next) next();
        });
    };
    if (activeFetches < MAX_CONCURRENT) {
      start();
    } else {
      fetchQueue.push(start);
    }
  });
}

export function getOfficialFlagUrl(cca2: string): string {
  return `https://flagcdn.com/w640/${cca2.trim().toLowerCase()}.png`;
}

function isUsableCountryPhotoUrl(url: string | undefined, hint = ''): boolean {
  if (!url || !/^https?:\/\//i.test(url)) return false;
  const cleanUrl = url.split('?')[0];
  const filename = cleanUrl.split('/').pop() || '';
  const hay = `${filename} ${hint}`.toLowerCase();
  if (
    /flag|drapeau|bandeira|bandera|bandiera|flagge|flaga|vlag|coat_of_arms|coat-of-arms|armoiries|blason|escudo|brasao|wappen|emblem|seal_of|locator|orthographic|blank_map|location_map|map_of|highlands_map|_map\.|carte_|provinces|subdivisions|regions_of|location_of|icon|logo|symbol|chart|graph|diagram|signature|topograph|relief_map|koppen|blank|\.svg$/i.test(
      hay
    )
  ) {
    return false;
  }
  return (
    /\.(jpe?g|png|webp)$/i.test(cleanUrl) ||
    /^https:\/\/(?:upload|thumb)\.wikimedia\.org\//i.test(cleanUrl)
  );
}

async function fetchWikiSummaryPhoto(
  lang: 'fr' | 'en',
  title: string
): Promise<ResolvedCountryPhoto | null> {
  const cleanTitle = title.trim();
  if (!cleanTitle || /non renseign/i.test(cleanTitle)) return null;
  try {
    const resp = await fetch(
      `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
        cleanTitle.replace(/\s+/g, '_')
      )}`
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      title?: string;
      description?: string;
      originalimage?: { source?: string };
      thumbnail?: { source?: string };
    };
    const candidate = data.originalimage?.source || data.thumbnail?.source;
    if (candidate && isUsableCountryPhotoUrl(candidate, data.title || '')) {
      return {
        url: candidate,
        caption: data.description
          ? `${data.title || cleanTitle} — ${data.description}`
          : data.title || cleanTitle,
      };
    }
    return null;
  } catch {
    return null;
  }
}

async function fetchServerCountryPhoto(
  country: CountryMediaInput
): Promise<ResolvedCountryPhoto | null> {
  try {
    const params = new URLSearchParams({
      cca2: country.cca2,
      nameFr: country.nameFr,
      nameEn: country.nameEn,
      capitalFr: country.capitalFr || '',
      capitalEn: country.capitalEn || '',
      wikiTitleFr: country.wikiTitleFr || country.nameFr,
    });
    const resp = await fetch(`/api/encyclopedia/country-photo?${params.toString()}`);
    if (!resp.ok) return null;
    const data = (await resp.json()) as { photo?: ResolvedCountryPhoto | null };
    if (data.photo?.url && isUsableCountryPhotoUrl(data.photo.url, data.photo.caption)) {
      return data.photo;
    }
    return null;
  } catch {
    return null;
  }
}

export async function resolveCountryEmblematicPhoto(
  country: CountryMediaInput
): Promise<ResolvedCountryPhoto | null> {
  const code = country.cca2.toUpperCase();
  if (photoMemCache.has(code)) {
    return photoMemCache.get(code) ?? null;
  }

  try {
    const cachedRaw = sessionStorage.getItem(SESSION_CACHE_PREFIX + code);
    if (cachedRaw) {
      const parsed = JSON.parse(cachedRaw) as ResolvedCountryPhoto;
      if (parsed?.url) {
        photoMemCache.set(code, parsed);
        return parsed;
      }
    }
  } catch {
    // Ignore storage errors
  }

  const existing = inflightRequests.get(code);
  if (existing) return existing;

  const promise = runQueued(async (): Promise<ResolvedCountryPhoto | null> => {
    // 1. Server-side cached live Wikipedia/Wikimedia proxy (fastest, zero mobile CORS/rate limits)
    const serverHit = await fetchServerCountryPhoto(country);
    if (serverHit) return serverHit;

    // 2. Curated real landmark/landscape override via direct Wikipedia REST API
    const curated = CURATED_COUNTRY_PHOTO_LANDMARKS[code];
    if (curated) {
      for (const titleFr of curated.wikiFr) {
        const hit = await fetchWikiSummaryPhoto('fr', titleFr);
        if (hit) return hit;
      }
      for (const titleEn of curated.wikiEn) {
        const hit = await fetchWikiSummaryPhoto('en', titleEn);
        if (hit) return hit;
      }
      const curatedWm = await fetchWikimediaDocumentaryPhotos(curated.commonsQuery, undefined, 2);
      if (curatedWm.length > 0) {
        return {
          url: curatedWm[0].thumbUrl || curatedWm[0].fullUrl,
          caption: curatedWm[0].caption || `${country.nameFr} — Photographie documentaire`,
        };
      }
    }

    // 3. Direct French/English Wikipedia capital & country summaries
    if (country.capitalFr && !/non renseign/i.test(country.capitalFr)) {
      const frCapital = await fetchWikiSummaryPhoto('fr', country.capitalFr);
      if (frCapital) return frCapital;
    }
    const frCountry = await fetchWikiSummaryPhoto('fr', country.wikiTitleFr || country.nameFr);
    if (frCountry) return frCountry;

    if (country.capitalEn && !/non renseign/i.test(country.capitalEn)) {
      const enCapital = await fetchWikiSummaryPhoto('en', country.capitalEn);
      if (enCapital) return enCapital;
    }
    const enCountry = await fetchWikiSummaryPhoto('en', country.nameEn);
    if (enCountry) return enCountry;

    // 4. Live Wikimedia Commons filetype:bitmap search
    const wmPhotos = await fetchWikimediaDocumentaryPhotos(
      `${country.capitalEn || country.nameEn} ${country.nameEn} architecture landmark`,
      `${country.nameEn} landscape city`,
      2
    );
    if (wmPhotos.length > 0) {
      return {
        url: wmPhotos[0].thumbUrl || wmPhotos[0].fullUrl,
        caption: wmPhotos[0].caption || `${country.nameFr} — Photographie documentaire`,
      };
    }

    return null;
  })
    .then((result) => {
      photoMemCache.set(code, result);
      if (result) {
        try {
          sessionStorage.setItem(SESSION_CACHE_PREFIX + code, JSON.stringify(result));
        } catch {
          // Ignore quota errors
        }
      }
      inflightRequests.delete(code);
      return result;
    })
    .catch(() => {
      inflightRequests.delete(code);
      return null;
    });

  inflightRequests.set(code, promise);
  return promise;
}

interface CountryEmblematicPhotoProps {
  country: CountryMediaInput;
  overrideUrl?: string | null;
  alt?: string;
  className?: string;
  eager?: boolean;
}

export const CountryEmblematicPhoto: React.FC<CountryEmblematicPhotoProps> = ({
  country,
  overrideUrl,
  alt,
  className = 'w-full h-full object-cover',
  eager = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cached = photoMemCache.get(country.cca2.toUpperCase());
  const [photoUrl, setPhotoUrl] = useState<string | null>(overrideUrl || cached?.url || null);
  const [photoLoaded, setPhotoLoaded] = useState<boolean>(Boolean(overrideUrl || cached?.url));
  const [photoFailed, setPhotoFailed] = useState(false);
  const [loading, setLoading] = useState<boolean>(!overrideUrl && !cached?.url);

  useEffect(() => {
    setPhotoFailed(false);
    if (overrideUrl) {
      setPhotoUrl(overrideUrl);
      setLoading(false);
      return;
    }
    const existing = photoMemCache.get(country.cca2.toUpperCase());
    if (existing?.url) {
      setPhotoUrl(existing.url);
      setLoading(false);
      return;
    }
    setPhotoUrl(null);
    setPhotoLoaded(false);
    setLoading(true);

    let cancelled = false;
    const loadNow = () => {
      void resolveCountryEmblematicPhoto(country)
        .then((res) => {
          if (!cancelled && res?.url) {
            setPhotoUrl(res.url);
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    };

    if (eager || typeof IntersectionObserver === 'undefined') {
      loadNow();
      return () => {
        cancelled = true;
      };
    }

    const node = containerRef.current;
    if (!node) {
      loadNow();
      return () => {
        cancelled = true;
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          loadNow();
        }
      },
      { rootMargin: '280px 0px' }
    );
    observer.observe(node);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [country.cca2, country.nameFr, country.capitalFr, country.wikiTitleFr, overrideUrl, eager]);

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden bg-[#061E16]">
      {/* Refined dark forest-green & soft gold shimmer while fetching live photo (zero repeated static stock images) */}
      {!photoLoaded && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 bg-gradient-to-br from-[#06261C] via-[#0D3B2E] to-[#051B14] flex items-center justify-center ${
            loading ? 'animate-pulse' : ''
          }`}
        >
          {(!loading || photoFailed) && (
            <div className="flex flex-col items-center gap-1.5 opacity-45">
              <Globe className="w-6 h-6 text-[#EED285]" />
              <span className="text-[10px] uppercase tracking-[0.14em] text-[#EED285] font-semibold">
                {country.nameFr}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Dynamic real live Wikipedia / Wikimedia Commons country photograph */}
      {photoUrl && !photoFailed && (
        <img
          src={photoUrl}
          alt={alt || `Photographie emblématique de ${country.nameFr}`}
          loading={eager ? 'eager' : 'lazy'}
          referrerPolicy="no-referrer"
          onLoad={() => setPhotoLoaded(true)}
          onError={() => {
            setPhotoFailed(true);
            setPhotoLoaded(false);
          }}
          className={`absolute inset-0 ${className} transition-opacity duration-500 ${
            photoLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
};

interface CountryPhotoGalleryProps {
  country: CountryMediaInput;
  leadPhotoUrl?: string | null;
  leadPhotoCaption?: string | null;
  uiLanguage: UILanguage;
  variantId?: PulaarVariantId;
  billingToken?: string | null;
}

export const CountryPhotoGallery: React.FC<CountryPhotoGalleryProps> = ({
  country,
  leadPhotoUrl,
  leadPhotoCaption,
  uiLanguage,
  variantId = 'fuuta_tooro',
  billingToken = null,
}) => {
  const [photos, setPhotos] = useState<WikimediaDocPhotoItem[]>([]);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setFailedIds({});
    const capitalClean =
      country.capitalEn && !/non renseign/i.test(country.capitalEn)
        ? country.capitalEn
        : country.capitalFr && !/non renseign/i.test(country.capitalFr)
        ? country.capitalFr
        : '';

    const curatedGallery = CURATED_COUNTRY_PHOTO_LANDMARKS[country.cca2.toUpperCase()];
    const primaryQuery = curatedGallery
      ? curatedGallery.commonsQuery
      : capitalClean
      ? `${capitalClean} ${country.nameEn} architecture landmark`
      : `${country.nameEn} landscape monument heritage`;
    const secondaryQuery = `${country.nameEn} culture landscape city`;

    const fetchServerGallery = async (): Promise<WikimediaDocPhotoItem[]> => {
      try {
        const params = new URLSearchParams({
          q: primaryQuery,
          fallback: secondaryQuery,
          limit: '9',
        });
        const resp = await fetch(`/api/wikimedia/gallery?${params.toString()}`);
        if (!resp.ok) return [];
        const data = (await resp.json()) as {
          photos?: Array<{
            id: string;
            title: string;
            url: string;
            thumbUrl: string;
            caption: string;
            author: string;
            license: string;
          }>;
        };
        return (data.photos || []).map((p) => ({
          id: `srv-${p.id}`,
          title: p.title,
          fullUrl: p.url || p.thumbUrl,
          thumbUrl: p.thumbUrl || p.url,
          caption: p.caption,
          author: p.author,
          license: p.license,
        }));
      } catch {
        return [];
      }
    };

    Promise.all([
      resolveCountryEmblematicPhoto(country),
      fetchServerGallery(),
      fetchWikimediaDocumentaryPhotos(primaryQuery, secondaryQuery, 6),
      fetchWikimediaDocumentaryPhotos(`${country.nameFr} paysage patrimoine`, undefined, 4),
    ])
      .then(([wikiLead, srvPhotos, wmA, wmB]) => {
        if (!active) return;
        const merged: WikimediaDocPhotoItem[] = [];
        const seen = new Set<string>();
        const pushUnique = (item: WikimediaDocPhotoItem) => {
          const rawUrl = item.thumbUrl || item.fullUrl || '';
          if (!rawUrl || !isUsableCountryPhotoUrl(rawUrl, item.title)) return;
          const key = rawUrl.replace(/\/\d{2,4}px-/, '/').split('?')[0];
          if (seen.has(key)) return;
          seen.add(key);
          merged.push(item);
        };

        if (leadPhotoUrl && !curatedGallery) {
          pushUnique({
            id: `lead-summary-${country.cca2}`,
            title: `${country.nameFr} — Vue emblématique`,
            fullUrl: leadPhotoUrl,
            thumbUrl: leadPhotoUrl,
            caption: leadPhotoCaption || `Vue emblématique de ${country.nameFr}`,
            author: 'Wikipédia / Wikimedia Commons',
            license: 'Licence libre Wikimedia',
          });
        }
        if (wikiLead?.url) {
          pushUnique({
            id: `lead-wiki-${country.cca2}`,
            title: `${country.nameFr} (${country.capitalFr})`,
            fullUrl: wikiLead.url,
            thumbUrl: wikiLead.url,
            caption: wikiLead.caption || `Photographie emblématique de ${country.nameFr}`,
            author: 'Wikipédia / Wikimedia Commons',
            license: 'Licence libre Wikimedia',
          });
        }
        for (const p of [...srvPhotos, ...wmA, ...wmB]) {
          pushUnique(p);
          if (merged.length >= 9) break;
        }

        setPhotos(merged);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [country.cca2, country.nameFr, country.nameEn, country.capitalFr, country.capitalEn, leadPhotoUrl, leadPhotoCaption]);

  const visiblePhotos = photos.filter((p) => !failedIds[p.id]);
  const activeLightbox = lightboxIdx !== null ? visiblePhotos[lightboxIdx] : null;

  return (
    <section
      aria-label={`Galerie photographique de ${country.nameFr}`}
      className="rounded-2xl bg-[#FAF5EA] dark:bg-[#102A20] border border-[#DFC996] dark:border-[#D4B059]/30 p-4 sm:p-5 space-y-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Camera className="w-4 h-4 text-[#9A7426] dark:text-[#EED285] shrink-0" />
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
            Galerie photographique HD de {country.nameFr}
          </h3>
        </div>
        <span className="text-[11px] font-semibold text-[#66756F] dark:text-[#A9C0B5] tabular-nums">
          {loading
            ? 'Chargement en direct…'
            : `${visiblePhotos.length} photographie${visiblePhotos.length > 1 ? 's' : ''} Wikimedia Commons`}
        </span>
      </div>

      {loading && visiblePhotos.length === 0 ? (
        <div className="flex items-center gap-2 py-6 justify-center text-xs text-[#53635C] dark:text-[#A9C0B5]">
          <Loader2 className="w-4 h-4 animate-spin text-[#D4B059]" />
          <span>Récupération des photographies HD en direct sur Wikipédia & Wikimedia Commons…</span>
        </div>
      ) : visiblePhotos.length === 0 ? (
        <p className="text-xs text-[#53635C] dark:text-[#A9C0B5] py-3">
          Aucune photographie supplémentaire disponible hors-ligne pour {country.nameFr}.
        </p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {visiblePhotos.map((photo, index) => (
            <button
              key={photo.id}
              type="button"
              onClick={() => setLightboxIdx(index)}
              className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-[#0B1F17] border border-[#E6DFD1] dark:border-[#1F4435] hover:border-[#D4B059] text-start transition-all"
            >
              <img
                src={photo.thumbUrl || photo.fullUrl}
                alt={photo.caption || `${country.nameFr} — photo ${index + 1}`}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setFailedIds((prev) => ({ ...prev, [photo.id]: true }))}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#061A13]/88 via-transparent to-transparent"
              />
              <span className="absolute top-2 end-2 w-7 h-7 rounded-lg bg-[#0B1F17]/75 border border-[#D4B059]/40 text-[#EED285] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-3.5 h-3.5" />
              </span>
              <div className="absolute bottom-2 inset-x-2.5">
                <p className="text-[11px] font-medium text-[#FAF5EA] line-clamp-2 leading-snug">
                  {photo.title || photo.caption}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Documentary Lightbox with Audio Description */}
      {activeLightbox && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Photographie agrandie de ${country.nameFr}`}
          className="fixed inset-0 z-50 bg-[#05120D]/92 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative w-full max-w-3xl rounded-2xl overflow-hidden bg-[#102A20] border border-[#D4B059]/45 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] bg-[#0B1F17] flex items-center justify-center">
              <img
                src={activeLightbox.fullUrl || activeLightbox.thumbUrl}
                alt={activeLightbox.caption || activeLightbox.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Fermer la galerie"
                className="absolute top-3 end-3 w-10 h-10 rounded-xl bg-[#0B1F17]/85 border border-[#D4B059]/50 text-[#FAF5EA] hover:text-[#EED285] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>

              {visiblePhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((prev) =>
                        prev === null
                          ? 0
                          : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
                      )
                    }
                    aria-label="Photographie précédente"
                    className="absolute start-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-[#0B1F17]/85 border border-[#D4B059]/50 text-[#EED285] flex items-center justify-center"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIdx((prev) =>
                        prev === null ? 0 : (prev + 1) % visiblePhotos.length
                      )
                    }
                    aria-label="Photographie suivante"
                    className="absolute end-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-xl bg-[#0B1F17]/85 border border-[#D4B059]/50 text-[#EED285] flex items-center justify-center"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="p-4 sm:p-5 space-y-2.5 text-[#FAF5EA]">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1 max-w-xl">
                  <div className="text-sm font-bold text-[#EED285]">
                    {activeLightbox.title} ({lightboxIdx + 1} / {visiblePhotos.length})
                  </div>
                  <p className="text-xs text-[#E2ECE7] leading-relaxed">
                    {activeLightbox.caption}
                  </p>
                  <p className="text-[11px] text-[#A9C0B5]">
                    Crédit : {activeLightbox.author} · {activeLightbox.license}
                  </p>
                </div>
                <SpeakButton
                  text={`${country.nameFr}. ${activeLightbox.title}. ${activeLightbox.caption}`}
                  uiLanguage={uiLanguage}
                  variantId={variantId}
                  textLanguage="fr"
                  billingToken={billingToken}
                  compact
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
