import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Compass,
  ExternalLink,
  Globe,
  Loader2,
  MapPin,
  Mountain,
  Navigation,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { SpeechReaderBar } from './SpeechReaderBar';
import { SadelCinematic } from './SadelCinematic';
import djenneSahelImg from '../assets/images/africa_west_djenne_sahel_1795500429244.jpg';
import type { UILanguage } from '../types/pulaar';

export interface GeoLocalityItem {
  geonameId: number;
  name: string;
  asciiName: string;
  alternateNames: string[];
  latitude: number;
  longitude: number;
  featureClass: string;
  featureCode: string;
  featureLabelFr: string;
  countryCode: string;
  countryNameFr: string;
  admin1Code: string | null;
  admin1Name: string | null;
  admin2Code: string | null;
  admin2Name: string | null;
  admin3Name: string | null;
  admin4Name: string | null;
  population: number | null;
  elevation: number | null;
  timezone: string | null;
  modificationDate: string | null;
  source: 'geonames_local' | 'geonames_api' | 'geonames_mirror' | 'osm_nominatim';
  geonamesUrl: string | null;
  osmUrl: string;
}

interface GeoNamesStatusPayload {
  totalLocalLocalities: number;
  importedPacks: Array<{
    packCode: string;
    label: string;
    localitiesCount: number;
    importedAt: string;
  }>;
  officialGeoNamesApiConfigured: boolean;
  globalReferenceCount: number;
  attribution: string;
  sourceUrl: string;
}

interface WorldLocalitiesExplorerProps {
  uiLanguage: UILanguage;
  initialQuery?: string;
  onSaveVillageToMemoryVault?: (villageTitle: string, suggestedSummary: string) => void;
}

const COUNTRY_QUICK_FILTERS: Array<{ code: string; label: string }> = [
  { code: '', label: 'Monde entier' },
  { code: 'SN', label: 'Sénégal' },
  { code: 'MR', label: 'Mauritanie' },
  { code: 'GN', label: 'Guinée' },
  { code: 'ML', label: 'Mali' },
  { code: 'GM', label: 'Gambie' },
  { code: 'NE', label: 'Niger' },
  { code: 'BF', label: 'Burkina Faso' },
  { code: 'CM', label: 'Cameroun' },
  { code: 'NG', label: 'Nigeria' },
  { code: 'TD', label: 'Tchad' },
  { code: 'CI', label: 'Côte d’Ivoire' },
  { code: 'MA', label: 'Maroc' },
  { code: 'FR', label: 'France' },
  { code: 'CA', label: 'Canada' },
  { code: 'US', label: 'États-Unis' },
  { code: 'JP', label: 'Japon' },
  { code: 'BR', label: 'Brésil' },
];

const SUGGESTED_VILLAGES = [
  'Thilogne',
  'Goléré',
  'Tambacounda',
  'Kaédi',
  'Labé',
  'Podor',
  'Matam',
  'Mopti',
  'Kidira',
  'Kyoto',
];

function formatNumberFr(n: number): string {
  try {
    return new Intl.NumberFormat('fr-FR').format(n);
  } catch {
    return String(n);
  }
}

function formatCoords(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'O';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lon).toFixed(4)}° ${lonDir}`;
}

function getLiveLocalTime(tz: string | null): string | null {
  if (!tz) return null;
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      timeZone: tz,
      hour: '2-digit',
      minute: '2-digit',
      weekday: 'long',
    }).format(new Date());
  } catch {
    return null;
  }
}

function sourceLabelFr(source: GeoLocalityItem['source']): string {
  if (source === 'geonames_local') return 'GeoNames — Répertoire géographique mondial (CC BY 4.0)';
  if (source === 'geonames_api') return 'GeoNames — Base mondiale en direct (CC BY 4.0)';
  if (source === 'geonames_mirror') return 'GeoNames — Répertoire mondial ouvert (CC BY 4.0)';
  return 'OpenStreetMap (complément localités isolées)';
}

export const WorldLocalitiesExplorer: React.FC<WorldLocalitiesExplorerProps> = ({
  uiLanguage,
  initialQuery = '',
  onSaveVillageToMemoryVault,
}) => {
  const isFf = uiLanguage === 'ff';
  const [query, setQuery] = useState(initialQuery);
  const [countryFilter, setCountryFilter] = useState('');
  const [status, setStatus] = useState<GeoNamesStatusPayload | null>(null);
  const [results, setResults] = useState<GeoLocalityItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  const [selectedPlace, setSelectedPlace] = useState<GeoLocalityItem | null>(null);
  const [nearbyPlaces, setNearbyPlaces] = useState<GeoLocalityItem[]>([]);
  const [loadingPlace, setLoadingPlace] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (initialQuery && initialQuery.trim().length >= 2) {
      setQuery(initialQuery.trim());
    }
  }, [initialQuery]);

  useEffect(() => {
    let active = true;
    fetch('/api/geonames/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data) setStatus(data);
      })
      .catch(() => {
        // Ignore status load error
      });
    return () => {
      active = false;
    };
  }, []);

  const executeSearch = useCallback(async (qText: string, cc: string) => {
    const cleaned = qText.trim();
    if (cleaned.length < 2) {
      setResults([]);
      setHasSearched(false);
      setSearchError('');
      return;
    }

    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setSearching(true);
    setSearchError('');
    try {
      const params = new URLSearchParams({ q: cleaned, limit: '20' });
      if (cc) params.set('country', cc);
      const resp = await fetch(`/api/geonames/search?${params.toString()}`, {
        signal: controller.signal,
      });
      const data = await resp.json();
      if (!resp.ok) {
        setSearchError(data?.error || 'Erreur lors de la recherche.');
        setResults([]);
      } else {
        setResults(Array.isArray(data.results) ? data.results : []);
        setHasSearched(true);
      }
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        setSearchError('La recherche géographique est momentanément indisponible.');
      }
    } finally {
      setSearching(false);
    }
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setHasSearched(false);
      setSearchError('');
      return;
    }
    const timer = window.setTimeout(() => {
      void executeSearch(trimmed, countryFilter);
    }, 260);
    return () => window.clearTimeout(timer);
  }, [query, countryFilter, executeSearch]);

  const handleSelectPlace = async (item: GeoLocalityItem) => {
    setSelectedPlace(item);
    setNearbyPlaces([]);
    if (item.geonameId > 0) {
      setLoadingPlace(true);
      try {
        const resp = await fetch(`/api/geonames/place/${item.geonameId}`);
        if (resp.ok) {
          const data = await resp.json();
          if (data?.place) setSelectedPlace(data.place);
          if (Array.isArray(data?.nearby)) setNearbyPlaces(data.nearby);
        }
      } catch {
        // Keep already loaded authentic item
      } finally {
        setLoadingPlace(false);
      }
    }
  };

  const placeSpeechText = useMemo(() => {
    if (!selectedPlace) return '';
    const parts: string[] = [];
    parts.push(`${selectedPlace.name}. ${selectedPlace.featureLabelFr} situé en ${selectedPlace.countryNameFr}.`);
    const admins = [
      selectedPlace.admin1Name,
      selectedPlace.admin2Name,
      selectedPlace.admin3Name,
    ].filter(Boolean);
    if (admins.length > 0) {
      parts.push(`Subdivision administrative : ${admins.join(', ')}.`);
    }
    if (selectedPlace.population !== null) {
      parts.push(`Population recensée dans GeoNames : ${selectedPlace.population} habitants.`);
    }
    if (selectedPlace.elevation !== null) {
      parts.push(`Altitude : ${selectedPlace.elevation} mètres.`);
    }
    if (selectedPlace.timezone) {
      parts.push(`Fuseau horaire : ${selectedPlace.timezone.replace(/_/g, ' ')}.`);
    }
    parts.push('Données géographiques authentiques issues de GeoNames.');
    return parts.join(' ');
  }, [selectedPlace]);

  // DYNAMIC AUTHENTIC LOCALITY DOSSIER VIEW
  if (selectedPlace) {
    const adminPath = [
      selectedPlace.admin4Name,
      selectedPlace.admin3Name,
      selectedPlace.admin2Name,
      selectedPlace.admin1Name,
      selectedPlace.countryNameFr,
    ].filter(Boolean);
    const liveTime = getLiveLocalTime(selectedPlace.timezone);

    return (
      <article className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#DFC996] dark:border-[#2A4A3D] shadow-sm overflow-hidden">
        {/* Emerald & Gold Signature Illustrated Header */}
        <div className="relative overflow-hidden text-[#FAF5EA] p-6 sm:p-7 space-y-4 border-b border-[#D4B059]/40">
          <img
            src={djenneSahelImg}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#06261C]/94 via-[#0D3B2E]/88 to-[#134A3A]/80"
          />
          <div className="relative z-10 space-y-4">
          <button
            type="button"
            onClick={() => {
              setSelectedPlace(null);
              setNearbyPlaces([]);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5C675] hover:text-[#FFF4D1] min-h-[36px]"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{isFf ? 'Rutto e yiylagol gure' : 'Retour à la recherche des localités'}</span>
          </button>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#E5C675] font-medium">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{selectedPlace.featureLabelFr}</span>
              <span aria-hidden="true" className="text-[#FAF5EA]/40">·</span>
              <span>{selectedPlace.countryNameFr}</span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-[#FFF7DF] via-[#E8C97A] to-[#D4B059] leading-tight">
              {selectedPlace.name}
            </h2>

            {adminPath.length > 0 && (
              <p className="text-sm text-[#FAF5EA]/88">{adminPath.join(' · ')}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <SpeechReaderBar
              id={`geonames-${selectedPlace.geonameId}`}
              text={placeSpeechText}
              language="fr"
              uiLanguage={uiLanguage}
            />

            {onSaveVillageToMemoryVault && (
              <button
                type="button"
                onClick={() => {
                  const locSummary = [
                    `${selectedPlace.name} (${selectedPlace.featureLabelFr})`,
                    adminPath.join(', '),
                    `Coordonnées : ${formatCoords(selectedPlace.latitude, selectedPlace.longitude)}`,
                  ]
                    .filter(Boolean)
                    .join(' — ');
                  onSaveVillageToMemoryVault(
                    `Mon village : ${selectedPlace.name} (${selectedPlace.countryNameFr})`,
                    `${locSummary}.\n\nMes souvenirs de famille et l’histoire de ce lieu : `
                  );
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] text-xs font-semibold min-h-[40px] hover:brightness-105 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Ajouter à mon Coffre aux Souvenirs</span>
              </button>
            )}
          </div>
          </div>
        </div>

        {/* Authentic GeoNames Metadata Grid — ZERO invented data */}
        <div className="p-6 sm:p-7 space-y-6">
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-4">
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                <Globe className="w-3.5 h-3.5 shrink-0" />
                <span>Pays & Territoire</span>
              </dt>
              <dd className="text-sm font-semibold text-[#0D3B2E] dark:text-[#F5EFE2] mt-1">
                {selectedPlace.countryNameFr} ({selectedPlace.countryCode || '—'})
              </dd>
            </div>

            {selectedPlace.admin1Name && (
              <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-4">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                  <Compass className="w-3.5 h-3.5 shrink-0" />
                  <span>Région / Province</span>
                </dt>
                <dd className="text-sm font-semibold text-[#0D3B2E] dark:text-[#F5EFE2] mt-1">
                  {selectedPlace.admin1Name}
                </dd>
              </div>
            )}

            {selectedPlace.admin2Name && (
              <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-4">
                <dt className="text-[11px] font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                  Département / Préfecture
                </dt>
                <dd className="text-sm font-semibold text-[#0D3B2E] dark:text-[#F5EFE2] mt-1">
                  {selectedPlace.admin2Name}
                </dd>
              </div>
            )}

            <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-4">
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span>Population recensée</span>
              </dt>
              <dd className="text-sm font-semibold text-[#0D3B2E] dark:text-[#F5EFE2] mt-1 tabular-nums">
                {selectedPlace.population !== null
                  ? `${formatNumberFr(selectedPlace.population)} hab.`
                  : 'Non renseignée dans GeoNames'}
              </dd>
            </div>

            <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-4">
              <dt className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                <Navigation className="w-3.5 h-3.5 shrink-0" />
                <span>Coordonnées géographiques</span>
              </dt>
              <dd className="text-sm font-semibold text-[#0D3B2E] dark:text-[#F5EFE2] mt-1 tabular-nums">
                {formatCoords(selectedPlace.latitude, selectedPlace.longitude)}
              </dd>
            </div>

            {selectedPlace.elevation !== null && (
              <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-4">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                  <Mountain className="w-3.5 h-3.5 shrink-0" />
                  <span>Altitude</span>
                </dt>
                <dd className="text-sm font-semibold text-[#0D3B2E] dark:text-[#F5EFE2] mt-1 tabular-nums">
                  {formatNumberFr(selectedPlace.elevation)} m
                </dd>
              </div>
            )}

            {selectedPlace.timezone && (
              <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-4">
                <dt className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>Fuseau horaire</span>
                </dt>
                <dd className="text-sm font-semibold text-[#0D3B2E] dark:text-[#F5EFE2] mt-1">
                  {selectedPlace.timezone}
                  {liveTime && (
                    <span className="block text-xs font-normal text-[#53635C] dark:text-[#9DB2A8] mt-0.5 capitalize">
                      Heure locale : {liveTime}
                    </span>
                  )}
                </dd>
              </div>
            )}
          </dl>

          {/* Authentic alternate names / local spellings from GeoNames */}
          {selectedPlace.alternateNames.length > 0 && (
            <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-4 space-y-2">
              <h3 className="text-xs font-semibold text-[#8C5B2B] dark:text-[#E5C675]">
                Autres noms et orthographes locales recensés
              </h3>
              <p className="text-sm text-[#1F312A] dark:text-[#E7E3D8] leading-relaxed">
                {selectedPlace.alternateNames.join(' · ')}
              </p>
            </div>
          )}

          {/* Nearby villages when available in local index */}
          {loadingPlace && (
            <div className="flex items-center gap-2 text-xs text-[#53635C] dark:text-[#9DB2A8]">
              <Loader2 className="w-4 h-4 animate-spin text-[#C5983D]" />
              <span>Recherche des localités voisines…</span>
            </div>
          )}

          {nearbyPlaces.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-display text-lg font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
                Localités voisines dans l’index GeoNames
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {nearbyPlaces.map((near) => (
                  <button
                    key={near.geonameId}
                    type="button"
                    onClick={() => void handleSelectPlace(near)}
                    className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] hover:border-[#C5983D] p-3 text-start transition-colors"
                  >
                    <div className="text-sm font-semibold text-[#0D3B2E] dark:text-[#F5EFE2] truncate">
                      {near.name}
                    </div>
                    <div className="text-[11px] text-[#53635C] dark:text-[#9DB2A8] truncate">
                      {near.featureLabelFr}
                      {near.admin1Name ? ` · ${near.admin1Name}` : ''}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Verified External Reference Links & Authenticity Notice */}
          <div className="pt-4 border-t border-[#EFE5D1] dark:border-[#1F352C] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#53635C] dark:text-[#9DB2A8]">
            <div className="space-y-1">
              <p className="font-medium text-[#0D3B2E] dark:text-[#E5C675]">
                Source authentique : {sourceLabelFr(selectedPlace.source)}
              </p>
              <p>
                Charte d’honnêteté Pulaagu : seules les données réellement présentes dans GeoNames sont affichées ; les informations manquantes ne sont jamais inventées.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {selectedPlace.geonamesUrl && (
                <a
                  href={selectedPlace.geonamesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#D4B059]/60 text-[#0D3B2E] dark:text-[#E5C675] hover:bg-[#FAF5EA] dark:hover:bg-[#142C24] font-semibold min-h-[38px]"
                >
                  <span>Fiche GeoNames</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              <a
                href={selectedPlace.osmUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#E6DFD1] dark:border-[#244237] text-[#3D4C46] dark:text-[#C5D6CE] hover:bg-[#FAF5EA] dark:hover:bg-[#142C24] font-semibold min-h-[38px]"
              >
                <span>Carte OpenStreetMap</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </article>
    );
  }

  // MAIN SEARCH & PROGRESSIVE WORLD LOCALITIES EXPLORER
  return (
    <section
      aria-label="Base mondiale GeoNames — Villes, villages et petites communautés"
      className="rounded-2xl overflow-hidden border border-[#DFC996] dark:border-[#2A4A3D] bg-white dark:bg-[#0E201A] shadow-sm"
    >
      {/* Emerald & Sahel Gold Illustrated Banner matching Pulaagu's permanent artistic direction */}
      <div className="relative overflow-hidden text-[#FAF5EA] p-5 sm:p-6 space-y-4 border-b border-[#D4B059]/40">
        <img
          src={djenneSahelImg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#06261C]/94 via-[#0D3B2E]/88 to-[#124536]/78"
        />
        <div className="relative z-10 flex flex-col md:flex-row md:items-start justify-between gap-3">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#E5C675]">
              <Globe className="w-4 h-4 shrink-0" />
              <span>
                {isFf
                  ? 'Gure e gure tokoose winndere fof'
                  : 'Villes, villages et petites communautés du monde'}
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF5EA]">
              {isFf ? 'Yiylo wuro maa e aduna fof' : 'Retrouvez votre village d’origine partout sur Terre'}
            </h2>
            <p className="text-xs sm:text-sm text-[#FAF5EA]/88 leading-relaxed">
              Aucun village n’est oublié : recherchez une grande ville, un village rural ou une petite communauté reculée dans le répertoire mondial GeoNames (fiches authentiques, accès libre et gratuit).
            </p>
          </div>

          {status && (
            <div className="rounded-xl bg-[#051F17]/75 border border-[#D4B059]/40 px-3.5 py-2.5 text-xs shrink-0 space-y-0.5 backdrop-blur-xs">
              <div className="font-semibold text-[#E5C675] tabular-nums">
                {formatNumberFr(status.totalLocalLocalities)} villes et villages prêts hors connexion
              </div>
              <div className="text-[#FAF5EA]/82">
                + recherche mondiale en direct
              </div>
            </div>
          )}
        </div>

        {/* Search bar + Country selector */}
        <div className="relative z-10 flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#E5C675] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tapez le nom d’un village ou d’une ville (ex. Thilogne, Goléré, Kidira, Labé, Kayes, Saint-Louis…)"
              aria-label="Rechercher une ville ou un village dans GeoNames"
              className="w-full ps-10 pe-10 py-2.5 rounded-xl bg-[#07261C]/90 border border-[#D4B059]/45 text-sm text-[#FAF5EA] placeholder:text-[#FAF5EA]/62 focus:outline-none focus:ring-2 focus:ring-[#E5C675] min-h-[46px] backdrop-blur-xs"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Effacer la recherche"
                className="absolute end-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#FAF5EA]/70 hover:text-[#FAF5EA]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
            aria-label="Filtrer par pays"
            className="sm:w-52 px-3.5 py-2.5 rounded-xl bg-[#07261C]/90 border border-[#D4B059]/45 text-sm text-[#FAF5EA] focus:outline-none focus:ring-2 focus:ring-[#E5C675] min-h-[46px] backdrop-blur-xs"
          >
            {COUNTRY_QUICK_FILTERS.map((c) => (
              <option key={c.code || 'all'} value={c.code} className="bg-[#06261C] text-[#FAF5EA]">
                {c.label}
              </option>
            ))}
          </select>
        </div>

        {/* Gentle example localities */}
        {!query.trim() && (
          <div className="relative z-10 flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[#FAF5EA]/82 me-1">Essayer :</span>
            {SUGGESTED_VILLAGES.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setQuery(sample)}
                className="px-2.5 py-1 rounded-lg bg-[#07261C]/85 border border-[#D4B059]/40 text-[#F4DA8E] hover:bg-[#D4B059] hover:text-[#06261C] transition-colors font-medium backdrop-blur-xs"
              >
                {sample}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results area */}
      <div className="p-5 sm:p-6 space-y-4">
        <SadelCinematic uiLanguage={uiLanguage} />
        {searching && (
          <div className="flex items-center gap-2.5 text-sm text-[#0D3B2E] dark:text-[#E5C675] py-3">
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
            <span>Recherche en cours dans la base mondiale GeoNames…</span>
          </div>
        )}

        {searchError && (
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 p-3.5 text-xs text-amber-900 dark:text-amber-200">
            {searchError}
          </div>
        )}

        {!searching && hasSearched && results.length === 0 && !searchError && (
          <div className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-5 text-sm text-[#3D4C46] dark:text-[#B4C8BF] space-y-1.5">
            <p className="font-semibold text-[#0D3B2E] dark:text-[#E5C675]">
              Aucune localité trouvée pour « {query.trim()} ».
            </p>
            <p className="text-xs">
              Essayez une orthographe locale proche (sans accent ou avec le filtre « Monde entier »). Pulaagu n’invente jamais une fiche inexistante.
            </p>
          </div>
        )}

        {results.length > 0 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#53635C] dark:text-[#9DB2A8]">
              <span>
                <strong className="text-[#0D3B2E] dark:text-[#E5C675] tabular-nums">
                  {results.length}
                </strong>{' '}
                localité(s) trouvée(s) — cliquez sur un lieu pour ouvrir sa fiche dynamique authentique
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {results.map((item) => {
                const subPath = [item.admin2Name, item.admin1Name, item.countryNameFr]
                  .filter(Boolean)
                  .join(' · ');
                return (
                  <button
                    key={`${item.source}-${item.geonameId}-${item.latitude}-${item.longitude}`}
                    type="button"
                    onClick={() => void handleSelectPlace(item)}
                    className="rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] hover:border-[#C5983D] p-4 text-start flex flex-col justify-between gap-2.5 transition-colors group"
                  >
                    <div className="space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-lg font-bold text-[#0D3B2E] dark:text-[#F5EFE2] group-hover:text-[#8C5B2B] dark:group-hover:text-[#E5C675] leading-snug">
                          {item.name}
                        </h3>
                        <span className="text-[11px] font-semibold text-[#8C5B2B] dark:text-[#E5C675] shrink-0">
                          {item.countryCode}
                        </span>
                      </div>
                      <p className="text-xs text-[#44544D] dark:text-[#B4C8BF] line-clamp-2">
                        {subPath || item.countryNameFr}
                      </p>
                      <p className="text-[11px] text-[#667870] dark:text-[#8BA398]">
                        {item.featureLabelFr}
                        {item.population !== null ? ` · ${formatNumberFr(item.population)} hab.` : ''}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#0D3B2E] dark:text-[#E5C675] pt-1 border-t border-[#E6DFD1]/80 dark:border-[#1F352C]">
                      <span>Ouvrir la fiche</span>
                      <span className="tabular-nums font-normal text-[#667870] dark:text-[#8BA398]">
                        {item.latitude.toFixed(2)}°, {item.longitude.toFixed(2)}°
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Imported packs transparency footer */}
        <div className="pt-2 border-t border-[#EFE5D1] dark:border-[#1F352C] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#53635C] dark:text-[#9DB2A8]">
          <span>
            Source :{' '}
            <a
              href="https://www.geonames.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-[#0D3B2E] dark:hover:text-[#E5C675]"
            >
              GeoNames.org
            </a>{' '}
            (licence libre CC BY 4.0) · Intégration progressive pays par pays + recherche mondiale en direct.
          </span>
          {status && status.importedPacks.length > 0 && (
            <span className="text-[#0D3B2E] dark:text-[#E5C675] font-medium">
              Packs locaux actifs :{' '}
              {status.importedPacks.map((p) => p.label).slice(0, 6).join(', ')}
              {status.importedPacks.length > 6 ? ` (+${status.importedPacks.length - 6})` : ''}
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
