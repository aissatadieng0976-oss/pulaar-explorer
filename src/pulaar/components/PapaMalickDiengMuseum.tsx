// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Copy,
  ExternalLink,
  Frame,
  Hammer,
  Heart,
  ImagePlus,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  Sparkles,
  Trash2,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  PAPA_MALICK_DIENG_IMAGES,
  PAPA_MALICK_DIENG_PROFILE,
  PAPA_MALICK_DIENG_SLUG,
  type ArtworkCategoryId,
  type AuthenticArtworkEntry,
} from '../data/papaMalickDieng';
import { SpeechReaderBar } from './SpeechReaderBar';
import type { UILanguage } from '../types/pulaar';

interface PapaMalickDiengMuseumProps {
  uiLanguage: UILanguage;
  onBack?: () => void;
  onOpenCraftArticle?: (craftId: string) => void;
  onOpenLocationArticle?: (locationId: string) => void;
}

const STORAGE_KEY_FOUNDER_WORKS = 'pulaar_papa_malick_dieng_local_works_v1';

function loadLocalAuthenticWorks(): AuthenticArtworkEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_FOUNDER_WORKS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const GALLERY_FILTER_LABELS: Array<{ id: 'tous' | ArtworkCategoryId; labelFr: string; labelFf: string }> = [
  { id: 'tous', labelFr: 'Toutes les œuvres', labelFf: 'Golle fof' },
  { id: 'sculptures', labelFr: 'Sculptures & Poteries', labelFf: 'Sehaaje & Poɗɗe' },
  { id: 'peintures', labelFr: 'Peintures & Motifs', labelFf: 'Nate & Pente' },
  { id: 'atelier', labelFr: 'Dans son atelier', labelFf: 'Nder nokku golle' },
  { id: 'portraits', labelFr: 'Portrait officiel', labelFf: 'Natal laawɗungal' },
];

export const PapaMalickDiengMuseum: React.FC<PapaMalickDiengMuseumProps> = ({
  uiLanguage,
  onBack,
  onOpenCraftArticle,
  onOpenLocationArticle,
}) => {
  const isFf = uiLanguage === 'ff';
  const profile = PAPA_MALICK_DIENG_PROFILE;

  const [activeSection, setActiveSection] = useState<
    'galerie' | 'hommage' | 'atelier' | 'metiers' | 'tambacounda'
  >('galerie');
  const [galleryCategory, setGalleryCategory] = useState<'tous' | ArtworkCategoryId>('tous');
  const [localWorks, setLocalWorks] = useState<AuthenticArtworkEntry[]>(loadLocalAuthenticWorks);
  const [lightboxWorkId, setLightboxWorkId] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Founder local authentic photo archive loader (never fabricates art — real user files only)
  const [uploadOpen, setUploadOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftMaterial, setDraftMaterial] = useState('Bois sculpté');
  const [draftYear, setDraftYear] = useState('Collection d’atelier');
  const [draftDesc, setDraftDesc] = useState('');
  const [draftImageData, setDraftImageData] = useState<string>('');
  const [uploadNotice, setUploadNotice] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_FOUNDER_WORKS, JSON.stringify(localWorks));
    } catch {
      // Ignore storage quota errors
    }
  }, [localWorks]);

  const officialIds = useMemo(
    () => new Set(profile.initialAuthenticWorks.map((w) => w.id)),
    [profile.initialAuthenticWorks]
  );

  const allWorks = useMemo(
    () => [...profile.initialAuthenticWorks, ...localWorks],
    [profile.initialAuthenticWorks, localWorks]
  );

  const filteredWorks = useMemo(() => {
    if (galleryCategory === 'tous') return allWorks;
    return allWorks.filter((w) => (w.category || 'sculptures') === galleryCategory);
  }, [allWorks, galleryCategory]);

  const lightboxIndex = useMemo(
    () => (lightboxWorkId ? allWorks.findIndex((w) => w.id === lightboxWorkId) : -1),
    [allWorks, lightboxWorkId]
  );
  const lightboxWork = lightboxIndex >= 0 ? allWorks[lightboxIndex] : null;

  useEffect(() => {
    if (!lightboxWorkId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxWorkId(null);
      } else if (e.key === 'ArrowRight' && allWorks.length > 1) {
        const nextIdx = (lightboxIndex + 1) % allWorks.length;
        setLightboxWorkId(allWorks[nextIdx].id);
      } else if (e.key === 'ArrowLeft' && allWorks.length > 1) {
        const prevIdx = (lightboxIndex - 1 + allWorks.length) % allWorks.length;
        setLightboxWorkId(allWorks[prevIdx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxWorkId, lightboxIndex, allWorks]);

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/?artiste=${PAPA_MALICK_DIENG_SLUG}`
      : `/?artiste=${PAPA_MALICK_DIENG_SLUG}`;

  const shareMessage = `Découvrez les sculptures, peintures et l’atelier de ${profile.fullName} — ${profile.titleFr} (Kaolack & Tambacounda, Sénégal) sur Pulaagu : ${shareUrl}`;

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadNotice('Veuillez sélectionner une photographie réelle (JPG, PNG ou WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraftImageData(reader.result);
        setUploadNotice('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddAuthenticWork = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftTitle.trim() || !draftImageData) {
      setUploadNotice('Veuillez fournir une photographie authentique et un titre.');
      return;
    }
    const entry: AuthenticArtworkEntry = {
      id: `work-${Date.now()}`,
      title: draftTitle.trim(),
      category: 'sculptures',
      material: draftMaterial.trim() || 'Technique mixte',
      yearOrPeriod: draftYear.trim() || 'Collection d’atelier',
      location: 'Tambacounda, Sénégal',
      descriptionFr: draftDesc.trim() || 'Œuvre authentique de Papa Malick Dieng.',
      imageUrl: draftImageData,
      isAuthenticPhoto: true,
      verifiedByFounder: true,
    };
    setLocalWorks((prev) => [entry, ...prev]);
    setDraftTitle('');
    setDraftDesc('');
    setDraftImageData('');
    setUploadOpen(false);
    setUploadNotice('Photographie authentique ajoutée à votre archive locale.');
  };

  const fullNarrationText = [
    `${profile.fullName}. ${profile.titleFr}.`,
    ...profile.tributeParagraphsFr,
    profile.moreInAtelierNoticeFr,
    profile.tributeClosingFr,
  ].join(' ');

  return (
    <div className="livre-dor w-full pb-14 bg-[#FAF5EA] dark:bg-[#071410] min-h-full">
      {/* Museum Editorial Hero — Emerald, Gold & Authentic Portrait */}
      <section className="relative overflow-hidden bg-[#06261C] text-[#FAF5EA] border-b border-[#D4B059]/35">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(198,139,73,0.24),transparent_55%),radial-gradient(circle_at_15%_85%,rgba(212,176,89,0.18),transparent_50%)]"
        />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-10 space-y-5">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#EED285] hover:underline min-h-[36px]"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              <span>{isFf ? 'Rutto' : 'Retour'}</span>
            </button>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left: Crisp Portrait & Artiste Pionnier Visual */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <button
                type="button"
                onClick={() => setLightboxWorkId('pmd-portrait-officiel')}
                className="group relative w-full max-w-[340px] rounded-2xl overflow-hidden bg-[#041912] border-2 border-[#D4B059]/70 shadow-2xl p-1.5 transition-transform hover:scale-[1.01]"
                aria-label="Agrandir le portrait officiel de Papa Malick Dieng"
              >
                <img
                  src={profile.portraitUrl}
                  alt="Portrait officiel de Papa Malick Dieng — Artiste au service de la culture et de l’âme"
                  className="w-full h-auto rounded-xl object-contain block"
                />
                <span className="absolute bottom-3 end-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#06261C]/88 border border-[#D4B059]/55 text-[#F3D88C] text-[11px] font-semibold">
                  <ZoomIn className="w-3.5 h-3.5" />
                  <span>{isFf ? 'Mawnin' : 'Voir en grand'}</span>
                </span>
              </button>
            </div>

            {/* Right: Identity, Tribute & Actions */}
            <div className="lg:col-span-7 space-y-4">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E5C675]">
                  {isFf
                    ? 'Musee Pulaagu · Naalanke Mawɗo Teddinaaɗo · Kaolack & Tambacounda'
                    : 'Musée Virtuel Pulaagu · Artiste Pionnier d’Honneur · Sénégal'}
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-[#FFF6DC] via-[#E8C97A] to-[#C89C42] leading-[1.08]">
                  {profile.fullName}
                </h1>
                <p className="font-display italic text-xl sm:text-2xl text-[#FAF5EA]/94">
                  {isFf ? profile.titleFf : 'L’Âme de la Matière'}
                </p>
                <p className="text-sm text-[#FAF5EA]/85 leading-relaxed">
                  {profile.subtitleFr} · Né le {profile.birthDateFr} à {profile.birthPlaceFr} · Atelier à {profile.activeCityFr}
                </p>
              </div>

              <div className="rounded-xl bg-[#0D3B2E]/75 border border-[#D4B059]/40 px-4 py-3 text-xs sm:text-sm text-[#FAF5EA]/92 leading-relaxed">
                {isFf ? profile.moreInAtelierNoticeFf : profile.moreInAtelierNoticeFr}
              </div>

              {/* Narration + Public Sharing Bar (100% Free, Zero AI Quota) */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <SpeechReaderBar
                  id="museum-papa-malick-tribute"
                  text={fullNarrationText}
                  language="fr"
                  uiLanguage={uiLanguage}
                  label={isFf ? 'Heɗo teddungal ngal' : 'Écouter l’hommage'}
                />

                <button
                  type="button"
                  onClick={() => setActiveSection('tambacounda')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-xs font-bold min-h-[40px] whitespace-nowrap transition-all hover:brightness-105"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{isFf ? 'Nokku golle to Tambacounda' : 'Découvrir son atelier'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleCopyShareLink()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF5EA]/10 hover:bg-[#FAF5EA]/18 border border-[#D4B059]/45 text-xs font-semibold text-[#F3D88C] min-h-[40px] whitespace-nowrap transition-colors"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedLink ? 'Lien copié' : 'Partager'}</span>
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF5EA]/10 hover:bg-[#FAF5EA]/18 border border-[#FAF5EA]/20 text-xs font-semibold text-[#FAF5EA] min-h-[40px] whitespace-nowrap transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5 text-[#E5C675]" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Gallery Navigation */}
      <div className="sticky top-0 z-20 bg-[#FAF5EA]/95 dark:bg-[#071410]/95 backdrop-blur-md border-b border-[#E6DFD1] dark:border-[#1F352C]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1.5 overflow-x-auto py-2">
          {(
            [
              ['galerie', `Œuvres & Sculptures (${allWorks.length})`, Frame],
              ['hommage', 'Hommage & Biographie', BookOpen],
              ['atelier', 'Dans les mains du maître', Sparkles],
              ['metiers', `Les 13 Métiers (${profile.linkedCrafts.length})`, Hammer],
              ['tambacounda', 'Son atelier à Tambacounda', MapPin],
            ] as const
          ).map(([id, label, Icon]) => {
            const active = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveSection(id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold min-h-[40px] whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C]'
                    : 'text-[#3D4C46] dark:text-[#B4C8BF] hover:bg-[#EFE5D1] dark:hover:bg-[#11261E]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Museum Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 space-y-8">
        {/* 1. GALERIE AUTHENTIQUE — ŒUVRES & SCULPTURES CLAIRES ET NETTES */}
        {activeSection === 'galerie' && (
          <div className="space-y-6">
            {/* Featured High-Resolution Pioneer & Sculptures Showcase */}
            <div className="rounded-2xl overflow-hidden bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 shadow-sm">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                <button
                  type="button"
                  onClick={() => setLightboxWorkId('pmd-pioneer-sculptures-poteries')}
                  className="lg:col-span-6 relative bg-[#061A13] p-3 flex items-center justify-center group"
                  aria-label="Agrandir la présentation des sculptures, figurines et poteries de Papa Malick Dieng"
                >
                  <img
                    src={profile.atelierPosterUrl}
                    alt="Papa Malick Dieng sculptant en bois, accompagné de ses figurines uniques et poteries gravées"
                    className="w-full max-h-[460px] object-contain rounded-xl transition-transform duration-300 group-hover:scale-[1.015]"
                  />
                  <span className="absolute bottom-5 end-5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#06261C]/90 border border-[#D4B059]/55 text-[#F3D88C] text-xs font-semibold">
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>Agrandir</span>
                  </span>
                </button>
                <div className="lg:col-span-6 p-6 sm:p-7 flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8C5B2B] dark:text-[#E5C675]">
                      Exposition authentique · Photographies réelles
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2] leading-snug">
                      Sculptures sur bois, figurines uniques, poteries & peintures
                    </h2>
                    <p className="text-sm text-[#2D3E37] dark:text-[#D5DFDA] leading-relaxed">
                      Chaque photographie présentée ici est une œuvre authentique façonnée par les mains de <strong>Papa Malick Dieng</strong> à Tambacounda. Cliquez sur n’importe quelle œuvre pour l’observer en plein écran avec une netteté optimale.
                    </p>
                    <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#D4B059]/50 p-4 space-y-1.5">
                      <p className="text-xs font-bold text-[#0D3B2E] dark:text-[#EED285]">
                        Les autres œuvres sont à découvrir dans son atelier
                      </p>
                      <p className="text-xs text-[#44544D] dark:text-[#B4C8BF] leading-relaxed">
                        De nombreuses autres sculptures, poteries, objets décoratifs et tableaux originaux attendent les visiteurs et amateurs d’art directement à son atelier de Tambacounda (Sénégal).
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={profile.officialContact.whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-semibold min-h-[42px]"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Contacter l’atelier ({profile.officialContact.phoneDisplay})</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setUploadOpen((v) => !v)}
                      className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#D9CEB8] dark:border-[#244237] text-[#0D3B2E] dark:text-[#E5C675] text-xs font-semibold min-h-[42px]"
                    >
                      <ImagePlus className="w-4 h-4" />
                      <span>Ajouter une photo</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {uploadNotice && (
              <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#D4B059]/45 px-4 py-2.5 text-xs text-[#0D3B2E] dark:text-[#EED285]">
                {uploadNotice}
              </div>
            )}

            {uploadOpen && (
              <form
                onSubmit={handleAddAuthenticWork}
                className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#D4B059]/45 p-5 space-y-3"
              >
                <div className="text-xs font-semibold text-[#0D3B2E] dark:text-[#E5C675]">
                  Archive Familiale — Ajouter une nouvelle photographie réelle de l’atelier (stockée localement sur votre appareil)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    placeholder="Titre réel de l’œuvre"
                    className="rounded-xl border border-[#D9CEB8] dark:border-[#244237] bg-[#FAF5EA] dark:bg-[#11261E] px-3 py-2 text-xs text-[#16231E] dark:text-[#F5F1E8] min-h-[40px]"
                  />
                  <input
                    type="text"
                    value={draftMaterial}
                    onChange={(e) => setDraftMaterial(e.target.value)}
                    placeholder="Matière (bois, fer, argile, peinture…)"
                    className="rounded-xl border border-[#D9CEB8] dark:border-[#244237] bg-[#FAF5EA] dark:bg-[#11261E] px-3 py-2 text-xs text-[#16231E] dark:text-[#F5F1E8] min-h-[40px]"
                  />
                  <input
                    type="text"
                    value={draftYear}
                    onChange={(e) => setDraftYear(e.target.value)}
                    placeholder="Période ou collection"
                    className="rounded-xl border border-[#D9CEB8] dark:border-[#244237] bg-[#FAF5EA] dark:bg-[#11261E] px-3 py-2 text-xs text-[#16231E] dark:text-[#F5F1E8] min-h-[40px]"
                  />
                </div>
                <textarea
                  value={draftDesc}
                  onChange={(e) => setDraftDesc(e.target.value)}
                  rows={2}
                  placeholder="Histoire de l’œuvre ou note familiale (sans rien inventer)"
                  className="w-full rounded-xl border border-[#D9CEB8] dark:border-[#244237] bg-[#FAF5EA] dark:bg-[#11261E] px-3 py-2 text-xs text-[#16231E] dark:text-[#F5F1E8]"
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="text-xs text-[#53635C] dark:text-[#9DB2A8]"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setUploadOpen(false)}
                      className="px-3.5 py-2 rounded-xl border border-[#D9CEB8] dark:border-[#244237] text-xs font-medium min-h-[38px]"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-semibold min-h-[38px]"
                    >
                      Enregistrer l’œuvre
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2">
              {GALLERY_FILTER_LABELS.map((cat) => {
                const count =
                  cat.id === 'tous'
                    ? allWorks.length
                    : allWorks.filter((w) => (w.category || 'sculptures') === cat.id).length;
                const active = galleryCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setGalleryCategory(cat.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold min-h-[38px] border transition-colors ${
                      active
                        ? 'bg-[#0D3B2E] text-[#FAF5EA] border-[#0D3B2E] dark:bg-[#D4B059] dark:text-[#06261C] dark:border-[#D4B059]'
                        : 'bg-white dark:bg-[#0E201A] text-[#3D4C46] dark:text-[#B4C8BF] border-[#E6DFD1] dark:border-[#1F352C] hover:border-[#C5983D]'
                    }`}
                  >
                    {isFf ? cat.labelFf : cat.labelFr} ({count})
                  </button>
                );
              })}
            </div>

            {/* Crisp Uncropped Museum Artwork Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredWorks.map((work) => {
                const isLocalOnly = !officialIds.has(work.id);
                return (
                  <figure
                    key={work.id}
                    className="rounded-2xl overflow-hidden bg-white dark:bg-[#0E201A] border border-[#E2D3B5] dark:border-[#244237] hover:border-[#C5983D] shadow-sm flex flex-col transition-colors"
                  >
                    {work.imageUrl && (
                      <button
                        type="button"
                        onClick={() => setLightboxWorkId(work.id)}
                        className="relative w-full h-[300px] sm:h-[340px] bg-[#061A13] p-3 flex items-center justify-center overflow-hidden group text-left"
                        aria-label={`Voir ${work.title} en plein écran`}
                      >
                        <img
                          src={work.imageUrl}
                          alt={`${work.title} — œuvre authentique de Papa Malick Dieng`}
                          loading="lazy"
                          className="max-w-full max-h-full w-auto h-auto object-contain rounded-lg transition-transform duration-300 group-hover:scale-[1.02]"
                        />
                        <span className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#06261C]/90 border border-[#D4B059]/50 text-[#F3D88C] text-[11px] font-semibold">
                          <ZoomIn className="w-3.5 h-3.5" />
                          <span>Agrandir</span>
                        </span>
                      </button>
                    )}
                    <figcaption className="p-5 space-y-2 flex-1 flex flex-col justify-between">
                      <div className="space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-lg sm:text-xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2] leading-snug">
                            {work.title}
                          </h3>
                          {isLocalOnly && (
                            <button
                              type="button"
                              aria-label="Retirer cette œuvre locale"
                              onClick={() =>
                                setLocalWorks((prev) => prev.filter((w) => w.id !== work.id))
                              }
                              className="p-1.5 rounded-lg text-[#53635C] hover:text-red-700 dark:text-[#9DB2A8] dark:hover:text-red-400 shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                          {work.material} · {work.location}
                        </p>
                        <p className="text-xs sm:text-sm text-[#44544D] dark:text-[#B4C8BF] leading-relaxed">
                          {work.descriptionFr}
                        </p>
                      </div>
                      <p className="text-[11px] font-medium text-[#53635C] dark:text-[#9DB2A8] pt-3 border-t border-[#EFE5D1] dark:border-[#1F352C]">
                        Œuvre authentique · Crédit : Papa Malick Dieng
                      </p>
                    </figcaption>
                  </figure>
                );
              })}
            </div>

            {/* Bottom Atelier Invitation Banner */}
            <div className="rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/50 p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-2 max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#E5C675]">
                  Atelier vivant · Tambacounda (Sénégal)
                </p>
                <h3 className="font-display text-2xl font-bold text-[#FAF5EA]">
                  Les autres œuvres sont à découvrir dans son atelier
                </h3>
                <p className="text-xs sm:text-sm text-[#FAF5EA]/85 leading-relaxed">
                  Sculptures sur bois et métal, figurines uniques, poteries gravées, tableaux et pièces décoratives : venez rencontrer Papa Malick Dieng à Tambacounda ou contactez-le directement pour découvrir toute sa collection.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <a
                  href={profile.officialContact.phoneHref}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-xs font-bold min-h-[42px] whitespace-nowrap"
                >
                  <Phone className="w-4 h-4" />
                  <span>{profile.officialContact.phoneDisplay}</span>
                </a>
                <button
                  type="button"
                  onClick={() => setActiveSection('tambacounda')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FAF5EA]/12 hover:bg-[#FAF5EA]/20 border border-[#D4B059]/45 text-[#F3D88C] text-xs font-semibold min-h-[42px] whitespace-nowrap"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Infos & réseaux de l’atelier</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. HOMMAGE & BIOGRAPHIE */}
        {activeSection === 'hommage' && (
          <div className="space-y-6">
            <article className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] p-6 sm:p-8 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE5D1] dark:border-[#1F352C] pb-4">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
                  Hommage à un maître de la matière
                </h2>
                <span className="text-xs font-medium text-[#8C5B2B] dark:text-[#E5C675]">
                  Kaolack (5 juillet 1955) · Tambacounda · Sénégal
                </span>
              </div>

              <div className="space-y-4 text-sm sm:text-base leading-relaxed text-[#22322B] dark:text-[#E7E3D8] max-w-3xl">
                {profile.tributeParagraphsFr.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <p className="pt-3 border-t border-[#EFE5D1] dark:border-[#1F352C] font-display italic text-lg text-[#0D3B2E] dark:text-[#EED285]">
                {profile.tributeClosingFr}
              </p>

              {/* Verified Pulaar summary */}
              <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E2D3B5] dark:border-[#244237] p-4 space-y-1.5">
                <div className="text-xs font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                  E ɗemngal Pulaar · Résumé vérifié
                </div>
                <p className="text-sm text-[#1F302A] dark:text-[#EFE8D8] leading-relaxed">
                  {profile.tributeFfSummary}
                </p>
              </div>

              <p className="text-xs text-[#53635C] dark:text-[#9DB2A8] leading-relaxed">
                {profile.multilingualNoteFr}
              </p>
            </article>

            {/* Geographic cross-links */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(
                [
                  ['senegal', 'Sénégal', 'Pays d’ancrage et de rayonnement'],
                  ['kaolack', 'Kaolack', 'Ville natale (5 juillet 1955)'],
                  ['tambacounda', 'Tambacounda', 'Ville d’atelier au Sénégal oriental'],
                ] as const
              ).map(([locId, name, note]) => (
                <button
                  key={locId}
                  type="button"
                  onClick={() => onOpenLocationArticle?.(locId)}
                  className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] hover:border-[#C5983D] p-4 text-start flex items-center justify-between gap-3 transition-colors"
                >
                  <div>
                    <div className="font-display text-lg font-semibold text-[#0D3B2E] dark:text-[#F5EFE2]">
                      {name}
                    </div>
                    <div className="text-xs text-[#53635C] dark:text-[#9DB2A8]">{note}</div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-[#9A7426] dark:text-[#E5C675] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 3. DANS LES MAINS DU MAÎTRE */}
        {activeSection === 'atelier' && (
          <div className="space-y-6">
            <div className="space-y-1">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
                Dans les mains du maître
              </h2>
              <p className="text-sm text-[#53635C] dark:text-[#9DB2A8]">
                Comprendre la patience, le dialogue avec la matière et la beauté née du geste artisanal à Tambacounda.
              </p>
            </div>

            {/* Authentic Atelier Photo Triptych */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  id: 'pmd-pioneer-sculptures-poteries',
                  src: PAPA_MALICK_DIENG_IMAGES.pioneerShowcase,
                  caption: 'Façonnage d’un oiseau en bois et pièces uniques',
                },
                {
                  id: 'pmd-atelier-figurines-et-goree',
                  src: PAPA_MALICK_DIENG_IMAGES.atelierBenchGoree,
                  caption: 'Établi, outils de sculpture, figurines et toile « Gorée »',
                },
                {
                  id: 'pmd-artiste-entoure-de-ses-oeuvres',
                  src: PAPA_MALICK_DIENG_IMAGES.artistWithPaintings,
                  caption: 'Papa Malick Dieng entouré de ses tableaux dans son atelier',
                },
              ].map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxWorkId(photo.id)}
                  className="rounded-2xl overflow-hidden bg-white dark:bg-[#0E201A] border border-[#E2D3B5] dark:border-[#244237] hover:border-[#C5983D] text-start flex flex-col group transition-colors"
                >
                  <div className="h-[220px] w-full bg-[#061A13] p-2.5 flex items-center justify-center">
                    <img
                      src={photo.src}
                      alt={photo.caption}
                      className="max-w-full max-h-full object-contain rounded-lg group-hover:scale-[1.02] transition-transform"
                    />
                  </div>
                  <div className="p-3 text-xs font-medium text-[#2D3E37] dark:text-[#D5DFDA] flex items-center justify-between gap-2">
                    <span>{photo.caption}</span>
                    <ZoomIn className="w-3.5 h-3.5 text-[#9A7426] dark:text-[#E5C675] shrink-0" />
                  </div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {profile.masterHandsChapters.map((chap) => (
                <article
                  key={chap.id}
                  className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] p-5 space-y-3"
                >
                  <div className="text-xs font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                    {chap.materialFr}
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
                    {chap.titleFr}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#2D3E37] dark:text-[#D5DFDA] leading-relaxed">
                    {chap.gestureFr}
                  </p>
                  <p className="text-xs text-[#53635C] dark:text-[#9DB2A8] italic pt-2 border-t border-[#EFE5D1] dark:border-[#1F352C]">
                    {chap.meaningFr}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* 4. LES 13 MÉTIERS */}
        {activeSection === 'metiers' && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
                Les 13 métiers et savoir-faire reliés à Papa Malick Dieng
              </h2>
              <p className="text-sm text-[#53635C] dark:text-[#9DB2A8]">
                Chaque fiche métier de l’encyclopédie Pulaagu renvoie vers ce musée vivant. Cliquez sur un métier pour ouvrir sa fiche complète.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {profile.linkedCrafts.map((craft) => (
                <button
                  key={craft.craftId}
                  type="button"
                  onClick={() => onOpenCraftArticle?.(craft.craftId)}
                  className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] hover:border-[#C5983D] p-4 text-start space-y-1.5 transition-colors group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-lg font-semibold text-[#0D3B2E] dark:text-[#F5EFE2] group-hover:text-[#9A7426] dark:group-hover:text-[#E5C675]">
                      {craft.labelFr}
                    </h3>
                    <ArrowUpRight className="w-4 h-4 text-[#9A7426] dark:text-[#E5C675] shrink-0 mt-1" />
                  </div>
                  <div className="text-[11px] font-medium text-[#8C5B2B] dark:text-[#D4B059]">
                    {craft.labelFf}
                  </div>
                  <p className="text-xs text-[#53635C] dark:text-[#9DB2A8] leading-relaxed">
                    {craft.materialNoteFr}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 5. SON ATELIER À TAMBACOUNDA */}
        {activeSection === 'tambacounda' && (
          <article className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#E6DFD1] dark:border-[#1F352C] p-6 sm:p-8 space-y-6">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                <Compass className="w-3.5 h-3.5" />
                <span>{profile.tambacoundaVisit.regionFr}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
                {profile.tambacoundaVisit.headingFr}
              </h2>
            </div>

            <p className="text-sm sm:text-base text-[#22322B] dark:text-[#E7E3D8] leading-relaxed max-w-3xl">
              {profile.tambacoundaVisit.introFr}
            </p>

            {/* Official Contact Cards from Artist's Poster */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <a
                href={profile.officialContact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/55 p-4 flex flex-col justify-between gap-2 hover:brightness-110 transition-all"
              >
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#E5C675]">
                  <Phone className="w-4 h-4" />
                  <span>Téléphone & WhatsApp</span>
                </div>
                <div className="font-display text-lg font-bold">{profile.officialContact.phoneDisplay}</div>
                <span className="text-[11px] text-[#FAF5EA]/75 inline-flex items-center gap-1">
                  <span>Contacter pour visiter l’atelier</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
              </a>

              <a
                href={profile.officialContact.facebookSearchHref}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E2D3B5] dark:border-[#244237] hover:border-[#C5983D] p-4 flex flex-col justify-between gap-2 transition-colors"
              >
                <div className="text-xs font-semibold text-[#8C5B2B] dark:text-[#E5C675]">Facebook</div>
                <div className="font-display text-lg font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
                  {profile.officialContact.facebookLabel}
                </div>
                <span className="text-[11px] text-[#53635C] dark:text-[#9DB2A8] inline-flex items-center gap-1">
                  <span>Suivre ses créations</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
              </a>

              <a
                href={profile.officialContact.tiktokHref}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-2xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E2D3B5] dark:border-[#244237] hover:border-[#C5983D] p-4 flex flex-col justify-between gap-2 transition-colors"
              >
                <div className="text-xs font-semibold text-[#8C5B2B] dark:text-[#E5C675]">TikTok</div>
                <div className="font-display text-lg font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
                  {profile.officialContact.tiktokHandle}
                </div>
                <span className="text-[11px] text-[#53635C] dark:text-[#9DB2A8] inline-flex items-center gap-1">
                  <span>Découvrir ses vidéos</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
              </a>
            </div>

            <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#D4B059]/45 p-4 space-y-1.5">
              <div className="text-xs font-semibold text-[#0D3B2E] dark:text-[#EED285]">
                Transparence & respect de l’artiste
              </div>
              <p className="text-xs sm:text-sm text-[#44544D] dark:text-[#B4C8BF] leading-relaxed">
                {profile.tambacoundaVisit.honestyNoticeFr}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#53635C] dark:text-[#9DB2A8]">
                Savoir-vivre et respect de l’atelier
              </h3>
              <ul className="space-y-2">
                {profile.tambacoundaVisit.respectEtiquetteFr.map((rule, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-[#2D3E37] dark:text-[#D5DFDA]"
                  >
                    <Heart className="w-4 h-4 text-[#C5983D] shrink-0 mt-0.5" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => onOpenLocationArticle?.('tambacounda')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF5EA] dark:text-[#06261C] text-xs font-semibold min-h-[42px]"
              >
                <MapPin className="w-4 h-4" />
                <span>Lire la fiche complète de Tambacounda</span>
              </button>
            </div>
          </article>
        )}
      </div>

      {/* Fullscreen High-Clarity Lightbox with Previous / Next Navigation */}
      {lightboxWork && lightboxWork.imageUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxWork.title}
          onClick={() => setLightboxWorkId(null)}
        >
          <div
            className="relative max-w-5xl w-full rounded-2xl bg-[#081913] border border-[#D4B059]/50 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxWorkId(null)}
              aria-label="Fermer l’agrandissement"
              className="absolute top-3 end-3 z-20 p-2 rounded-xl bg-black/70 text-white hover:bg-black min-h-[40px] min-w-[40px] flex items-center justify-center border border-white/15"
            >
              <X className="w-5 h-5" />
            </button>

            {allWorks.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    const prevIdx = (lightboxIndex - 1 + allWorks.length) % allWorks.length;
                    setLightboxWorkId(allWorks[prevIdx].id);
                  }}
                  aria-label="Œuvre précédente"
                  className="absolute start-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/70 hover:bg-black text-[#F3D88C] border border-[#D4B059]/45"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = (lightboxIndex + 1) % allWorks.length;
                    setLightboxWorkId(allWorks[nextIdx].id);
                  }}
                  aria-label="Œuvre suivante"
                  className="absolute end-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-black/70 hover:bg-black text-[#F3D88C] border border-[#D4B059]/45"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            <div className="bg-black flex items-center justify-center p-2 sm:p-4">
              <img
                src={lightboxWork.imageUrl}
                alt={lightboxWork.title}
                className="max-w-full max-h-[74dvh] w-auto h-auto object-contain"
              />
            </div>
            <div className="p-4 sm:p-5 text-[#FAF5EA] space-y-1 border-t border-[#D4B059]/30">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#EED285]">
                  {lightboxWork.title}
                </h3>
                <span className="text-[11px] text-[#FAF5EA]/70 tabular-nums">
                  {lightboxIndex + 1} / {allWorks.length}
                </span>
              </div>
              <p className="text-xs text-[#E5C675]">
                {lightboxWork.material} · {lightboxWork.location}
              </p>
              <p className="text-xs sm:text-sm text-[#FAF5EA]/85 leading-relaxed">
                {lightboxWork.descriptionFr}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
