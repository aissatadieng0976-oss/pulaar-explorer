// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  Download,
  Hammer,
  Languages,
  Loader2,
  Maximize2,
  Quote,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { SpeechReaderBar } from './SpeechReaderBar';
import { SpeakButton } from './VoiceControls';
import { useAccessControl } from '../context/AccessControlContext';
import type { PulaarVariantId, UILanguage } from '../types/pulaar';

export interface GalleryPhotoItem {
  id: string;
  title: string;
  url: string;
  thumbUrl: string;
  caption: string;
  author: string;
  license: string;
  category: 'Architecture' | 'Paysage' | 'Artisanat' | 'Gastronomie' | 'Culture';
}

export interface LocalProverbItem {
  original: string;
  french: string;
  meaning: string;
  pulaarEcho?: string;
}

export interface DeepEncyclopediaData {
  subjectId: string;
  title: string;
  regionLabel: string;
  historyParagraphs: string[];
  languagesIntro: string;
  dialectsList: Array<{ name: string; detail: string }>;
  craftsItems: Array<{ title: string; detail: string }>;
  gastronomyItems: Array<{ title: string; detail: string }>;
  proverbs: LocalProverbItem[];
  wikimediaQuery: string;
  wikimediaFallbackQuery?: string;
  initialPhotos?: GalleryPhotoItem[];
}

interface DeepEncyclopediaTabsProps {
  data: DeepEncyclopediaData;
  uiLanguage: UILanguage;
  variantId?: PulaarVariantId;
  billingToken?: string | null;
  onOpenSubscriptions?: () => void;
  defaultTab?: 'histoire' | 'langues' | 'savoir_faire' | 'proverbes' | 'galerie';
}

const WIKIMEDIA_COMMONS_URL = 'https://commons.wikimedia.org/w/api.php';
const ALLOWED_WIKIMEDIA_RE = /^https:\/\/(?:upload|thumb)\.wikimedia\.org\//i;
const OFFLINE_GALLERY_STORAGE_KEY = 'pulaar_offline_encyclopedia_cache_v1';

function stripHtmlPlain(raw: string, maxLen = 220): string {
  if (!raw) return '';
  const cleaned = raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.length <= maxLen ? cleaned : `${cleaned.slice(0, maxLen - 1).trim()}…`;
}

function inferCategoryClient(
  title: string,
  caption: string,
  index: number
): GalleryPhotoItem['category'] {
  const s = `${title} ${caption}`.toLowerCase();
  if (/(mosqu|palais|palace|temple|fort|monument|architecture|city|ville|village|street|medina|ruin|museum|bridge)/.test(s)) {
    return 'Architecture';
  }
  if (/(food|cuisine|plat|repas|market|march|spice|tea|bread|rice|fish|dish|cooking)/.test(s)) {
    return 'Gastronomie';
  }
  if (/(craft|artisan|textile|tissu|pottery|weav|wood|sculpt|mask|jewel|leather|basket|indigo|ceramic|forge)/.test(s)) {
    return 'Artisanat';
  }
  if (/(mountain|river|fleuve|lake|desert|dune|savann|forest|beach|coast|valley|waterfall|landscape|island|baobab)/.test(s)) {
    return 'Paysage';
  }
  const order: GalleryPhotoItem['category'][] = [
    'Architecture',
    'Paysage',
    'Artisanat',
    'Gastronomie',
    'Culture',
  ];
  return order[index % order.length];
}

async function fetchDirectWikimediaCommons(query: string, limit = 8): Promise<GalleryPhotoItem[]> {
  try {
    const params = new URLSearchParams({
      action: 'query',
      generator: 'search',
      gsrnamespace: '6',
      gsrsearch: `${query} filetype:bitmap`,
      gsrlimit: String(Math.min(20, limit * 3)),
      prop: 'imageinfo',
      iiprop: 'url|extmetadata|mime|size',
      iiurlwidth: '960',
      format: 'json',
      origin: '*',
    });
    const resp = await fetch(`${WIKIMEDIA_COMMONS_URL}?${params.toString()}`);
    if (!resp.ok) return [];
    const json = (await resp.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            pageid?: number;
            title?: string;
            index?: number;
            imageinfo?: Array<{
              url?: string;
              thumburl?: string;
              mime?: string;
              width?: number;
              height?: number;
              extmetadata?: {
                ImageDescription?: { value?: string };
                ObjectName?: { value?: string };
                Artist?: { value?: string };
                LicenseShortName?: { value?: string };
              };
            }>;
          }
        >;
      };
    };
    const pages = Object.values(json.query?.pages || {}).sort(
      (a, b) => (a.index ?? 999) - (b.index ?? 999)
    );
    const items: GalleryPhotoItem[] = [];
    const seen = new Set<string>();
    for (const p of pages) {
      const info = p.imageinfo?.[0];
      if (!info) continue;
      const thumb = info.thumburl || info.url || '';
      const full = info.url && ALLOWED_WIKIMEDIA_RE.test(info.url) ? info.url : thumb;
      const mime = (info.mime || '').toLowerCase();
      const rawTitle = p.title || '';
      const lower = rawTitle.toLowerCase();
      if (!ALLOWED_WIKIMEDIA_RE.test(thumb)) continue;
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(mime)) continue;
      if ((info.width || 0) < 320 || (info.height || 0) < 220) continue;
      if (/(flag of|coat of arms|locator|location map|blank map|logo|icon|diagram|emblem|map of|carte )/.test(lower)) {
        continue;
      }
      if (seen.has(thumb)) continue;
      seen.add(thumb);
      const cleanTitle = rawTitle
        .replace(/^File:/i, '')
        .replace(/\.[a-z0-9]{2,5}$/i, '')
        .replace(/[_]+/g, ' ')
        .trim();
      const caption =
        stripHtmlPlain(
          info.extmetadata?.ImageDescription?.value ||
            info.extmetadata?.ObjectName?.value ||
            cleanTitle,
          220
        ) || cleanTitle;
      items.push({
        id: `wm-${p.pageid || items.length}`,
        title: cleanTitle.slice(0, 100) || query,
        url: full,
        thumbUrl: thumb,
        caption,
        author: stripHtmlPlain(info.extmetadata?.Artist?.value || 'Wikimedia Commons', 70),
        license: stripHtmlPlain(info.extmetadata?.LicenseShortName?.value || 'Wikimedia Commons', 35),
        category: inferCategoryClient(cleanTitle, caption, items.length),
      });
      if (items.length >= limit) break;
    }
    return items;
  } catch {
    return [];
  }
}

interface WikimediaPhotoCarouselProps {
  subjectId: string;
  subjectTitle: string;
  query: string;
  fallbackQuery?: string;
  initialPhotos?: GalleryPhotoItem[];
  uiLanguage: UILanguage;
  billingToken?: string | null;
  onOpenSubscriptions?: () => void;
}

export const WikimediaPhotoCarousel: React.FC<WikimediaPhotoCarouselProps> = ({
  subjectId,
  subjectTitle,
  query,
  fallbackQuery,
  initialPhotos = [],
  uiLanguage,
  billingToken,
  onOpenSubscriptions,
}) => {
  const { isPremium, canUseOfflineMode, onOpenSubscriptions: openSubscriptionsCtx } =
    useAccessControl();
  const [fetchedPhotos, setFetchedPhotos] = useState<GalleryPhotoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIdx, setActiveIdx] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState<string>('Toutes');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [savedOffline, setSavedOffline] = useState(false);

  const isPremiumAccess = isPremium && canUseOfflineMode;
  const openSubs = onOpenSubscriptions || openSubscriptionsCtx;

  useEffect(() => {
    let active = true;
    setLoading(true);
    setActiveIdx(0);
    setCategoryFilter('Toutes');

    const loadGallery = async () => {
      try {
        const params = new URLSearchParams({ q: query, limit: '8' });
        if (fallbackQuery) params.set('fallback', fallbackQuery);
        const resp = await fetch(`/api/wikimedia/gallery?${params.toString()}`);
        let photos: GalleryPhotoItem[] = [];
        if (resp.ok) {
          const data = (await resp.json()) as { photos?: GalleryPhotoItem[] };
          if (Array.isArray(data.photos)) {
            photos = data.photos.filter(
              (p) => typeof p.thumbUrl === 'string' && ALLOWED_WIKIMEDIA_RE.test(p.thumbUrl)
            );
          }
        }
        if (photos.length < 3) {
          const direct = await fetchDirectWikimediaCommons(query, 8);
          const existing = new Set(photos.map((p) => p.thumbUrl));
          for (const item of direct) {
            if (!existing.has(item.thumbUrl)) {
              photos.push(item);
              existing.add(item.thumbUrl);
            }
          }
        }
        if (photos.length < 3 && fallbackQuery && fallbackQuery !== query) {
          const directFb = await fetchDirectWikimediaCommons(fallbackQuery, 6);
          const existing = new Set(photos.map((p) => p.thumbUrl));
          for (const item of directFb) {
            if (!existing.has(item.thumbUrl)) {
              photos.push(item);
              existing.add(item.thumbUrl);
            }
          }
        }
        if (active) {
          setFetchedPhotos(photos);
        }
      } catch {
        const direct = await fetchDirectWikimediaCommons(query, 8);
        if (active) setFetchedPhotos(direct);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadGallery();
    return () => {
      active = false;
    };
  }, [query, fallbackQuery]);

  const allPhotos = useMemo(() => {
    const merged: GalleryPhotoItem[] = [...initialPhotos];
    const seen = new Set(merged.map((p) => p.thumbUrl));
    for (const p of fetchedPhotos) {
      if (!seen.has(p.thumbUrl)) {
        merged.push(p);
        seen.add(p.thumbUrl);
      }
    }
    return merged;
  }, [initialPhotos, fetchedPhotos]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    allPhotos.forEach((p) => set.add(p.category));
    return ['Toutes', ...Array.from(set)];
  }, [allPhotos]);

  const filteredPhotos = useMemo(() => {
    if (categoryFilter === 'Toutes') return allPhotos;
    return allPhotos.filter((p) => p.category === categoryFilter);
  }, [allPhotos, categoryFilter]);

  const maxVisiblePhotos = isPremiumAccess ? filteredPhotos.length : Math.min(3, filteredPhotos.length);
  const visiblePhotos = filteredPhotos.slice(0, Math.max(1, maxVisiblePhotos));
  const lockedExtraCount = Math.max(0, filteredPhotos.length - visiblePhotos.length);

  const safeIdx = Math.min(activeIdx, Math.max(0, visiblePhotos.length - 1));
  const currentPhoto = visiblePhotos[safeIdx] || null;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(OFFLINE_GALLERY_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        setSavedOffline(Boolean(parsed[subjectId]));
      }
    } catch {
      setSavedOffline(false);
    }
  }, [subjectId]);

  const handleSaveOffline = () => {
    if (!isPremiumAccess) return;
    try {
      const raw = localStorage.getItem(OFFLINE_GALLERY_STORAGE_KEY);
      const existing = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
      existing[subjectId] = {
        title: subjectTitle,
        savedAt: new Date().toISOString(),
        photosCount: allPhotos.length,
        photos: allPhotos.slice(0, 8),
      };
      localStorage.setItem(OFFLINE_GALLERY_STORAGE_KEY, JSON.stringify(existing));
      setSavedOffline(true);
    } catch {
      // ignore storage quota
    }
  };

  const photoAudioDescription = currentPhoto
    ? `Photographie ${safeIdx + 1} sur ${visiblePhotos.length}, catégorie ${currentPhoto.category}, pour ${subjectTitle}. ${currentPhoto.title}. ${currentPhoto.caption}. Crédit : ${currentPhoto.author}.`
    : `Galerie documentaire pour ${subjectTitle}.`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-[#0D3B2E] dark:text-[#EED285]">
          <Camera className="w-4 h-4 shrink-0" />
          <span>
            Galerie HD multi-photos ({allPhotos.length > 0 ? `${visiblePhotos.length}/${allPhotos.length} affichées` : 'Chargement…'})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isPremiumAccess ? (
            <button
              type="button"
              onClick={handleSaveOffline}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-[11px] font-semibold min-h-[34px]"
            >
              {savedOffline ? <Check className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
              <span>{savedOffline ? 'Enregistré hors-ligne' : 'Sauvegarder hors-ligne (Premium)'}</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
              <Crown className="w-3.5 h-3.5" />
              <span>Aperçu ({visiblePhotos.length} photos) · Premium débloque toute la galerie HD</span>
            </span>
          )}
        </div>
      </div>

      {/* Category Filter Row */}
      {categories.length > 2 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategoryFilter(cat);
                setActiveIdx(0);
              }}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                categoryFilter === cat
                  ? 'bg-[#0D3B2E] text-[#FAF5EA] border-[#0D3B2E] dark:bg-[#D4B059] dark:text-[#06261C] dark:border-[#D4B059]'
                  : 'bg-[#FAF5EA] dark:bg-[#11261E] text-[#3D4C46] dark:text-[#B4C8BF] border-[#E2D3B5] dark:border-[#244237]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {loading && allPhotos.length === 0 ? (
        <div className="rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/35 p-8 flex items-center justify-center gap-3 min-h-[260px]">
          <Loader2 className="w-5 h-5 animate-spin text-[#EED285]" />
          <span className="text-xs sm:text-sm">
            Chargement de la galerie photographique HD Wikimedia Commons pour {subjectTitle}…
          </span>
        </div>
      ) : currentPhoto ? (
        <div className="rounded-2xl overflow-hidden bg-[#06261C] border border-[#D4B059]/45 shadow-sm">
          {/* Main HD Stage */}
          <div className="relative aspect-[16/10] sm:aspect-[16/9] bg-[#041A13] overflow-hidden">
            <img
              src={currentPhoto.thumbUrl}
              alt={`${subjectTitle} — ${currentPhoto.title} : ${currentPhoto.caption}`}
              loading="lazy"
              className="w-full h-full object-cover object-center transition-all duration-300"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#041912]/90 via-transparent to-[#041912]/35 pointer-events-none"
            />

            {/* Top Badges */}
            <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#06261C]/85 border border-[#D4B059]/50 text-[11px] font-semibold text-[#EED285] backdrop-blur-xs">
                {currentPhoto.category} · Photo {safeIdx + 1}/{visiblePhotos.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Agrandir la photo en plein écran"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#06261C]/85 hover:bg-[#0D3B2E] border border-[#D4B059]/50 text-[11px] font-semibold text-[#FAF5EA] backdrop-blur-xs"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#EED285]" />
                <span>Zoom HD</span>
              </button>
            </div>

            {/* Prev / Next Controls */}
            {visiblePhotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIdx((prev) => (prev - 1 + visiblePhotos.length) % visiblePhotos.length)
                  }
                  aria-label="Photo précédente"
                  className="absolute start-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#06261C]/80 hover:bg-[#0D3B2E] border border-[#D4B059]/55 text-[#FAF5EA] flex items-center justify-center backdrop-blur-xs transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIdx((prev) => (prev + 1) % visiblePhotos.length)}
                  aria-label="Photo suivante"
                  className="absolute end-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#06261C]/80 hover:bg-[#0D3B2E] border border-[#D4B059]/55 text-[#FAF5EA] flex items-center justify-center backdrop-blur-xs transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {/* Caption Overlay */}
            <div className="absolute bottom-3 inset-x-4 text-[#FAF5EA] space-y-1">
              <div className="font-display text-base sm:text-lg font-bold leading-snug">
                {currentPhoto.title}
              </div>
              <p className="text-xs text-[#FAF5EA]/88 line-clamp-2 leading-relaxed">
                {currentPhoto.caption}
              </p>
            </div>
          </div>

          {/* Detailed Audio Description + Credit Footer */}
          <div className="p-4 bg-[#07261C] text-[#FAF5EA] space-y-3 border-t border-[#D4B059]/25">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5 text-xs">
                <div className="font-semibold text-[#EED285] flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Description vocale détaillée de cette image</span>
                </div>
                <p className="text-[11px] text-[#FAF5EA]/75">
                  Crédit : {currentPhoto.author} · Licence : {currentPhoto.license}
                </p>
              </div>
              <SpeechReaderBar
                id={`wm-photo-${subjectId}-${currentPhoto.id}`}
                text={photoAudioDescription}
                language="fr"
                uiLanguage={uiLanguage}
                label="Décrire cette photo"
                compact
              />
            </div>

            {/* Thumbnail Strip */}
            {visiblePhotos.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {visiblePhotos.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    aria-label={`Afficher photo ${idx + 1} : ${photo.title}`}
                    className={`relative w-20 h-14 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                      idx === safeIdx
                        ? 'border-[#EED285] scale-[1.03] shadow-sm'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={photo.thumbUrl}
                      alt={photo.title}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E2D3B5] dark:border-[#244237] p-5 text-xs text-[#44544D] dark:text-[#B4C8BF]">
          Aucune photo supplémentaire disponible pour ce filtre pour le moment. Essayez la catégorie « Toutes ».
        </div>
      )}

      {/* Premium Gallery Unlock Notice (when viewing Free/Standard and more HD photos exist) */}
      {!isPremiumAccess && lockedExtraCount > 0 && (
        <div className="rounded-2xl bg-gradient-to-r from-[#06261C] to-[#0D3B2E] text-[#FAF5EA] border border-[#D4B059]/55 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="text-xs font-bold text-[#EED285] flex items-center gap-1.5">
              <Crown className="w-4 h-4 shrink-0" />
              <span>
                +{lockedExtraCount} photos HD supplémentaires disponibles avec l’Accès Intégral Illimité
              </span>
            </div>
            <p className="text-[11px] text-[#FAF5EA]/82 leading-relaxed">
              Débloquez l’intégralité des galeries Wikimedia Commons HD sur les 195 pays, sites du Patrimoine et métiers ancestraux, ainsi que l’enregistrement hors-ligne.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openSubs}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-xs font-bold min-h-[38px]"
            >
              Débloquer avec Premium
            </button>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && currentPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Vue agrandie : ${currentPhoto.title}`}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="max-w-4xl w-full bg-[#06261C] border border-[#D4B059]/60 rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#D4B059]/30 text-[#FAF5EA]">
              <div className="text-xs sm:text-sm font-semibold truncate">
                {currentPhoto.category} · {currentPhoto.title}
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Fermer l'agrandissement"
                className="p-1.5 rounded-lg bg-[#0D3B2E] text-[#EED285] hover:brightness-110"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[70vh] overflow-hidden">
              <img
                src={currentPhoto.url}
                alt={currentPhoto.caption}
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>
            <div className="p-4 text-[#FAF5EA] space-y-2">
              <p className="text-xs sm:text-sm text-[#FAF5EA]/90 leading-relaxed">{currentPhoto.caption}</p>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#EED285]/85">
                <span>
                  {currentPhoto.author} · {currentPhoto.license}
                </span>
                <SpeechReaderBar
                  id={`wm-lightbox-${subjectId}-${currentPhoto.id}`}
                  text={photoAudioDescription}
                  language="fr"
                  uiLanguage={uiLanguage}
                  label="Écouter la description"
                  compact
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const DeepEncyclopediaTabs: React.FC<DeepEncyclopediaTabsProps> = ({
  data,
  uiLanguage,
  variantId = 'fuuta_tooro',
  billingToken = null,
  onOpenSubscriptions,
  defaultTab = 'galerie',
}) => {
  const [activeTab, setActiveTab] = useState<
    'histoire' | 'langues' | 'savoir_faire' | 'proverbes' | 'galerie'
  >(defaultTab);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [data.subjectId, defaultTab]);

  const tabs = [
    { id: 'galerie' as const, label: 'Galerie Photos', icon: Camera },
    { id: 'histoire' as const, label: 'Histoire & Origines', icon: BookOpen },
    { id: 'langues' as const, label: 'Langues & Dialectes parlés', icon: Languages },
    { id: 'savoir_faire' as const, label: 'Savoir-faire & Gastronomie', icon: Hammer },
    { id: 'proverbes' as const, label: 'Proverbes & Expressions locales', icon: Quote },
  ];

  return (
    <section
      aria-label={`Encyclopédie approfondie : ${data.title}`}
      className="rounded-2xl bg-[#FAF5EA] dark:bg-[#0B1B16] border border-[#D4B059]/45 p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#8C5B2B] dark:text-[#E5C675] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Dossier encyclopédique approfondi · {data.regionLabel}</span>
          </div>
          <h3 className="font-display text-lg sm:text-xl font-bold text-[#0D3B2E] dark:text-[#FAF5EA]">
            {data.title} — 5 volets documentés & Galerie HD
          </h3>
        </div>
      </div>

      {/* 5 Structured Deep Tabs */}
      <div
        role="tablist"
        aria-label="Onglets encyclopédiques"
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold min-h-[40px] whitespace-nowrap shrink-0 border transition-all ${
                active
                  ? 'bg-[#0D3B2E] text-[#FAF5EA] border-[#0D3B2E] dark:bg-[#D4B059] dark:text-[#06261C] dark:border-[#D4B059] shadow-xs'
                  : 'bg-white dark:bg-[#0E201A] text-[#3D4C46] dark:text-[#B4C8BF] border-[#E2D3B5] dark:border-[#244237] hover:border-[#C5983D]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: GALERIE PHOTOS HD */}
      {activeTab === 'galerie' && (
        <WikimediaPhotoCarousel
          subjectId={data.subjectId}
          subjectTitle={data.title}
          query={data.wikimediaQuery}
          fallbackQuery={data.wikimediaFallbackQuery}
          initialPhotos={data.initialPhotos}
          uiLanguage={uiLanguage}
          billingToken={billingToken}
          onOpenSubscriptions={onOpenSubscriptions}
        />
      )}

      {/* TAB 2: HISTOIRE & ORIGINES */}
      {activeTab === 'histoire' && (
        <div className="rounded-xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#244237] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-lg font-bold text-[#0D3B2E] dark:text-[#EED285]">
              Histoire & Origines — {data.title}
            </h4>
            <SpeechReaderBar
              id={`deep-history-${data.subjectId}`}
              text={`${data.title}, Histoire et Origines. ${data.historyParagraphs.join(' ')}`}
              language="fr"
              uiLanguage={uiLanguage}
              compact
            />
          </div>
          <div className="space-y-3 text-sm text-[#22322B] dark:text-[#E7E3D8] leading-relaxed">
            {data.historyParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: LANGUES & DIALECTES PARLÉS */}
      {activeTab === 'langues' && (
        <div className="rounded-xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#244237] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-lg font-bold text-[#0D3B2E] dark:text-[#EED285]">
              Langues & Dialectes parlés
            </h4>
            <SpeechReaderBar
              id={`deep-langs-${data.subjectId}`}
              text={`${data.title}, langues et dialectes parlés. ${data.languagesIntro} ${data.dialectsList
                .map((d) => `${d.name} : ${d.detail}`)
                .join(' ')}`}
              language="fr"
              uiLanguage={uiLanguage}
              compact
            />
          </div>
          <p className="text-sm text-[#22322B] dark:text-[#E7E3D8] leading-relaxed">
            {data.languagesIntro}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.dialectsList.map((d, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E2D3B5] dark:border-[#244237] p-3.5 space-y-1"
              >
                <div className="text-xs font-bold text-[#0D3B2E] dark:text-[#EED285]">{d.name}</div>
                <p className="text-xs text-[#44544D] dark:text-[#C5D4CC] leading-relaxed">{d.detail}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: SAVOIR-FAIRE & GASTRONOMIE */}
      {activeTab === 'savoir_faire' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#244237] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-display text-base sm:text-lg font-bold text-[#0D3B2E] dark:text-[#EED285]">
                Artisanat & Savoir-faire ancestraux
              </h4>
              <SpeechReaderBar
                id={`deep-crafts-${data.subjectId}`}
                text={`Savoir-faire de ${data.title}. ${data.craftsItems
                  .map((c) => `${c.title} : ${c.detail}`)
                  .join(' ')}`}
                language="fr"
                uiLanguage={uiLanguage}
                compact
              />
            </div>
            <div className="space-y-3">
              {data.craftsItems.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E2D3B5] dark:border-[#244237] p-3 space-y-1"
                >
                  <div className="text-xs font-bold text-[#0D3B2E] dark:text-[#FAF5EA]">{item.title}</div>
                  <p className="text-xs text-[#44544D] dark:text-[#C5D4CC] leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#244237] p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-display text-base sm:text-lg font-bold text-[#0D3B2E] dark:text-[#EED285]">
                Gastronomie & Art de la table
              </h4>
              <SpeechReaderBar
                id={`deep-food-${data.subjectId}`}
                text={`Gastronomie de ${data.title}. ${data.gastronomyItems
                  .map((g) => `${g.title} : ${g.detail}`)
                  .join(' ')}`}
                language="fr"
                uiLanguage={uiLanguage}
                compact
              />
            </div>
            <div className="space-y-3">
              {data.gastronomyItems.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E2D3B5] dark:border-[#244237] p-3 space-y-1"
                >
                  <div className="text-xs font-bold text-[#0D3B2E] dark:text-[#FAF5EA]">{item.title}</div>
                  <p className="text-xs text-[#44544D] dark:text-[#C5D4CC] leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: PROVERBES & EXPRESSIONS LOCALES */}
      {activeTab === 'proverbes' && (
        <div className="space-y-3">
          {data.proverbs.map((prov, idx) => (
            <div
              key={idx}
              className="rounded-xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#244237] p-4 space-y-2"
            >
              <p className="font-display italic text-base sm:text-lg font-bold text-[#0D3B2E] dark:text-[#EED285]">
                « {prov.original} »
              </p>
              <p className="text-sm font-semibold text-[#16231E] dark:text-[#FAF5EA]">
                « {prov.french} »
              </p>
              <p className="text-xs text-[#44544D] dark:text-[#B4C8BF] leading-relaxed">
                {prov.meaning}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EFE5D1] dark:border-[#1F352C]">
                <SpeechReaderBar
                  id={`deep-prov-${data.subjectId}-${idx}`}
                  text={`${prov.french}. ${prov.meaning}`}
                  language="fr"
                  uiLanguage={uiLanguage}
                  label="Écouter en français"
                  compact
                />
                {prov.pulaarEcho && (
                  <div className="inline-flex items-center gap-2">
                    <span className="text-xs italic text-[#0D3B2E] dark:text-[#EED285]">
                      Écho Pulaar : « {prov.pulaarEcho} »
                    </span>
                    <SpeakButton
                      text={prov.pulaarEcho}
                      uiLanguage={uiLanguage}
                      variantId={variantId}
                      textLanguage="ff"
                      billingToken={billingToken}
                      compact
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

// =========================================================================
// RICH REGIONAL & SUBJECT KNOWLEDGE BUILDERS (NEVER SUPERFICIAL)
// =========================================================================

export function buildCountryDeepProfile(params: {
  cca2: string;
  nameFr: string;
  nameEn: string;
  namePulaar: string | null;
  capitalFr: string;
  continent: string;
  subregionFr: string;
  languages: string[];
  currenciesText: string;
  curatedParagraphs?: string[];
  wikiSummary?: string;
}): DeepEncyclopediaData {
  const {
    cca2,
    nameFr,
    nameEn,
    namePulaar,
    capitalFr,
    continent,
    subregionFr,
    languages,
    currenciesText,
    curatedParagraphs = [],
    wikiSummary,
  } = params;

  const isWestAfrica = subregionFr.includes('Ouest');
  const isNorthAfrica = subregionFr.includes('Nord') && continent === 'Afrique';
  const isCentralAfrica = subregionFr.includes('centrale') && continent === 'Afrique';
  const isEastAfrica = subregionFr.includes('Est') && continent === 'Afrique';
  const isSouthAfrica = subregionFr.includes('australe');
  const isEurope = continent === 'Europe';
  const isAsia = continent === 'Asie';
  const isAmericas = continent === 'Amériques';

  const regionalHistory = isWestAfrica
    ? `Ancré en Afrique de l’Ouest, ${nameFr} s’inscrit dans l’histoire millénaire des grands royaumes sahéliens et côtiers, des routes caravanières, des foyers d’érudition manuscrite et des alliances familiales transfrontalières. Autour de ${capitalFr} et des provinces intérieures, la mémoire orale des griots et la transmission des aînés coexistent avec les dynamiques contemporaines de la jeunesse.`
    : isNorthAfrica
    ? `Situé au carrefour de la Méditerranée et du Sahara, ${nameFr} hérite d’une histoire riche mêlant civilisations amazighes, traditions savantes arabes, architectures d’oasis et échanges transsahariens historiques avec l’Afrique sahélienne.`
    : isCentralAfrica
    ? `Au cœur du bassin équatorial et des hauts plateaux d’Afrique centrale, ${nameFr} unit des traditions forestières anciennes, des royaumes historiques, des cultures pastorales et un patrimoine musical et sculptural d’une grande vitalité.`
    : isEastAfrica
    ? `Façonné par la vallée du Rift, les hauts plateaux et les routes maritimes de l’océan Indien, ${nameFr} porte un héritage millénaire de navigation, de commerce d’épices, d’architectures anciennes et de dialogues entre l’intérieur des terres et le littoral.`
    : isSouthAfrica
    ? `En Afrique australe, ${nameFr} témoigne d’une histoire profonde allant des arts rupestres ancestraux et des cités de pierre jusqu’aux luttes contemporaines pour la dignité, l’égalité et la renaissance culturelle.`
    : isEurope
    ? `Membre de l’espace européen, ${nameFr} a forgé son identité à travers des siècles d’échanges urbains, d’universités, de traditions artisanales, d’arts architecturaux et d’ouverture croissante aux diasporas du monde entier.`
    : isAsia
    ? `Riche de traditions plusieurs fois millénaires, ${nameFr} conjugue philosophies anciennes, architectures monumentales, routes de la soie ou des épices, maîtrise artisanale et innovations technologiques contemporaines.`
    : isAmericas
    ? `Dans les Amériques, ${nameFr} rassemble les racines des peuples autochtones, les apports des diasporas africaines et européennes et une créativité culturelle vibrante autour de ${capitalFr} et de ses régions.`
    : `Dans le vaste espace océanien, ${nameFr} est porté par des traditions maritimes millénaires, un lien sacré à l’océan et à la terre, ainsi que des récits généalogiques transmis de génération en génération.`;

  const historyParagraphs = [
    ...(curatedParagraphs.length > 0 ? curatedParagraphs : []),
    ...(wikiSummary ? [wikiSummary] : []),
    regionalHistory,
    `Aujourd’hui, ${nameFr}${namePulaar ? ` (appelé ${namePulaar} en pulaar)` : ''} s’organise autour de sa capitale ${capitalFr} et de sa devise (${currenciesText || 'monnaie nationale'}), tout en préservant la diversité de ses terroirs et de ses traditions vivantes.`,
  ];

  const dialectsList =
    languages.length > 0
      ? languages.map((lang, i) => ({
          name: lang,
          detail:
            i === 0
              ? `Langue majeure de communication, d’enseignement et de vie culturelle à ${capitalFr} et dans les régions de ${nameFr}.`
              : `Langue vivante parlée par des communautés historiques de ${nameFr}, porteuse de récits, de chants et de nuances locales.`,
        }))
      : [
          {
            name: `Langues nationales de ${nameFr}`,
            detail: `Patrimoine oral et écrit reflétant la diversité géographique de ${subregionFr}.`,
          },
        ];

  if (isWestAfrica || isCentralAfrica) {
    dialectsList.push({
      name: 'Présence linguistique Pulaar / Fulfulde & langues voisines',
      detail:
        'Dans cette région d’Afrique, les échanges historiques entre locuteurs pulaar/fulfulde et peuples voisins ont nourri un multilinguisme naturel dans les marchés, les écoles et les familles.',
    });
  }

  const craftsItems = isWestAfrica
    ? [
        {
          title: 'Tissage traditionnel & teinture naturelle',
          detail: `Bandes tissées à la main, motifs géométriques transmis de maître à apprenti et teintures à l’indigo ou aux écorces locales en ${nameFr}.`,
        },
        {
          title: 'Sculpture sur bois, calebasses gravées & bijouterie',
          detail: 'Objets du quotidien façonnés avec finesse : calebasses pyrogravées, vannerie tressée, travail du cuir et parures d’or ou d’argent.',
        },
        {
          title: 'Architecture de terre & savoir-faire communautaires',
          detail: 'Constructions adaptées au climat sahélien ou côtier, mettant à l’honneur la solidarité des bâtisseurs et l’harmonie avec la nature.',
        },
      ]
    : isNorthAfrica
    ? [
        {
          title: 'Zellige, stuc ciselé & boiserie de cèdre',
          detail: `Arts géométriques d’une précision remarquable ornant patios, mosquées et demeures historiques de ${nameFr}.`,
        },
        {
          title: 'Tapis tissés, poterie & maroquinerie',
          detail: 'Motifs berbères et arabes transmis par les tisserandes, terre cuite émaillée et travail du cuir parfumé.',
        },
      ]
    : isEastAfrica || isSouthAfrica
    ? [
        {
          title: 'Sculpture sur bois, vannerie & perlage',
          detail: `Artisanat expressif de ${nameFr} mêlant paniers finement tressés, perles colorées aux significations sociales et portes ou statuettes sculptées.`,
        },
        {
          title: 'Tissus imprimés & travail du métal',
          detail: 'Étoffes lumineuses (kanga, kitenge, shweshwe selon les terroirs) et forge traditionnelle perpétuée par les ateliers locaux.',
        },
      ]
    : [
        {
          title: `Artisanat régional & architecture de ${nameFr}`,
          detail: `Savoir-faire bâtisseurs, textiles, céramiques et arts décoratifs qui signent l’identité visuelle des villes et villages autour de ${capitalFr}.`,
        },
        {
          title: 'Musiques, chants & arts vivants',
          detail: `Instruments traditionnels, danses communautaires et fêtes saisonnières célébrant la transmission entre générations en ${nameFr}.`,
        },
      ];

  const gastronomyItems = isWestAfrica
    ? [
        {
          title: 'Céréales, riz parfumés & sauces mijotées',
          detail: `Plats conviviaux partagés autour du grand bol familial en ${nameFr} : riz, mil, fonio ou maïs accompagnés de poissons, légumes et sauces d’arachide ou de feuilles.`,
        },
        {
          title: 'Boissons naturelles & accueil chaleureux',
          detail: 'Infusions de bissap (hibiscus), jus de gingembre, fruit de baobab (bouye), lait caillé (kosam) et rituel du thé à la menthe.',
        },
      ]
    : isNorthAfrica
    ? [
        {
          title: 'Couscous, tajines & pains dorés',
          detail: `Cuisine généreuse parfumée au cumin, safran, coriandre, huile d’olive et légumes mijotés lentement dans la terre cuite en ${nameFr}.`,
        },
        {
          title: 'Pâtisseries au miel, dattes & thé à la menthe',
          detail: 'Douceurs aux amandes, dattes d’oasis et cérémonial d’hospitalité autour du thé chaud.',
        },
      ]
    : isAsia
    ? [
        {
          title: 'Équilibre des épices, riz & bouillons aromatiques',
          detail: `Gastronomie raffinée de ${nameFr} jouant sur l’harmonie des saveurs fraîches, des herbes, des céréales et des cuissons délicates.`,
        },
        {
          title: 'Art du thé & marchés culinaires',
          detail: 'Traditions séculaires de dégustation du thé et cuisines de rue vivantes au cœur des quartiers.',
        },
      ]
    : [
        {
          title: `Cuisine familiale & produits du terroir de ${nameFr}`,
          detail: `Recettes saisonnières valorisant les récoltes locales, les épices régionales et la convivialité des grandes tables autour de ${capitalFr}.`,
        },
        {
          title: 'Traditions d’hospitalité',
          detail: `Offrir le pain, le thé, le café ou un repas partagé demeure en ${nameFr} l’expression première du respect envers l’hôte.`,
        },
      ];

  const proverbs: LocalProverbItem[] = [
    {
      original: isWestAfrica
        ? 'Nedɗo ko bandum — La personne existe grâce à ses proches.'
        : `Sagesse populaire de ${nameFr} (${subregionFr})`,
      french: isWestAfrica
        ? 'Un seul doigt ne peut pas ramasser un caillou ; c’est ensemble que l’on bâtit.'
        : 'Celui qui connaît ses racines marche avec assurance vers demain.',
      meaning: `Cette parole rappelle l’importance de l’entraide, du respect des aînés et de la solidarité communautaire en ${nameFr}.`,
      pulaarEcho: 'Juŋngo wooto waawaa ɓamde hayre.',
    },
    {
      original: 'Munyal ko kaŋŋe — La patience est de l’or.',
      french: 'Avec patience et persévérance, le voyageur atteint toujours sa destination.',
      meaning: `Un proverbe universel qui résonne dans les échanges quotidiens en ${nameFr} comme dans la culture du Pulaagu.`,
      pulaarEcho: 'Munyal ko kaŋŋe, teddungal ko nguurndam.',
    },
  ];

  return {
    subjectId: `country-${cca2.toLowerCase()}`,
    title: nameFr,
    regionLabel: `${continent} · ${subregionFr}`,
    historyParagraphs,
    languagesIntro: `${nameFr} rassemble une mosaïque linguistique vivante autour de ${languages.slice(0, 4).join(', ') || 'ses langues nationales'}. Chaque parler local porte une vision du monde, des salutations codifiées et une littérature orale précieuse.`,
    dialectsList,
    craftsItems,
    gastronomyItems,
    proverbs,
    wikimediaQuery: `${nameEn} architecture landscape culture`,
    wikimediaFallbackQuery: `${nameEn} ${capitalFr}`,
  };
}
