// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import type { PulaarVariantId } from '../types/pulaar';

export interface LiveEncyclopediaPhoto {
  id: string;
  title: string;
  url: string;
  thumbUrl: string;
  caption: string;
  author: string;
  license: string;
}

export interface LiveEncyclopediaSection {
  heading: string;
  paragraphs: string[];
}

export interface LiveEncyclopediaArticle {
  query: string;
  resolvedTitle: string;
  resolvedTitleEn: string | null;
  sourceLang: 'fr' | 'en';
  description: string;
  summary: string;
  paragraphs: string[];
  sections: LiveEncyclopediaSection[];
  wikipediaUrl: string;
  leadPhotoUrl: string | null;
  leadPhotoCaption: string | null;
  photos: LiveEncyclopediaPhoto[];
  relatedTopics: Array<{ title: string; snippet: string }>;
  fetchedAt: string;
}

export interface LiveEncyclopediaFacets {
  histoire: string;
  culture: string;
  languesVariantes: string;
  savoirFaire: string;
}

export interface LivePulaarExplanation {
  titleLocalized?: string;
  introLocalized?: string;
  facets?: LiveEncyclopediaFacets;
  titlePulaar: string;
  paragraphsPulaar: string[];
  keyTerms: Array<{ pulaar: string; french: string }>;
  spokenPulaar: string;
  spokenLocalized?: string;
  culturalContext?: string;
  examples?: Array<{ pulaar: string; french: string; note?: string }>;
  accentNotes?: string;
}

const articleMemCache = new Map<string, LiveEncyclopediaArticle>();
const pulaarMemCache = new Map<string, LivePulaarExplanation>();

const ALLOWED_WIKIMEDIA_HOST_RE = /^https:\/\/(?:upload|thumb)\.wikimedia\.org\//i;
const REJECT_IMAGE_RE =
  /flag|drapeau|coat_of_arms|blason|locator|location_map|blank_map|map_of|highlands_map|_map\.|carte_|icon|logo|symbol|diagram|chart|signature|\.svg($|\?)/i;

function stripHtmlClient(raw: string, maxLen = 200): string {
  const clean = (raw || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
  return clean.length <= maxLen ? clean : `${clean.slice(0, maxLen - 1).trim()}…`;
}

/**
 * Direct client-side fallback hitting the exact public Wikipedia REST APIs (FR & EN)
 * and Wikimedia Commons bitmap search API (`origin=*`).
 */
async function fetchDirectWikipediaAndCommons(query: string): Promise<LiveEncyclopediaArticle | null> {
  const clean = query.trim();
  if (clean.length < 2) return null;

  const trySummary = async (lang: 'fr' | 'en', title: string) => {
    try {
      const slug = title.trim().replace(/\s+/g, '_');
      const resp = await fetch(
        `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`
      );
      if (!resp.ok) return null;
      const data = (await resp.json()) as {
        title?: string;
        type?: string;
        description?: string;
        extract?: string;
        originalimage?: { source?: string };
        thumbnail?: { source?: string };
        content_urls?: { desktop?: { page?: string } };
      };
      if (!data.title || data.type === 'disambiguation' || !data.extract) return null;
      return data;
    } catch {
      return null;
    }
  };

  let sourceLang: 'fr' | 'en' = 'fr';
  let summary = await trySummary('fr', clean);
  if (!summary) {
    summary = await trySummary('en', clean);
    if (summary) sourceLang = 'en';
  }

  const resolvedTitle = summary?.title || clean;

  // Fetch live Wikimedia Commons real bitmap photos for the exact subject
  const photos: LiveEncyclopediaPhoto[] = [];
  const seen = new Set<string>();
  const addPhoto = (p: LiveEncyclopediaPhoto) => {
    const cleanUrl = p.thumbUrl.split('?')[0];
    const filename = cleanUrl.split('/').pop() || '';
    if (seen.has(cleanUrl) || REJECT_IMAGE_RE.test(`${filename} ${p.title}`)) return;
    seen.add(cleanUrl);
    photos.push(p);
  };

  const leadCandidate = summary?.originalimage?.source || summary?.thumbnail?.source || null;
  if (leadCandidate && !REJECT_IMAGE_RE.test(leadCandidate.split('?')[0].split('/').pop() || '')) {
    addPhoto({
      id: `direct-lead-${resolvedTitle}`,
      title: resolvedTitle,
      url: summary?.originalimage?.source || leadCandidate,
      thumbUrl: summary?.thumbnail?.source || leadCandidate,
      caption: summary?.description ? `${resolvedTitle} — ${summary.description}` : resolvedTitle,
      author: 'Wikipédia / Wikimedia Commons',
      license: 'Licence libre Wikimedia',
    });
  }

  try {
    const params = new URLSearchParams({
      action: 'query',
      generator: 'search',
      gsrnamespace: '6',
      gsrsearch: `filetype:bitmap ${resolvedTitle}`,
      gsrlimit: '18',
      prop: 'imageinfo',
      iiprop: 'url|extmetadata|mime|size',
      iiurlwidth: '960',
      format: 'json',
      origin: '*',
    });
    const resp = await fetch(`https://commons.wikimedia.org/w/api.php?${params.toString()}`);
    if (resp.ok) {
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
      for (const p of pages) {
        if (photos.length >= 9) break;
        const info = p.imageinfo?.[0];
        if (!info) continue;
        if (!/^image\/(jpeg|jpg|png|webp)$/i.test(info.mime || '')) continue;
        if ((info.width || 0) < 300 || (info.height || 0) < 180) continue;
        const thumbUrl = info.thumburl || info.url || '';
        const fullUrl = info.url || thumbUrl;
        if (!ALLOWED_WIKIMEDIA_HOST_RE.test(thumbUrl)) continue;
        const cleanName = (p.title || '')
          .replace(/^File:/i, '')
          .replace(/\.[a-z0-9]{2,5}$/i, '')
          .replace(/[_]+/g, ' ')
          .trim();
        addPhoto({
          id: `direct-wm-${p.pageid || photos.length}`,
          title: cleanName || resolvedTitle,
          url: fullUrl,
          thumbUrl,
          caption: stripHtmlClient(info.extmetadata?.ImageDescription?.value || cleanName, 180),
          author: stripHtmlClient(info.extmetadata?.Artist?.value || 'Wikimedia Commons', 70),
          license: stripHtmlClient(info.extmetadata?.LicenseShortName?.value || 'Wikimedia Commons', 40),
        });
      }
    }
  } catch {
    // Ignore client network failure
  }

  if (!summary && photos.length === 0) return null;

  return {
    query: clean,
    resolvedTitle,
    resolvedTitleEn: sourceLang === 'en' ? resolvedTitle : null,
    sourceLang,
    description: summary?.description || 'Encyclopédie Vivante en direct',
    summary: summary?.extract || '',
    paragraphs: summary?.extract ? [summary.extract] : [],
    sections: [],
    wikipediaUrl:
      summary?.content_urls?.desktop?.page ||
      `https://${sourceLang}.wikipedia.org/wiki/${encodeURIComponent(
        resolvedTitle.replace(/\s+/g, '_')
      )}`,
    leadPhotoUrl: photos[0]?.thumbUrl || null,
    leadPhotoCaption: photos[0]?.caption || resolvedTitle,
    photos,
    relatedTopics: [],
    fetchedAt: new Date().toISOString(),
  };
}

export async function fetchLiveEncyclopediaArticle(
  query: string
): Promise<LiveEncyclopediaArticle | null> {
  const clean = query.trim();
  if (clean.length < 2) return null;
  const cacheKey = clean.toLowerCase();
  const cached = articleMemCache.get(cacheKey);
  if (cached) return cached;

  try {
    const resp = await fetch(`/api/encyclopedia/live?q=${encodeURIComponent(clean)}`);
    if (resp.ok) {
      const data = (await resp.json()) as { article?: LiveEncyclopediaArticle };
      if (data.article && (data.article.summary || data.article.photos.length > 0)) {
        articleMemCache.set(cacheKey, data.article);
        return data.article;
      }
    }
  } catch {
    // Fall back to direct public Wikipedia + Wikimedia Commons APIs
  }

  const direct = await fetchDirectWikipediaAndCommons(clean);
  if (direct) {
    articleMemCache.set(cacheKey, direct);
  }
  return direct;
}

export async function fetchLivePulaarExplanation(params: {
  title: string;
  summary?: string;
  variantId?: PulaarVariantId;
  uiLanguage?: string;
}): Promise<LivePulaarExplanation | null> {
  const key = `${params.title.toLowerCase()}|${params.uiLanguage || 'fr'}|${params.variantId || 'fuuta_tooro'}`;
  const cached = pulaarMemCache.get(key);
  if (cached) return cached;

  try {
    const resp = await fetch('/api/encyclopedia/pulaar', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: params.title,
        summary: params.summary || '',
        variantId: params.variantId || 'fuuta_tooro',
        uiLanguage: params.uiLanguage || 'fr',
      }),
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as LivePulaarExplanation;
    if (
      data &&
      ((Array.isArray(data.paragraphsPulaar) && data.paragraphsPulaar.length > 0) ||
        Boolean(data.introLocalized))
    ) {
      pulaarMemCache.set(key, data);
      return data;
    }
    return null;
  } catch {
    return null;
  }
}
