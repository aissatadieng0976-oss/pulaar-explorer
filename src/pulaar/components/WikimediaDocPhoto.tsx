// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Captions,
  ChevronLeft,
  ChevronRight,
  Hand,
  Maximize2,
  Volume2,
  X,
} from 'lucide-react';
import { SignLanguageKeywordAvatar } from './InclusiveAccessibilityOverlay';
import { SpeakButton } from './VoiceControls';
import { useTheme } from '../context/ThemeContext';
import type { PulaarVariantId, UILanguage } from '../types/pulaar';

export interface WikimediaDocPhotoItem {
  id: string;
  title: string;
  thumbUrl: string;
  fullUrl: string;
  caption: string;
  author: string;
  license: string;
}

export type DocFallbackKey =
  | 'sahel'
  | 'heritage'
  | 'djenne'
  | 'adamaoua'
  | 'oasis'
  | 'lalibela'
  | 'zimbabwe';

const WIKIMEDIA_COMMONS_API = 'https://commons.wikimedia.org/w/api.php';
const WIKIPEDIA_FR_API = 'https://fr.wikipedia.org/w/api.php';
const WIKIPEDIA_EN_API = 'https://en.wikipedia.org/w/api.php';
const ALLOWED_WIKIMEDIA_HOST_RE = /^https:\/\/(?:upload|thumb)\.wikimedia\.org\//i;

const memoryPhotoCache = new Map<string, WikimediaDocPhotoItem[]>();
const inflightRequests = new Map<string, Promise<WikimediaDocPhotoItem[]>>();

const REJECT_TITLE_PATTERN =
  /(icon|logo|flag_of|coat_of_arms|blason|map|carte|diagram|chart|schema|svg|cartoon|clipart|emoji|smiley|drawing|sketch|watermark|signature|blank|locator|stub|symbol|pictogram|button)/i;

function stripHtmlClean(raw: string, maxLen = 170): string {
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

function readSessionPhotoCache(cacheKey: string): WikimediaDocPhotoItem[] | null {
  try {
    const raw = sessionStorage.getItem(`pulaar_wm_doc_${cacheKey}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WikimediaDocPhotoItem[];
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // Ignore storage read errors
  }
  return null;
}

function writeSessionPhotoCache(cacheKey: string, items: WikimediaDocPhotoItem[]): void {
  if (items.length === 0) return;
  try {
    sessionStorage.setItem(`pulaar_wm_doc_${cacheKey}`, JSON.stringify(items.slice(0, 6)));
  } catch {
    // Ignore storage quota errors
  }
}

async function queryCommonsOnce(query: string, limit: number): Promise<WikimediaDocPhotoItem[]> {
  const cleanQuery = query.trim();
  if (!cleanQuery) return [];
  try {
    const params = new URLSearchParams({
      action: 'query',
      generator: 'search',
      gsrnamespace: '6',
      gsrsearch: `${cleanQuery} filetype:bitmap`,
      gsrlimit: String(Math.min(20, Math.max(8, limit * 4))),
      prop: 'imageinfo',
      iiprop: 'url|extmetadata|mime|size',
      iiurlwidth: '800',
      format: 'json',
      origin: '*',
    });
    const resp = await fetch(`${WIKIMEDIA_COMMONS_API}?${params.toString()}`);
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

    const results: WikimediaDocPhotoItem[] = [];
    const seen = new Set<string>();

    for (const page of pages) {
      if (results.length >= limit) break;
      const info = page.imageinfo?.[0];
      if (!info) continue;
      const mime = (info.mime || '').toLowerCase();
      if (!/^image\/(jpeg|jpg|png|webp)$/.test(mime)) continue;
      if ((info.width || 0) < 320 || (info.height || 0) < 200) continue;

      const rawTitle = (page.title || '').replace(/^File:/i, '');
      if (REJECT_TITLE_PATTERN.test(rawTitle)) continue;

      const thumbUrl = info.thumburl || info.url || '';
      const fullUrl = info.url || thumbUrl;
      if (!ALLOWED_WIKIMEDIA_HOST_RE.test(thumbUrl)) continue;
      if (seen.has(thumbUrl)) continue;
      seen.add(thumbUrl);

      const ext = info.extmetadata || {};
      const cleanName = rawTitle.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').trim();
      const desc = stripHtmlClean(
        ext.ImageDescription?.value || ext.ObjectName?.value || cleanName,
        150
      );

      results.push({
        id: String(page.pageid || results.length),
        title: cleanName,
        thumbUrl,
        fullUrl,
        caption: desc || cleanName,
        author: stripHtmlClean(ext.Artist?.value || 'Wikimedia Commons', 70),
        license: stripHtmlClean(ext.LicenseShortName?.value || 'Wikimedia Commons', 45),
      });
    }

    return results;
  } catch {
    return [];
  }
}

async function queryWikipediaLeadPhotos(
  query: string,
  apiUrl: string,
  limit: number
): Promise<WikimediaDocPhotoItem[]> {
  const cleanQuery = query.trim();
  if (!cleanQuery) return [];
  try {
    const params = new URLSearchParams({
      action: 'query',
      generator: 'search',
      gsrsearch: cleanQuery,
      gsrlimit: String(Math.min(8, limit * 2)),
      prop: 'pageimages|extracts',
      piprop: 'thumbnail',
      pithumbsize: '760',
      exintro: '1',
      explaintext: '1',
      exsentences: '1',
      format: 'json',
      origin: '*',
    });
    const resp = await fetch(`${apiUrl}?${params.toString()}`);
    if (!resp.ok) return [];
    const json = (await resp.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            pageid?: number;
            title?: string;
            index?: number;
            thumbnail?: { source?: string; width?: number; height?: number };
            extract?: string;
          }
        >;
      };
    };

    const pages = Object.values(json.query?.pages || {}).sort(
      (a, b) => (a.index ?? 999) - (b.index ?? 999)
    );

    const results: WikimediaDocPhotoItem[] = [];
    const seen = new Set<string>();
    for (const p of pages) {
      if (results.length >= limit) break;
      const src = p.thumbnail?.source || '';
      if (!ALLOWED_WIKIMEDIA_HOST_RE.test(src)) continue;
      if (REJECT_TITLE_PATTERN.test(src.split('?')[0].split('/').pop() || '')) continue;
      if (seen.has(src)) continue;
      seen.add(src);
      results.push({
        id: `wp-${p.pageid || results.length}`,
        title: p.title || cleanQuery,
        thumbUrl: src,
        fullUrl: src,
        caption: stripHtmlClean(p.extract || p.title || cleanQuery, 150),
        author: 'Wikimedia / Wikipedia',
        license: 'CC / Domaine public',
      });
    }
    return results;
  } catch {
    return [];
  }
}

export async function fetchWikimediaDocumentaryPhotos(
  query: string,
  fallbackQuery?: string,
  limit = 4
): Promise<WikimediaDocPhotoItem[]> {
  const normalizedKey = `${query.toLowerCase().trim()}|${(fallbackQuery || '').toLowerCase().trim()}|${limit}`;
  const memHit = memoryPhotoCache.get(normalizedKey);
  if (memHit) return memHit;

  const sessionHit = readSessionPhotoCache(normalizedKey);
  if (sessionHit) {
    memoryPhotoCache.set(normalizedKey, sessionHit);
    return sessionHit;
  }

  const existing = inflightRequests.get(normalizedKey);
  if (existing) return existing;

  const job = (async () => {
    let items = await queryCommonsOnce(query, limit);
    if (items.length < Math.min(2, limit) && fallbackQuery) {
      const extra = await queryCommonsOnce(fallbackQuery, limit);
      const seen = new Set(items.map((i) => i.thumbUrl));
      for (const photo of extra) {
        if (!seen.has(photo.thumbUrl) && items.length < limit) {
          items.push(photo);
          seen.add(photo.thumbUrl);
        }
      }
    }
    if (items.length === 0) {
      try {
        const params = new URLSearchParams({ q: query, limit: String(limit) });
        if (fallbackQuery) params.set('fallback', fallbackQuery);
        const srvResp = await fetch(`/api/wikimedia/gallery?${params.toString()}`);
        if (srvResp.ok) {
          const srvJson = (await srvResp.json()) as {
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
          if (Array.isArray(srvJson.photos) && srvJson.photos.length > 0) {
            items = srvJson.photos.map((p) => ({
              id: p.id,
              title: p.title,
              thumbUrl: p.thumbUrl || p.url,
              fullUrl: p.url || p.thumbUrl,
              caption: p.caption,
              author: p.author,
              license: p.license,
            }));
          }
        }
      } catch {
        // Continue to Wikipedia fallback
      }
    }
    if (items.length === 0) {
      items = await queryWikipediaLeadPhotos(query, WIKIPEDIA_FR_API, limit);
    }
    if (items.length === 0 && fallbackQuery) {
      items = await queryWikipediaLeadPhotos(fallbackQuery, WIKIPEDIA_EN_API, limit);
    }
    if (items.length > 0) {
      memoryPhotoCache.set(normalizedKey, items);
      writeSessionPhotoCache(normalizedKey, items);
    }
    inflightRequests.delete(normalizedKey);
    return items;
  })();

  inflightRequests.set(normalizedKey, job);
  return job;
}

/**
 * Single resilient documentary photograph fetched live from Wikimedia Commons & Wikipedia.
 * Zero repeated static stock fallbacks: displays a subtle forest-green shimmer while loading.
 */
export const WikimediaDocPhoto: React.FC<{
  query: string;
  fallbackQuery?: string;
  alt: string;
  fallbackArt?: DocFallbackKey;
  fallbackSrc?: string;
  className?: string;
  imgClassName?: string;
  showCaption?: boolean;
}> = ({
  query,
  fallbackQuery,
  alt,
  fallbackSrc,
  className = 'h-40 w-full',
  imgClassName = 'object-cover object-center',
  showCaption = false,
}) => {
  const [photo, setPhoto] = useState<WikimediaDocPhotoItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setImgFailed(false);
    setImgLoaded(false);
    setLoading(true);
    void fetchWikimediaDocumentaryPhotos(query, fallbackQuery, 2)
      .then((list) => {
        if (!active) return;
        setPhoto(list[0] || null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, fallbackQuery]);

  const src = !imgFailed && photo?.thumbUrl ? photo.thumbUrl : fallbackSrc || null;

  return (
    <div className={`relative overflow-hidden bg-[#06261C] ${className}`}>
      {!imgLoaded && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 bg-gradient-to-br from-[#06261C] via-[#0D3B2E] to-[#051B14] flex items-center justify-center ${
            loading ? 'animate-pulse' : ''
          }`}
        >
          {!loading && !src && (
            <Camera className="w-5 h-5 text-[#EED285]/45" />
          )}
        </div>
      )}
      {src && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onLoad={() => setImgLoaded(true)}
          onError={() => {
            setImgFailed(true);
            setImgLoaded(false);
          }}
          className={`w-full h-full transition-all duration-500 ${imgClassName} ${
            imgLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#051E16]/70 via-transparent to-transparent"
      />
      {showCaption && photo?.caption && !imgFailed && imgLoaded && (
        <div className="absolute bottom-1.5 inset-x-2 text-[10px] text-[#FAF5EA]/90 truncate drop-shadow-xs">
          {photo.caption}
        </div>
      )}
    </div>
  );
};

// ==================== LIVING ENCYCLOPEDIA CHAT VISUAL & SENSORY STRIP ====================

const STOP_WORDS = new Set([
  'parle', 'parler', 'moi', 'nous', 'vous', 'elle', 'elles', 'ils', 'montre', 'montrer',
  'explique', 'expliquer', 'dis', 'dire', 'quoi', 'quel', 'quelle', 'quels', 'quelles',
  'comment', 'pourquoi', 'quand', 'avec', 'sans', 'dans', 'pour', 'sur', 'sous', 'entre',
  'chez', 'vers', 'depuis', 'comme', 'tout', 'tous', 'toute', 'toutes', 'plus', 'moins',
  'bien', 'très', 'aussi', 'mais', 'donc', 'alors', 'ainsi', 'encore', 'toujours', 'jamais',
  'bonjour', 'bonsoir', 'salut', 'merci', 'svp', 'sil', 'plait', 'peux', 'peut', 'veut',
  'veux', 'savoir', 'connais', 'connaitre', 'histoire', 'culture', 'traditionnel', 'traditionnelle',
  'pulaar', 'peul', 'fulfulde', 'francais', 'français', 'anglais', 'traduis', 'traduire',
  'traduction', 'mot', 'mots', 'phrase', 'phrases', 'question', 'questions', 'reponse',
  'what', 'tell', 'about', 'show', 'explain', 'please', 'thank', 'hello', 'with', 'from',
  'this', 'that', 'these', 'those', 'have', 'been', 'were', 'they', 'their', 'into',
  'hol', 'no', 'ko', 'e', 'ngam', 'nder', 'haa', 'walla', 'kadi', 'konngol', 'firo', 'jam',
]);

const ABSTRACT_BLOCK_RE =
  /\b(amour|paix|bonheur|tristesse|col[eè]re|joie|courage|sagesse|respect|pardon|libert[eé]|justice|dignit[eé]|philosophie|grammaire|conjugaison|verbe|adjectif|orthographe|prononciation|synonyme|antonyme|d[eé]finition|proverbe|conseil|aide-moi|aider|comment\s+dire|comment\s+dit-on|comment\s+on\s+dit|comment\s+[eé]crire|comment\s+saluer|que\s+signifie|veut\s+dire|traduis|traduire|traduction|exercice|calcul|addition|soustraction|multiplication|division|pourcentage|recette\s+de\s+vie|motivation|stress|anxi[eé]t[eé]|sommeil|r[eê]ve|avenir|destin|temps\s+qui\s+passe|politesse|salutation|remercier|excuser|pulaaku|ndimaagu|munyal|hakille|semteende)\b/i;

const CONCRETE_ENTITY_RE =
  /\b(pays|ville|capitale|village|r[eé]gion|fleuve|rivi[eè]re|lac|mer|oc[eé]an|montagne|mont|volcan|d[eé]sert|for[eê]t|savane|chute|cascade|[iî]le|archipel|monument|mosqu[eé]e|cath[eé]drale|temple|pyramide|palais|ch[aâ]teau|mus[eé]e|pont|tour|phare|statue|animal|animaux|lion|lions|[eé]l[eé]phant|girafe|z[eè]bre|gazelle|antilope|hippopotame|crocodile|chameau|dromadaire|cheval|vache|b[oœ]uf|mouton|ch[eè]vre|oiseau|aigle|faucon|p[eé]lican|flamant|poisson|baleine|dauphin|tortue|serpent|papillon|abeille|plante|arbre|baobab|manguier|palmier|acacia|karit[eé]|hibiscus|bissap|fleur|fruit|mangue|banane|mil|sorgho|riz|ma[iï]s|arachide|cacao|caf[eé]|th[eé]|kora|balafon|djemb[eé]|hoddu|xalam|calebasse|tummbude|poterie|tissage|indigo|boubou|pagne|bijou|pirogue|bateau|navire|train|avion|fus[eé]e|plan[eè]te|lune|soleil|[eé]toile|galaxie|s[eé]n[eé]gal|guin[eé]e|mali|mauritanie|gambie|niger|burkina|cameroun|nigeria|tchad|b[eé]nin|togo|ghana|maroc|alg[eé]rie|tunisie|[eé]gypte|[eé]thiopie|kenya|tanzanie|rwanda|congo|gabon|angola|madagascar|france|paris|dakar|conakry|bamako|bissau|nouakchott|saint-louis|gor[eé]e|djenn[eé]|tombouctou|fouta|fuuta|londres|rome|madrid|lisbonne|tokyo|p[eé]kin|caire|j[eé]rusalem|mecque|new york|rio|sydney|sahara|kilimandjaro|nil|amazonie|everest)\b/i;

/**
 * Extracts a clean, documentary Wikimedia search query ONLY when the question is about a concrete
 * tangible subject (place, country, monument, animal, plant, food, instrument, or object).
 * Returns null for abstract concepts, translations, greetings, emotions, grammar, or arithmetic.
 */
export function extractVisualTopicQuery(
  userPrompt: string,
  _assistantText: string
): { query: string; fallbackQuery: string; displayTopic: string } | null {
  const prompt = (userPrompt || '').trim();
  if (!prompt || prompt.length < 4) return null;

  // Skip pure greetings, simple math, or abstract/linguistic prompts
  if (
    /^(bonjour|bonsoir|salut|hello|hi|jam waali|jam ñalli|jam hiiri|merci|jaaraama|ok|oui|non)[\s!.?]*$/i.test(
      prompt
    )
  ) {
    return null;
  }
  if (/^[\d\s+\-*/=.,%()€$?]+$/.test(prompt)) {
    return null;
  }
  if (ABSTRACT_BLOCK_RE.test(prompt)) {
    return null;
  }

  // Require an explicit concrete entity keyword OR a proper noun (capitalized non-initial word)
  const hasConcreteKeyword = CONCRETE_ENTITY_RE.test(prompt);
  const nonInitialProperNouns =
    prompt
      .slice(1)
      .match(/\b[A-ZÀ-ÝƁƊƳŊÑ][a-zà-ÿɓɗƴŋñ-]{2,}\b/g)
      ?.filter((w) => !STOP_WORDS.has(w.toLowerCase())) || [];

  if (!hasConcreteKeyword && nonInitialProperNouns.length === 0) {
    return null;
  }

  // Prefer proper nouns / concrete nouns from the user prompt
  const cleanedPrompt = prompt
    .replace(/[«»"'()?!.,;:]/g, ' ')
    .replace(/\b(d'|l'|qu'|j'|m'|t'|s'|c'|n')/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const promptWords = cleanedPrompt
    .split(' ')
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w.toLowerCase()));

  const topicTerms =
    nonInitialProperNouns.length > 0 && !hasConcreteKeyword
      ? Array.from(new Set(nonInitialProperNouns)).slice(0, 3)
      : promptWords.slice(0, 4);

  if (topicTerms.length === 0) return null;

  const displayTopic = topicTerms.slice(0, 3).join(' ');
  return {
    query: topicTerms.join(' '),
    fallbackQuery: topicTerms[0],
    displayTopic,
  };
}

interface ChatVisualEnrichmentStripProps {
  userPrompt: string;
  assistantText: string;
  uiLanguage: UILanguage;
  variantId: PulaarVariantId;
  billingToken?: string | null;
}

export const ChatVisualEnrichmentStrip: React.FC<ChatVisualEnrichmentStripProps> = ({
  userPrompt,
  assistantText,
  uiLanguage,
  variantId,
  billingToken,
}) => {
  const { blindVoiceMode, deafVisualSignMode, triggerHaptic } = useTheme();
  const topic = useMemo(
    () => extractVisualTopicQuery(userPrompt, assistantText),
    [userPrompt, assistantText]
  );

  const [photos, setPhotos] = useState<WikimediaDocPhotoItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [showSensoryPanel, setShowSensoryPanel] = useState(false);

  useEffect(() => {
    if (!topic) {
      setPhotos([]);
      return;
    }
    let active = true;
    setLoading(true);
    void fetchWikimediaDocumentaryPhotos(topic.query, topic.fallbackQuery, 4)
      .then((list) => {
        if (!active) return;
        setPhotos(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [topic]);

  if (!topic && !blindVoiceMode && !deafVisualSignMode) return null;

  const isFf = uiLanguage === 'ff';
  const isEn = uiLanguage === 'en';
  const activePhoto = lightboxIndex !== null ? photos[lightboxIndex] || null : null;

  return (
    <div className="mt-2.5 w-full max-w-[95%] sm:max-w-[86%] space-y-2.5">
      {/* Documentary Wikimedia Commons Photo Strip */}
      {topic && (loading || photos.length > 0) && (
        <div className="rounded-2xl bg-[#FAF7F0] dark:bg-[#0D1E18] border border-[#DFC996]/70 dark:border-[#223B32] p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0D3B2E] dark:text-[#EED285] min-w-0">
              <Camera className="w-3.5 h-3.5 text-[#B8923A] dark:text-[#EED285] shrink-0" />
              <span className="truncate">
                {isFf
                  ? `Nate goongaaje — ${topic.displayTopic}`
                  : isEn
                  ? `Documentary photographs — ${topic.displayTopic}`
                  : `Photographies documentaires — ${topic.displayTopic}`}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {!deafVisualSignMode && (
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(18);
                    setShowSensoryPanel((v) => !v);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                    showSensoryPanel
                      ? 'bg-[#0D3B2E] text-[#EED285] border-[#D4B059]/60'
                      : 'bg-white dark:bg-[#132620] text-[#3D4C46] dark:text-[#B9CFC5] border-[#E2D3B5] dark:border-[#264137] hover:border-[#C5983D]'
                  }`}
                >
                  <Hand className="w-3 h-3 shrink-0" />
                  <span>
                    {isFf ? 'Maale & Binndi' : isEn ? 'Signs & Captions' : 'Signes & Sous-titres'}
                  </span>
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((skeleton) => (
                <div
                  key={skeleton}
                  className="h-24 sm:h-28 rounded-xl bg-[#EFE6D4] dark:bg-[#152B23] animate-pulse"
                />
              ))}
            </div>
          ) : (
            <div
              className={`grid gap-2 ${
                photos.length === 1
                  ? 'grid-cols-1 max-w-sm'
                  : photos.length === 2
                  ? 'grid-cols-2'
                  : 'grid-cols-2 sm:grid-cols-4'
              }`}
            >
              {photos.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic(20);
                    setLightboxIndex(idx);
                  }}
                  className="group relative overflow-hidden rounded-xl border border-[#DFC996]/60 dark:border-[#244237] bg-[#06261C] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B059]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <img
                      src={photo.thumbUrl}
                      alt={photo.caption || photo.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#041B14]/88 via-transparent to-transparent"
                  />
                  <span className="absolute top-1.5 end-1.5 w-6 h-6 rounded-full bg-[#06261C]/75 text-[#EED285] flex items-center justify-center opacity-85 group-hover:opacity-100">
                    <Maximize2 className="w-3 h-3" />
                  </span>
                  <div className="absolute bottom-1.5 inset-x-2 text-[10px] leading-snug text-[#FAF5EA] line-clamp-2">
                    {photo.caption || photo.title}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Expandable On-Demand Sensory Panel (LSF/African Signs + Synchronized Subtitles + Haptics) */}
      {showSensoryPanel && !deafVisualSignMode && (
        <div className="rounded-2xl bg-[#FAF7F0] dark:bg-[#0D1E18] border border-[#D4B059]/45 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#0D3B2E] dark:text-[#EED285]">
            <span className="inline-flex items-center gap-1.5">
              <Captions className="w-3.5 h-3.5 text-[#B8923A] dark:text-[#EED285]" />
              <span>
                {isFf
                  ? 'Njuɓɓudi yiyngo & maale junngo'
                  : isEn
                  ? 'Sensory mode · Subtitles & Sign Language'
                  : 'Mode sensoriel · Sous-titres & Langue des Signes'}
              </span>
            </span>
            <SpeakButton
              text={assistantText.slice(0, 500)}
              uiLanguage={uiLanguage}
              variantId={variantId}
              billingToken={billingToken}
              compact
            />
          </div>
          <SignLanguageKeywordAvatar
            text={assistantText}
            uiLanguage={uiLanguage}
            compact
          />
        </div>
      )}

      {/* Documentary Photo Lightbox with Vocal Audio Description */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-[80] bg-[#04140E]/92 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="w-full max-w-3xl rounded-2xl bg-[#07261C] border border-[#D4B059]/50 overflow-hidden shadow-2xl text-[#FAF5EA]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[#FAF5EA]/12">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#EED285] truncate">
                  {activePhoto.title}
                </p>
                <p className="text-[11px] text-[#FAF5EA]/70 truncate">
                  {activePhoto.author} · {activePhoto.license}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <SpeakButton
                  text={activePhoto.caption || activePhoto.title}
                  uiLanguage={uiLanguage}
                  variantId={variantId}
                  billingToken={billingToken}
                  compact
                />
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Fermer"
                  className="w-9 h-9 rounded-xl bg-[#FAF5EA]/10 hover:bg-[#FAF5EA]/20 text-[#FAF5EA] flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="relative bg-[#03120D] flex items-center justify-center max-h-[64vh] overflow-hidden">
              <img
                src={activePhoto.fullUrl}
                alt={activePhoto.caption || activePhoto.title}
                referrerPolicy="no-referrer"
                className="max-h-[64vh] w-auto object-contain"
              />
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex - 1 + photos.length) % photos.length)
                    }
                    aria-label="Photo précédente"
                    className="absolute start-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#06261C]/85 border border-[#D4B059]/50 text-[#EED285] flex items-center justify-center hover:bg-[#0D3B2E]"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex((lightboxIndex + 1) % photos.length)}
                    aria-label="Photo suivante"
                    className="absolute end-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#06261C]/85 border border-[#D4B059]/50 text-[#EED285] flex items-center justify-center hover:bg-[#0D3B2E]"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#FAF5EA]/88">
              <p className="leading-relaxed">{activePhoto.caption || activePhoto.title}</p>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#EED285] shrink-0 tabular-nums">
                <Volume2 className="w-3.5 h-3.5" />
                {lightboxIndex + 1}/{photos.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
