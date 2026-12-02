import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Crown,
  Flag,
  Globe,
  KeyRound,
  Loader2,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Shield,
  Sliders,
  Sparkles,
  X,
} from 'lucide-react';
import { PULAAR_VARIANTS } from '../data/variants';
import type {
  AdminRuntimeConfig,
  AiPerformanceMode,
  AiReportStatus,
  CorpusEntry,
  PulaarVariantId,
  SolidarityProgramConfig,
} from '../types/pulaar';

interface OwnerAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminToken: string | null;
  ownerEmail: string | null;
  onAuthenticated: (token: string, ownerEmail: string) => void;
  onLoggedOut: () => void;
  onCorpusChanged?: () => void;
  onQuotaRefresh?: () => void;
}

interface BootstrapStatus {
  initialized: boolean;
  envPasscodeActive: boolean;
  ownerEmailMasked: string;
}

interface AdminOverviewData {
  appName: string;
  packageName: string;
  ownerEmail: string;
  uptimeSeconds: number;
  nodeEnv: string;
  services: {
    geminiConfigured: boolean;
    googlePlayConfigured: boolean;
    envPasscodeConfigured: boolean;
    storeProductSku: string;
    storeBasePlanId: string;
  };
  usage: {
    activeFreeUsersToday: number;
    exhaustedFreeUsersToday: number;
    totalActiveSecondsToday: number;
    dailyLimitSeconds: number;
  };
  subscriptions: {
    totalAccounts: number;
    activePremium: number;
    canceledOrInactive: number;
    byProvider: Record<string, number>;
  };
  reports: {
    total: number;
    open: number;
    resolved: number;
  };
  knowledge: {
    corpusTotal: number;
    corpusValidated: number;
    corpusPending: number;
    nativeVoicesTotal: number;
  };
  config: AdminRuntimeConfig;
}

interface AdminAiReport {
  reportId: string;
  createdAt: string;
  status: AiReportStatus;
  reason: string;
  messageId: string;
  messageExcerpt: string;
  promptExcerpt: string;
  details: string;
  variantId: string;
  uiLanguage: string;
  adminNote?: string;
  updatedAt?: string;
}

type AdminSection = 'overview' | 'reports' | 'settings' | 'knowledge';

const REASON_LABELS: Record<string, string> = {
  inappropriate: 'Contenu inapproprié',
  hate_or_harassment: 'Haine ou harcèlement',
  harmful_or_dangerous: 'Contenu dangereux',
  misinformation: 'Information inexacte',
  other: 'Autre problème',
};

const STATUS_LABELS: Record<AiReportStatus, string> = {
  received: 'Reçu',
  in_review: 'En cours',
  resolved: 'Traité',
  dismissed: 'Classé',
};

const QUOTA_PRESETS = [
  { label: '5 min', seconds: 300 },
  { label: '10 min', seconds: 600 },
  { label: '15 min', seconds: 900 },
  { label: '20 min (défaut)', seconds: 1200 },
  { label: '45 min', seconds: 2700 },
  { label: '60 min', seconds: 3600 },
] as const;

function formatQuotaDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs} s`;
  if (secs === 0) return `${mins} min`;
  return `${mins} min ${secs.toString().padStart(2, '0')} s`;
}

export const OwnerAdminModal: React.FC<OwnerAdminModalProps> = ({
  isOpen,
  onClose,
  adminToken,
  ownerEmail,
  onAuthenticated,
  onLoggedOut,
  onCorpusChanged,
  onQuotaRefresh,
}) => {
  const [bootstrapStatus, setBootstrapStatus] = useState<BootstrapStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);

  // Auth form state
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');

  // Dashboard state
  const [section, setSection] = useState<AdminSection>('overview');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [reports, setReports] = useState<AdminAiReport[]>([]);
  const [corpusEntries, setCorpusEntries] = useState<CorpusEntry[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Settings form state
  const [dailyFreeMinutes, setDailyFreeMinutes] = useState(5);
  const [dailyFreeSecondsRem, setDailyFreeSecondsRem] = useState(0);
  const [savingQuotaLimit, setSavingQuotaLimit] = useState(false);
  const [premiumMonthlyEur, setPremiumMonthlyEur] = useState(29.90);
  const [aiMode, setAiMode] = useState<AiPerformanceMode>('balanced');
  const [aiAddon, setAiAddon] = useState('');
  const [experimentalEnabled, setExperimentalEnabled] = useState(false);
  const [maintenanceNotice, setMaintenanceNotice] = useState('');
  const [solidarityPricing, setSolidarityPricing] = useState<SolidarityProgramConfig>({
    enabled: false,
    solidarityOffersPrepared: false,
    temporaryDiscountsPrepared: false,
    sponsorshipPrepared: false,
    associationPartnershipsPrepared: false,
    complimentaryAccessPrepared: false,
    noSensitiveDisclosureGuarantee: true,
    regionalTiers: [],
    ownerNotes: '',
  });
  const [savingSettings, setSavingSettings] = useState(false);

  // Report moderation notes
  const [reportNotes, setReportNotes] = useState<Record<string, string>>({});
  const [updatingReportId, setUpdatingReportId] = useState<string | null>(null);

  // Corpus enrichment form
  const [newVariantId, setNewVariantId] = useState<PulaarVariantId>('fuuta_tooro');
  const [newCategory, setNewCategory] = useState<'salutation' | 'conversation' | 'traduction' | 'education' | 'culture'>('culture');
  const [newSourceText, setNewSourceText] = useState('');
  const [newPulaarText, setNewPulaarText] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [savingCorpus, setSavingCorpus] = useState(false);
  const [validatingId, setValidatingId] = useState<string | null>(null);

  // Progressive GeoNames world localities importer state (0 EUR open data)
  const [geoStatus, setGeoStatus] = useState<{
    totalLocalLocalities: number;
    importedPacks: Array<{ packCode: string; label: string; localitiesCount: number; importedAt: string }>;
    officialGeoNamesApiConfigured: boolean;
  } | null>(null);
  const [importingPack, setImportingPack] = useState<string | null>(null);
  const [customGeoPackCode, setCustomGeoPackCode] = useState('');

  const authHeaders = useCallback(
    (): Record<string, string> => (adminToken ? { 'X-Pulaar-Admin': adminToken } : {}),
    [adminToken]
  );

  const loadBootstrapStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const resp = await fetch('/api/admin/bootstrap-status', {
        credentials: 'same-origin',
      });
      if (resp.ok) {
        const data = (await resp.json()) as BootstrapStatus;
        setBootstrapStatus(data);
      }
    } catch {
      // Ignore transient network errors
    } finally {
      setStatusLoading(false);
    }
  }, []);

  const loadDashboardData = useCallback(async () => {
    if (!adminToken) return;
    setDataLoading(true);
    setFeedback(null);
    try {
      const [ovResp, repResp, corpResp, geoResp] = await Promise.all([
        fetch('/api/admin/overview', { headers: authHeaders(), credentials: 'same-origin' }),
        fetch('/api/admin/reports', { headers: authHeaders(), credentials: 'same-origin' }),
        fetch('/api/admin/corpus', { headers: authHeaders(), credentials: 'same-origin' }),
        fetch('/api/geonames/status', { credentials: 'same-origin' }),
      ]);

      if (ovResp.status === 401) {
        onLoggedOut();
        return;
      }

      if (ovResp.ok) {
        const ov = (await ovResp.json()) as AdminOverviewData;
        setOverview(ov);
        const totalSec = Math.min(7200, Math.max(30, Math.round(ov.config.dailyFreeAiSeconds)));
        setDailyFreeMinutes(Math.floor(totalSec / 60));
        setDailyFreeSecondsRem(totalSec % 60);
        setPremiumMonthlyEur(ov.config.premiumMonthlyEur);
        setAiMode(ov.config.aiPerformanceMode);
        setAiAddon(ov.config.aiSystemDirectiveAddon);
        setExperimentalEnabled(ov.config.experimentalFeaturesEnabled);
        setMaintenanceNotice(ov.config.maintenanceNotice);
        if (ov.config.solidarityPricing) {
          setSolidarityPricing(ov.config.solidarityPricing);
        }
      }
      if (repResp.ok) {
        const repData = (await repResp.json()) as { reports: AdminAiReport[] };
        setReports(repData.reports || []);
      }
      if (corpResp.ok) {
        const corpData = (await corpResp.json()) as { entries: CorpusEntry[] };
        setCorpusEntries(corpData.entries || []);
      }
      if (geoResp.ok) {
        const geoData = await geoResp.json();
        setGeoStatus(geoData);
      }
    } catch {
      setFeedback({ type: 'error', text: 'Impossible de charger les données administrateur.' });
    } finally {
      setDataLoading(false);
    }
  }, [adminToken, authHeaders, onLoggedOut]);

  useEffect(() => {
    if (!isOpen) return;
    setAuthError('');
    setFeedback(null);
    if (adminToken) {
      void loadDashboardData();
    } else {
      void loadBootstrapStatus();
    }
  }, [isOpen, adminToken, loadBootstrapStatus, loadDashboardData]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authSubmitting) return;
    setAuthError('');

    const isBootstrap = bootstrapStatus && !bootstrapStatus.initialized && !bootstrapStatus.envPasscodeActive;
    if (isBootstrap) {
      if (passwordInput.length < 12) {
        setAuthError('Le mot de passe propriétaire doit contenir au moins 12 caractères.');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setAuthError('Les deux mots de passe ne correspondent pas.');
        return;
      }
    }

    setAuthSubmitting(true);
    try {
      const endpoint = isBootstrap ? '/api/admin/bootstrap' : '/api/admin/login';
      const resp = await fetch(endpoint, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          email: emailInput.trim(),
          password: passwordInput,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        ownerEmail?: string;
        error?: string;
      };
      if (!resp.ok || !data.ok || !data.token || !data.ownerEmail) {
        throw new Error(data.error || 'Authentification refusée.');
      }
      setPasswordInput('');
      setConfirmPasswordInput('');
      onAuthenticated(data.token, data.ownerEmail);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentification refusée.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          ...authHeaders(),
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
    } catch {
      // Clear local session regardless
    }
    onLoggedOut();
  };

  const computedTargetQuotaSeconds = Math.min(
    7200,
    Math.max(30, Math.round(Math.max(0, dailyFreeMinutes) * 60 + Math.max(0, Math.min(59, dailyFreeSecondsRem))))
  );

  const handleApplyQuotaLimit = async (targetSeconds: number, resetToDefault = false) => {
    if (savingQuotaLimit) return;
    setSavingQuotaLimit(true);
    setFeedback(null);
    try {
      const safeSeconds = resetToDefault
        ? 300
        : Math.min(7200, Math.max(30, Math.round(targetSeconds)));
      const resp = await fetch('/api/admin/quota-limit', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          ...authHeaders(),
        },
        body: JSON.stringify(
          resetToDefault ? { resetToDefault: true } : { dailyFreeAiSeconds: safeSeconds }
        ),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        dailyFreeAiSeconds?: number;
        previousDailyFreeAiSeconds?: number;
        config?: AdminRuntimeConfig;
        usage?: AdminOverviewData['usage'];
        error?: string;
      };
      if (!resp.ok || !data.ok || typeof data.dailyFreeAiSeconds !== 'number') {
        throw new Error(data.error || 'Impossible de mettre à jour la limite quotidienne.');
      }

      const applied = data.dailyFreeAiSeconds;
      setDailyFreeMinutes(Math.floor(applied / 60));
      setDailyFreeSecondsRem(applied % 60);
      setOverview((prev) =>
        prev
          ? {
              ...prev,
              config: data.config ?? { ...prev.config, dailyFreeAiSeconds: applied },
              usage: data.usage ?? { ...prev.usage, dailyLimitSeconds: applied },
            }
          : prev
      );
      const prevLabel =
        typeof data.previousDailyFreeAiSeconds === 'number'
          ? ` (précédemment ${formatQuotaDuration(data.previousDailyFreeAiSeconds)})`
          : '';
      setFeedback({
        type: 'success',
        text: `Limite quotidienne gratuite mise à jour en direct : ${formatQuotaDuration(applied)} / jour${prevLabel}. Appliquée immédiatement sans redémarrage.`,
      });
      onQuotaRefresh?.();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur lors de la mise à jour du quota.',
      });
    } finally {
      setSavingQuotaLimit(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingSettings) return;
    setSavingSettings(true);
    setFeedback(null);
    try {
      const resp = await fetch('/api/admin/settings', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          ...authHeaders(),
        },
        body: JSON.stringify({
          dailyFreeAiSeconds: computedTargetQuotaSeconds,
          premiumMonthlyEur: Number(premiumMonthlyEur),
          aiPerformanceMode: aiMode,
          aiSystemDirectiveAddon: aiAddon,
          experimentalFeaturesEnabled: experimentalEnabled,
          maintenanceNotice,
          solidarityPricing,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        config?: AdminRuntimeConfig;
        error?: string;
      };
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || 'Impossible d’enregistrer les paramètres.');
      }
      setFeedback({ type: 'success', text: 'Paramètres IA et offre enregistrés et appliqués en direct.' });
      onQuotaRefresh?.();
      void loadDashboardData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur lors de la sauvegarde.',
      });
    } finally {
      setSavingSettings(false);
    }
  };

  const handleUpdateReport = async (reportId: string, status: AiReportStatus) => {
    setUpdatingReportId(reportId);
    setFeedback(null);
    try {
      const resp = await fetch(`/api/admin/reports/${encodeURIComponent(reportId)}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          ...authHeaders(),
        },
        body: JSON.stringify({
          status,
          adminNote: reportNotes[reportId] ?? undefined,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        report?: AdminAiReport;
        error?: string;
      };
      if (!resp.ok || !data.ok || !data.report) {
        throw new Error(data.error || 'Échec de mise à jour du signalement.');
      }
      setReports((prev) => prev.map((r) => (r.reportId === reportId ? data.report! : r)));
      setFeedback({ type: 'success', text: `Signalement marqué « ${STATUS_LABELS[status]} ».` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur lors de la mise à jour.',
      });
    } finally {
      setUpdatingReportId(null);
    }
  };

  const handleAddOwnerCorpus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingCorpus) return;
    setSavingCorpus(true);
    setFeedback(null);
    try {
      const resp = await fetch('/api/admin/corpus', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
          ...authHeaders(),
        },
        body: JSON.stringify({
          variantId: newVariantId,
          sourceLanguage: 'fr',
          sourceText: newSourceText,
          pulaarText: newPulaarText,
          notes: newNotes,
          category: newCategory,
          autoValidate: true,
        }),
      });
      const data = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        entry?: CorpusEntry;
        error?: string;
      };
      if (!resp.ok || !data.ok || !data.entry) {
        throw new Error(data.error || 'Impossible d’ajouter cette connaissance.');
      }
      setCorpusEntries((prev) => [data.entry!, ...prev]);
      setNewSourceText('');
      setNewPulaarText('');
      setNewNotes('');
      setFeedback({
        type: 'success',
        text: 'Connaissance validée ajoutée au corpus Pulaagu et active dans les réponses IA.',
      });
      onCorpusChanged?.();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur lors de l’ajout au corpus.',
      });
    } finally {
      setSavingCorpus(false);
    }
  };

  const handleValidateCorpus = async (id: string) => {
    setValidatingId(id);
    setFeedback(null);
    try {
      const resp = await fetch(`/api/admin/corpus/${encodeURIComponent(id)}/validate`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
          ...authHeaders(),
        },
      });
      const data = (await resp.json().catch(() => ({}))) as {
        ok?: boolean;
        entry?: CorpusEntry;
        error?: string;
      };
      if (!resp.ok || !data.ok || !data.entry) {
        throw new Error(data.error || 'Validation impossible.');
      }
      setCorpusEntries((prev) => prev.map((c) => (c.id === id ? data.entry! : c)));
      setFeedback({ type: 'success', text: 'Contribution communautaire validée.' });
      onCorpusChanged?.();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erreur lors de la validation.',
      });
    } finally {
      setValidatingId(null);
    }
  };

  if (!isOpen) return null;

  const isFirstRunBootstrap =
    !adminToken &&
    bootstrapStatus !== null &&
    !bootstrapStatus.initialized &&
    !bootstrapStatus.envPasscodeActive;

  const pendingCorpusEntries = corpusEntries.filter((c) => c.status !== 'validated');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Espace Propriétaire & Administrateur Pulaagu"
      className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-xs"
    >
      <div className="w-full max-w-3xl max-h-[90dvh] flex flex-col rounded-2xl overflow-hidden bg-[#FAF7F0] dark:bg-[#0B1713] border border-[#D4B059]/45 shadow-2xl">
        {/* Emerald & Gold Header */}
        <div className="px-5 py-4 bg-[#0D3B2E] text-[#FAF7F0] border-b border-[#D4B059]/35 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#D4B059]/20 border border-[#D4B059]/45 text-[#EED285] flex items-center justify-center shrink-0">
              <Shield className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg font-semibold text-[#FAF7F0] truncate">
                Espace Propriétaire — Pulaagu
              </h2>
              <p className="text-[11px] text-[#EED285]/90 truncate">
                {adminToken && ownerEmail
                  ? `Connectée : ${ownerEmail} · Accès Premium illimité actif`
                  : 'Accès strictement privé et vérifié côté serveur'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {adminToken && (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/18 text-xs font-semibold text-[#FAF7F0] transition-colors min-h-[36px]"
              >
                <LogOut className="w-3.5 h-3.5 text-[#EED285]" />
                <span className="hidden sm:inline">Déconnexion</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer"
              className="p-2 rounded-xl text-[#FAF7F0]/80 hover:text-white hover:bg-white/10 min-h-[36px] min-w-[36px] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        {!adminToken ? (
          <div className="p-5 sm:p-7 overflow-y-auto">
            {statusLoading ? (
              <div className="py-10 flex items-center justify-center gap-2 text-sm text-[#0D3B2E] dark:text-[#EED285]">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Vérification sécurisée…</span>
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit} className="max-w-md mx-auto space-y-4">
                <div className="rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0D3B2E] dark:text-[#EED285]">
                    <KeyRound className="w-4 h-4 text-[#B45309] dark:text-[#D4B059]" />
                    <span>
                      {isFirstRunBootstrap
                        ? 'Initialisation unique de votre accès propriétaire'
                        : 'Authentification propriétaire'}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] dark:text-[#9EB3A9] leading-relaxed">
                    {isFirstRunBootstrap
                      ? `Définissez votre mot de passe propriétaire personnel (12 caractères min.) pour le compte autorisé (${bootstrapStatus?.ownerEmailMasked || 'propriétaire'}). Cette initialisation se verrouille définitivement après validation.`
                      : `Réservé exclusivement au propriétaire autorisé (${bootstrapStatus?.ownerEmailMasked || 'propriétaire'}). Aucun utilisateur ordinaire ne peut obtenir ces privilèges.`}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
                    Adresse e-mail propriétaire
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="username"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="votre-email@exemple.com"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#11221C] border border-[#DCD4C3] dark:border-[#263F35] text-[#182420] dark:text-[#F3EFE6] focus:outline-none focus:border-[#0D3B2E] dark:focus:border-[#D4B059]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
                    {isFirstRunBootstrap
                      ? 'Choisir votre mot de passe propriétaire (12 car. min.)'
                      : 'Mot de passe ou code administrateur'}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={isFirstRunBootstrap ? 12 : 1}
                    autoComplete={isFirstRunBootstrap ? 'new-password' : 'current-password'}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#11221C] border border-[#DCD4C3] dark:border-[#263F35] text-[#182420] dark:text-[#F3EFE6] focus:outline-none focus:border-[#0D3B2E] dark:focus:border-[#D4B059]"
                  />
                </div>

                {isFirstRunBootstrap && (
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
                      Confirmer le mot de passe propriétaire
                    </label>
                    <input
                      type="password"
                      required
                      minLength={12}
                      autoComplete="new-password"
                      value={confirmPasswordInput}
                      onChange={(e) => setConfirmPasswordInput(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#11221C] border border-[#DCD4C3] dark:border-[#263F35] text-[#182420] dark:text-[#F3EFE6] focus:outline-none focus:border-[#0D3B2E] dark:focus:border-[#D4B059]"
                    />
                  </div>
                )}

                {authError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-3.5 py-2.5 text-xs text-red-800 dark:text-red-200"
                  >
                    {authError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF7F0] dark:text-[#06261C] hover:bg-[#165341] dark:hover:bg-[#EED285] text-sm font-semibold min-h-[44px] disabled:opacity-50 transition-colors"
                >
                  {authSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Shield className="w-4 h-4" />
                  )}
                  <span>
                    {isFirstRunBootstrap
                      ? 'Activer mon accès propriétaire'
                      : 'Ouvrir l’espace propriétaire'}
                  </span>
                </button>
              </form>
            )}
          </div>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="px-4 py-2.5 bg-white dark:bg-[#10201B] border-b border-[#E7E1D4] dark:border-[#21362D] flex items-center justify-between gap-2 overflow-x-auto shrink-0">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    { id: 'overview', label: 'Statistiques', icon: <BarChart3 className="w-3.5 h-3.5" /> },
                    {
                      id: 'reports',
                      label: `Signalements${overview?.reports.open ? ` (${overview.reports.open})` : ''}`,
                      icon: <Flag className="w-3.5 h-3.5" />,
                    },
                    { id: 'settings', label: 'IA & Offres', icon: <Sliders className="w-3.5 h-3.5" /> },
                    { id: 'knowledge', label: 'Enrichir Pulaagu', icon: <BookOpen className="w-3.5 h-3.5" /> },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSection(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors min-h-[36px] ${
                      section === tab.id
                        ? 'bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF7F0] dark:text-[#06261C]'
                        : 'text-[#3D4C46] dark:text-[#C5D4CC] hover:bg-[#FAF7F0] dark:hover:bg-[#172B24]'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => void loadDashboardData()}
                disabled={dataLoading}
                aria-label="Actualiser"
                className="p-2 rounded-xl text-[#0D3B2E] dark:text-[#EED285] hover:bg-[#FAF7F0] dark:hover:bg-[#172B24] shrink-0"
              >
                <RefreshCw className={`w-4 h-4 ${dataLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {/* Dashboard Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
              {feedback && (
                <div
                  role="status"
                  className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold flex items-center gap-2 ${
                    feedback.type === 'success'
                      ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/45 text-[#065F46] dark:text-[#6EE7B7] border border-[#059669]/30'
                      : 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800'
                  }`}
                >
                  {feedback.type === 'success' && <Check className="w-4 h-4 shrink-0" />}
                  <span>{feedback.text}</span>
                </div>
              )}

              {/* Owner Unlimited Banner */}
              <div className="rounded-2xl bg-[#0D3B2E] text-[#FAF7F0] border border-[#D4B059]/45 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-xs">
                  <Crown className="w-4 h-4 text-[#EED285] shrink-0" />
                  <span>
                    <strong className="text-[#EED285]">Accès Propriétaire illimité actif</strong> : toutes les fonctionnalités de l’Accès Intégral Illimité Pulaagu sont débloquées gratuitement sans limite quotidienne de 20 minutes.
                  </span>
                </div>
              </div>

              {/* TAB 1: OVERVIEW & STATS */}
              {section === 'overview' && overview && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] p-3.5">
                      <div className="text-[11px] text-[#56655F] dark:text-[#9EB3A9]">
                        Utilisateurs gratuits (auj.)
                      </div>
                      <div className="mt-1 text-xl font-bold text-[#0D3B2E] dark:text-[#F3EFE6] tabular-nums">
                        {overview.usage.activeFreeUsersToday}
                      </div>
                      <div className="text-[11px] text-[#9A7426] dark:text-[#D4B059]">
                        {Math.round(overview.usage.totalActiveSecondsToday / 60)} min cumulées
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] p-3.5">
                      <div className="text-[11px] text-[#56655F] dark:text-[#9EB3A9]">
                        Abonnés Premium actifs
                      </div>
                      <div className="mt-1 text-xl font-bold text-[#0D3B2E] dark:text-[#F3EFE6] tabular-nums">
                        {overview.subscriptions.activePremium}
                      </div>
                      <div className="text-[11px] text-[#56655F] dark:text-[#9EB3A9]">
                        {overview.subscriptions.totalAccounts} comptes suivis
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] p-3.5">
                      <div className="text-[11px] text-[#56655F] dark:text-[#9EB3A9]">
                        Signalements IA ouverts
                      </div>
                      <div className="mt-1 text-xl font-bold text-[#0D3B2E] dark:text-[#F3EFE6] tabular-nums">
                        {overview.reports.open}
                      </div>
                      <div className="text-[11px] text-[#56655F] dark:text-[#9EB3A9]">
                        {overview.reports.total} au total
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] p-3.5">
                      <div className="text-[11px] text-[#56655F] dark:text-[#9EB3A9]">
                        Corpus & voix natives
                      </div>
                      <div className="mt-1 text-xl font-bold text-[#0D3B2E] dark:text-[#F3EFE6] tabular-nums">
                        {overview.knowledge.corpusValidated}
                      </div>
                      <div className="text-[11px] text-[#9A7426] dark:text-[#D4B059]">
                        {overview.knowledge.corpusPending} en attente · {overview.knowledge.nativeVoicesTotal} voix
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] p-4 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#0D3B2E] dark:text-[#EED285]">
                      <Activity className="w-4 h-4 text-[#B45309] dark:text-[#D4B059]" />
                      <span>État du serveur & conformité technique</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#3D4C46] dark:text-[#C5D4CC]">
                      <div>Application : <strong>{overview.appName}</strong> ({overview.packageName})</div>
                      <div>Abonnement Play : <strong>{overview.services.storeProductSku}</strong> / <strong>{overview.services.storeBasePlanId}</strong></div>
                      <div>Moteur IA serveur : <strong>{overview.services.geminiConfigured ? 'Connecté' : 'Clé manquante'}</strong></div>
                      <div>Google Play Billing serveur : <strong>{overview.services.googlePlayConfigured ? 'Configuré' : 'Service account à relier'}</strong></div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span>
                          Quota gratuit public :{' '}
                          <strong>{formatQuotaDuration(overview.config.dailyFreeAiSeconds)} / jour</strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => setSection('settings')}
                          className="text-[11px] font-semibold text-[#9A7426] dark:text-[#EED285] underline underline-offset-2 hover:opacity-80"
                        >
                          Ajuster en direct
                        </button>
                      </div>
                      <div>Mode performance IA : <strong>{overview.config.aiPerformanceMode}</strong></div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: AI REPORTS MODERATION */}
              {section === 'reports' && (
                <div className="space-y-3">
                  {reports.length === 0 ? (
                    <div className="rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] p-6 text-center text-xs text-[#56655F] dark:text-[#9EB3A9]">
                      Aucun signalement utilisateur enregistré pour le moment.
                    </div>
                  ) : (
                    reports.map((rep) => (
                      <div
                        key={rep.reportId}
                        className="rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] p-4 space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-lg bg-[#F6EFE0] dark:bg-[#D4B059]/20 text-[#7C5B16] dark:text-[#EED285] text-[11px] font-semibold">
                              {REASON_LABELS[rep.reason] || rep.reason}
                            </span>
                            <span className="text-[11px] font-semibold text-[#0D3B2E] dark:text-[#6EE7B7]">
                              {STATUS_LABELS[rep.status] || rep.status}
                            </span>
                          </div>
                          <span className="text-[11px] text-[#56655F] dark:text-[#9EB3A9]">
                            {new Date(rep.createdAt).toLocaleString('fr-FR')}
                          </span>
                        </div>

                        {rep.promptExcerpt && (
                          <div className="text-xs text-[#56655F] dark:text-[#9EB3A9]">
                            <strong>Question :</strong> {rep.promptExcerpt}
                          </div>
                        )}
                        <div className="rounded-xl bg-[#FAF7F0] dark:bg-[#0D1C17] border border-[#E7E1D4] dark:border-[#21362D] p-2.5 text-xs text-[#182420] dark:text-[#F3EFE6] whitespace-pre-wrap">
                          {rep.messageExcerpt}
                        </div>
                        {rep.details && (
                          <div className="text-xs text-[#7C5B16] dark:text-[#EED285]">
                            <strong>Précision utilisateur :</strong> {rep.details}
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row gap-2 pt-1">
                          <input
                            type="text"
                            value={reportNotes[rep.reportId] ?? rep.adminNote ?? ''}
                            onChange={(e) =>
                              setReportNotes((prev) => ({
                                ...prev,
                                [rep.reportId]: e.target.value,
                              }))
                            }
                            placeholder="Note de suivi propriétaire (facultatif)…"
                            className="flex-1 px-3 py-1.5 rounded-xl text-xs bg-[#FAF7F0] dark:bg-[#0D1C17] border border-[#DCD4C3] dark:border-[#263F35] text-[#182420] dark:text-[#F3EFE6]"
                          />
                          <div className="flex items-center gap-1.5 shrink-0">
                            {(['in_review', 'resolved', 'dismissed'] as const).map((st) => (
                              <button
                                key={st}
                                type="button"
                                disabled={updatingReportId === rep.reportId}
                                onClick={() => void handleUpdateReport(rep.reportId, st)}
                                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-colors ${
                                  rep.status === st
                                    ? 'bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF7F0] dark:text-[#06261C] border-[#0D3B2E] dark:border-[#D4B059]'
                                    : 'bg-white dark:bg-[#152923] text-[#0D3B2E] dark:text-[#EED285] border-[#DCD4C3] dark:border-[#263F35] hover:border-[#D4B059]'
                                }`}
                              >
                                {STATUS_LABELS[st]}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 3: AI PERFORMANCE & FREE/PREMIUM OFFER SETTINGS */}
              {section === 'settings' && (
                <form onSubmit={handleSaveSettings} className="space-y-4">
                  {/* Live Dynamic Daily Free Quota Control Panel (Zero-Restart) */}
                  <div className="rounded-2xl bg-white dark:bg-[#11221C] border border-[#D4B059]/45 p-4 space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#0D3B2E] dark:text-[#EED285]">
                        <Clock className="w-4 h-4 text-[#B45309] dark:text-[#D4B059]" />
                        <span>Quota quotidien IA gratuit (non-Premium · en direct)</span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#ECFDF5] dark:bg-[#064E3B]/50 border border-[#059669]/30 text-[11px] font-semibold text-[#065F46] dark:text-[#6EE7B7]">
                        Actif : {formatQuotaDuration(overview?.config.dailyFreeAiSeconds ?? 1200)} / jour · sans redémarrage
                      </span>
                    </div>

                    <p className="text-[11px] text-[#56655F] dark:text-[#9EB3A9] leading-relaxed">
                      Ajustez instantanément la durée quotidienne gratuite accordée en Découverte Gratuite (défaut : 20 minutes, réinitialisation automatique à minuit). Les modifications s’appliquent immédiatement au serveur sans redémarrage ; les abonnés Accès Intégral Illimité (29,90 € / mois) et le propriétaire restent illimités.
                    </p>

                    {/* Quick Presets */}
                    <div className="flex flex-wrap gap-1.5">
                      {QUOTA_PRESETS.map((preset) => {
                        const isSelected = computedTargetQuotaSeconds === preset.seconds;
                        const isLive = (overview?.config.dailyFreeAiSeconds ?? 1200) === preset.seconds;
                        return (
                          <button
                            key={preset.seconds}
                            type="button"
                            onClick={() => {
                              setDailyFreeMinutes(Math.floor(preset.seconds / 60));
                              setDailyFreeSecondsRem(preset.seconds % 60);
                            }}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-colors ${
                              isSelected
                                ? 'bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF7F0] dark:text-[#06261C] border-[#0D3B2E] dark:border-[#D4B059]'
                                : 'bg-[#FAF7F0] dark:bg-[#152923] text-[#182420] dark:text-[#F3EFE6] border-[#DCD4C3] dark:border-[#263F35] hover:border-[#D4B059]'
                            }`}
                          >
                            {preset.label}
                            {isLive ? ' •' : ''}
                          </button>
                        );
                      })}
                    </div>

                    {/* Interactive Slider + Exact Minutes & Seconds Controls */}
                    <div className="space-y-2.5 rounded-xl bg-[#FAF7F0] dark:bg-[#0D1C17] border border-[#E7E1D4] dark:border-[#21362D] p-3">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
                          Durée sélectionnée :{' '}
                          <span className="text-[#9A7426] dark:text-[#EED285] tabular-nums">
                            {formatQuotaDuration(computedTargetQuotaSeconds)} ({computedTargetQuotaSeconds} s)
                          </span>
                        </span>
                        {overview && (
                          <span className="text-[11px] text-[#56655F] dark:text-[#9EB3A9] tabular-nums">
                            Auj. : {overview.usage.activeFreeUsersToday} actif(s) · {overview.usage.exhaustedFreeUsersToday} épuisé(s)
                          </span>
                        )}
                      </div>

                      <input
                        type="range"
                        aria-label="Ajuster le quota quotidien gratuit en minutes"
                        min={1}
                        max={60}
                        step={1}
                        value={Math.min(60, Math.max(1, Math.round(computedTargetQuotaSeconds / 60)))}
                        onChange={(e) => {
                          setDailyFreeMinutes(Number(e.target.value));
                          setDailyFreeSecondsRem(0);
                        }}
                        className="w-full accent-[#0D3B2E] dark:accent-[#D4B059] cursor-pointer"
                      />

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="block text-[11px] font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
                            Minutes (0 à 120)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={120}
                            value={dailyFreeMinutes}
                            onChange={(e) => {
                              const parsed = Number(e.target.value);
                              setDailyFreeMinutes(
                                Number.isFinite(parsed) ? Math.min(120, Math.max(0, Math.floor(parsed))) : 0
                              );
                            }}
                            className="w-full px-3 py-1.5 rounded-xl text-sm bg-white dark:bg-[#11221C] border border-[#DCD4C3] dark:border-[#263F35] text-[#182420] dark:text-[#F3EFE6] tabular-nums"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[11px] font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
                            Secondes (0 à 59)
                          </label>
                          <input
                            type="number"
                            min={0}
                            max={59}
                            value={dailyFreeSecondsRem}
                            onChange={(e) => {
                              const parsed = Number(e.target.value);
                              setDailyFreeSecondsRem(
                                Number.isFinite(parsed) ? Math.min(59, Math.max(0, Math.floor(parsed))) : 0
                              );
                            }}
                            className="w-full px-3 py-1.5 rounded-xl text-sm bg-white dark:bg-[#11221C] border border-[#DCD4C3] dark:border-[#263F35] text-[#182420] dark:text-[#F3EFE6] tabular-nums"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          disabled={savingQuotaLimit}
                          onClick={() => void handleApplyQuotaLimit(computedTargetQuotaSeconds, false)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF7F0] dark:text-[#06261C] hover:bg-[#165341] dark:hover:bg-[#EED285] text-xs font-semibold min-h-[38px] disabled:opacity-50 transition-colors"
                        >
                          {savingQuotaLimit ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Check className="w-3.5 h-3.5" />
                          )}
                          <span>Appliquer immédiatement ({formatQuotaDuration(computedTargetQuotaSeconds)})</span>
                        </button>

                        <button
                          type="button"
                          disabled={
                            savingQuotaLimit ||
                            ((overview?.config.dailyFreeAiSeconds ?? 300) === 300 &&
                              computedTargetQuotaSeconds === 300)
                          }
                          onClick={() => void handleApplyQuotaLimit(300, true)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#152923] text-[#0D3B2E] dark:text-[#EED285] border border-[#DCD4C3] dark:border-[#263F35] hover:border-[#D4B059] text-xs font-semibold min-h-[38px] disabled:opacity-45 transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Rétablir 5 min</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] p-4 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#0D3B2E] dark:text-[#EED285]">
                      <Sparkles className="w-4 h-4 text-[#B45309] dark:text-[#D4B059]" />
                      <span>Optimisation et rapidité de l’intelligence artificielle</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'fast', label: 'Ultra-rapide', desc: 'Latence minimale pour réponses instantanées' },
                          { id: 'balanced', label: 'Équilibré (défaut)', desc: 'Rapide par défaut, approfondi sur demande' },
                          { id: 'high_quality', label: 'Qualité maximale', desc: 'Analyse linguistique et culturelle enrichie' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setAiMode(opt.id)}
                          className={`p-3 rounded-xl border text-left transition-colors ${
                            aiMode === opt.id
                              ? 'bg-[#0D3B2E] text-[#FAF7F0] border-[#D4B059]'
                              : 'bg-[#FAF7F0] dark:bg-[#152923] text-[#182420] dark:text-[#F3EFE6] border-[#E7E1D4] dark:border-[#21362D]'
                          }`}
                        >
                          <div className="text-xs font-semibold">{opt.label}</div>
                          <div className={`text-[11px] mt-0.5 ${aiMode === opt.id ? 'text-[#FAF7F0]/80' : 'text-[#56655F] dark:text-[#9EB3A9]'}`}>
                            {opt.desc}
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
                        Directives linguistiques & culturelles complémentaires (appliquées en direct à Pulaagu)
                      </label>
                      <textarea
                        rows={3}
                        maxLength={1200}
                        value={aiAddon}
                        onChange={(e) => setAiAddon(e.target.value)}
                        placeholder="Ex. : Mettre particulièrement l'accent sur les proverbes du Fuuta Tooro et rappeler la politesse traditionnelle Pulaagu…"
                        className="w-full px-3 py-2 rounded-xl text-xs bg-[#FAF7F0] dark:bg-[#0D1C17] border border-[#DCD4C3] dark:border-[#263F35] text-[#182420] dark:text-[#F3EFE6]"
                      />
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] p-4 space-y-3">
                    <div className="text-xs font-bold text-[#0D3B2E] dark:text-[#EED285]">
                      Paramètres Pulaar Premium & maintenance
                    </div>

                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
                        Tarif de référence Premium (€ / mois)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min={0.99}
                        max={99.99}
                        value={premiumMonthlyEur}
                        onChange={(e) => setPremiumMonthlyEur(Number(e.target.value) || 29.90)}
                        className="w-full sm:max-w-xs px-3 py-2 rounded-xl text-sm bg-[#FAF7F0] dark:bg-[#0D1C17] border border-[#DCD4C3] dark:border-[#263F35] text-[#182420] dark:text-[#F3EFE6]"
                      />
                      <p className="text-[11px] text-[#56655F] dark:text-[#9EB3A9]">
                        Identifiants Play conservés : <code>pulaar_premium</code> / <code>mensuel</code>.
                      </p>
                    </div>

                    <label className="flex items-center gap-2.5 text-xs text-[#0D3B2E] dark:text-[#F3EFE6] cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={experimentalEnabled}
                        onChange={(e) => setExperimentalEnabled(e.target.checked)}
                        className="rounded border-[#DCD4C3]"
                      />
                      <span>Activer le mode test des nouvelles fonctionnalités (réservé aux essais)</span>
                    </label>

                    <div className="space-y-1">
                      <label className="block text-xs font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
                        Note de maintenance interne (facultative)
                      </label>
                      <input
                        type="text"
                        maxLength={280}
                        value={maintenanceNotice}
                        onChange={(e) => setMaintenanceNotice(e.target.value)}
                        placeholder="Laisser vide en fonctionnement normal"
                        className="w-full px-3 py-2 rounded-xl text-xs bg-[#FAF7F0] dark:bg-[#0D1C17] border border-[#DCD4C3] dark:border-[#263F35] text-[#182420] dark:text-[#F3EFE6]"
                      />
                    </div>
                  </div>

                  {/* Flexible Equitable & Solidarity Pricing Preparation (INACTIVE BY DEFAULT) */}
                  <div className="rounded-2xl bg-white dark:bg-[#11221C] border border-[#D4B059]/45 dark:border-[#244237] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-bold text-[#0D3B2E] dark:text-[#EED285]">
                        Tarification équitable & solidaire (préparation sécurisée)
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border ${
                          solidarityPricing.enabled
                            ? 'bg-[#ECFDF5] text-[#065F46] border-[#059669]/30 dark:bg-[#064E3B] dark:text-[#A7F3D0]'
                            : 'bg-[#FAF5EA] text-[#7C5B16] border-[#D4B059]/45 dark:bg-[#172B24] dark:text-[#EED285]'
                        }`}
                      >
                        {solidarityPricing.enabled
                          ? 'Activé par la propriétaire'
                          : 'Brouillon inactif · 29,90 € / mois conservé'}
                      </span>
                    </div>

                    <p className="text-[11px] text-[#56655F] dark:text-[#9EB3A9] leading-relaxed">
                      Prépare l’adaptation future des tarifs selon le pouvoir d’achat par pays, les offres solidaires, réductions temporaires, partenariats associatifs et parrainages, dans le strict respect de Google Play Billing (Base Plans / Offers / Promo Codes). Aucune offre n’est activée sans votre validation explicite. Les outils essentiels d’accessibilité, communication et découvertes culturelles restent toujours gratuits sans exiger de justificatif médical ou financier.
                    </p>

                    <label className="flex items-center gap-2.5 text-xs font-semibold text-[#0D3B2E] dark:text-[#F3EFE6] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={solidarityPricing.enabled}
                        onChange={(e) =>
                          setSolidarityPricing((prev) => ({ ...prev, enabled: e.target.checked }))
                        }
                        className="rounded border-[#DCD4C3]"
                      />
                      <span>Autoriser l’activation des programmes solidaires préparés ci-dessous</span>
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#0D3B2E] dark:text-[#D9E4DE]">
                      {(
                        [
                          ['solidarityOffersPrepared', 'Abonnements solidaires (Play Offer)'],
                          ['temporaryDiscountsPrepared', 'Réductions & offres promotionnelles temporaires'],
                          ['sponsorshipPrepared', 'Parrainage solidaire'],
                          ['associationPartnershipsPrepared', 'Partenariats associations & structures sociales'],
                          ['complimentaryAccessPrepared', 'Accès offerts (sans divulgation médicale/financière)'],
                        ] as const
                      ).map(([key, label]) => (
                        <label
                          key={key}
                          className="flex items-center gap-2 p-2 rounded-xl bg-[#FAF7F0] dark:bg-[#0D1C17] border border-[#E7E1D4] dark:border-[#21362D] cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(solidarityPricing[key])}
                            onChange={(e) =>
                              setSolidarityPricing((prev) => ({
                                ...prev,
                                [key]: e.target.checked,
                              }))
                            }
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>

                    {solidarityPricing.regionalTiers.length > 0 && (
                      <div className="space-y-2 pt-1">
                        <div className="text-[11px] font-semibold text-[#0D3B2E] dark:text-[#EED285]">
                          Grilles régionales préparées (liées aux identifiants d’offres Google Play Console)
                        </div>
                        {solidarityPricing.regionalTiers.map((tier, idx) => (
                          <div
                            key={tier.id}
                            className="grid grid-cols-1 sm:grid-cols-4 gap-2 p-2.5 rounded-xl bg-[#FAF7F0] dark:bg-[#0D1C17] border border-[#E7E1D4] dark:border-[#21362D]"
                          >
                            <input
                              type="text"
                              value={tier.regionLabel}
                              onChange={(e) =>
                                setSolidarityPricing((prev) => ({
                                  ...prev,
                                  regionalTiers: prev.regionalTiers.map((t, i) =>
                                    i === idx ? { ...t, regionLabel: e.target.value } : t
                                  ),
                                }))
                              }
                              placeholder="Zone / Pays"
                              className="px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-[#11221C] border border-[#DCD4C3] dark:border-[#263F35]"
                            />
                            <input
                              type="text"
                              value={tier.countryCodes}
                              onChange={(e) =>
                                setSolidarityPricing((prev) => ({
                                  ...prev,
                                  regionalTiers: prev.regionalTiers.map((t, i) =>
                                    i === idx ? { ...t, countryCodes: e.target.value } : t
                                  ),
                                }))
                              }
                              placeholder="Codes pays (SN, ML…)"
                              className="px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-[#11221C] border border-[#DCD4C3] dark:border-[#263F35]"
                            />
                            <input
                              type="text"
                              value={tier.playOfferId}
                              onChange={(e) =>
                                setSolidarityPricing((prev) => ({
                                  ...prev,
                                  regionalTiers: prev.regionalTiers.map((t, i) =>
                                    i === idx ? { ...t, playOfferId: e.target.value } : t
                                  ),
                                }))
                              }
                              placeholder="Google Play offerId"
                              className="px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-[#11221C] border border-[#DCD4C3] dark:border-[#263F35]"
                            />
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                min={0}
                                step="0.01"
                                value={tier.targetMonthlyAmount}
                                onChange={(e) =>
                                  setSolidarityPricing((prev) => ({
                                    ...prev,
                                    regionalTiers: prev.regionalTiers.map((t, i) =>
                                      i === idx
                                        ? { ...t, targetMonthlyAmount: Number(e.target.value) || 0 }
                                        : t
                                    ),
                                  }))
                                }
                                placeholder="Tarif"
                                className="w-full px-2.5 py-1.5 rounded-lg text-xs bg-white dark:bg-[#11221C] border border-[#DCD4C3] dark:border-[#263F35] tabular-nums"
                              />
                              <span className="text-[11px] font-bold text-[#0D3B2E] dark:text-[#EED285]">
                                {tier.currency}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF7F0] dark:text-[#06261C] hover:bg-[#165341] dark:hover:bg-[#EED285] text-xs font-semibold min-h-[42px] disabled:opacity-50"
                  >
                    {savingSettings ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                    <span>Enregistrer tous les réglages</span>
                  </button>
                </form>
              )}

              {/* TAB 4: ENRICH LINGUISTIC & CULTURAL KNOWLEDGE */}
              {section === 'knowledge' && (
                <div className="space-y-4">
                  <form
                    onSubmit={handleAddOwnerCorpus}
                    className="rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] p-4 space-y-3"
                  >
                    <div className="flex items-center gap-2 text-xs font-bold text-[#0D3B2E] dark:text-[#EED285]">
                      <Plus className="w-4 h-4 text-[#B45309] dark:text-[#D4B059]" />
                      <span>Ajouter une connaissance Pulaar validée immédiatement</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <select
                        value={newVariantId}
                        onChange={(e) => setNewVariantId(e.target.value as PulaarVariantId)}
                        className="px-3 py-2 rounded-xl text-xs bg-[#FAF7F0] dark:bg-[#0D1C17] border border-[#DCD4C3] dark:border-[#263F35] text-[#182420] dark:text-[#F3EFE6]"
                      >
                        {PULAAR_VARIANTS.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.nameFr}
                          </option>
                        ))}
                      </select>

                      <select
                        value={newCategory}
                        onChange={(e) =>
                          setNewCategory(
                            e.target.value as
                              | 'salutation'
                              | 'conversation'
                              | 'traduction'
                              | 'education'
                              | 'culture'
                          )
                        }
                        className="px-3 py-2 rounded-xl text-xs bg-[#FAF7F0] dark:bg-[#0D1C17] border border-[#DCD4C3] dark:border-[#263F35] text-[#182420] dark:text-[#F3EFE6]"
                      >
                        <option value="culture">Culture & Patrimoine</option>
                        <option value="salutation">Salutations</option>
                        <option value="conversation">Conversation</option>
                        <option value="traduction">Traduction</option>
                        <option value="education">Éducation</option>
                      </select>
                    </div>

                    <input
                      type="text"
                      required
                      value={newSourceText}
                      onChange={(e) => setNewSourceText(e.target.value)}
                      placeholder="Expression en français (ex. : La patience mène à la réussite)"
                      className="w-full px-3 py-2 rounded-xl text-xs bg-[#FAF7F0] dark:bg-[#0D1C17] border border-[#DCD4C3] dark:border-[#263F35] text-[#182420] dark:text-[#F3EFE6]"
                    />

                    <input
                      type="text"
                      required
                      value={newPulaarText}
                      onChange={(e) => setNewPulaarText(e.target.value)}
                      placeholder="Expression exacte en Pulaar (ɓ, ɗ, ŋ, ɲ, ñ, ƴ)"
                      className="w-full px-3 py-2 rounded-xl text-xs bg-[#FAF7F0] dark:bg-[#0D1C17] border border-[#DCD4C3] dark:border-[#263F35] text-[#182420] dark:text-[#F3EFE6]"
                    />

                    <input
                      type="text"
                      value={newNotes}
                      onChange={(e) => setNewNotes(e.target.value)}
                      placeholder="Note culturelle, contexte ou nuance régionale (facultatif)"
                      className="w-full px-3 py-2 rounded-xl text-xs bg-[#FAF7F0] dark:bg-[#0D1C17] border border-[#DCD4C3] dark:border-[#263F35] text-[#182420] dark:text-[#F3EFE6]"
                    />

                    <button
                      type="submit"
                      disabled={savingCorpus}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF7F0] dark:text-[#06261C] text-xs font-semibold min-h-[38px] disabled:opacity-50"
                    >
                      {savingCorpus ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      )}
                      <span>Ajouter et valider immédiatement</span>
                    </button>
                  </form>

                  {pendingCorpusEntries.length > 0 && (
                    <div className="rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] p-4 space-y-2.5">
                      <div className="text-xs font-bold text-[#0D3B2E] dark:text-[#EED285]">
                        Contributions communautaires en attente ({pendingCorpusEntries.length})
                      </div>
                      {pendingCorpusEntries.slice(0, 15).map((entry) => (
                        <div
                          key={entry.id}
                          className="rounded-xl bg-[#FAF7F0] dark:bg-[#0D1C17] border border-[#E7E1D4] dark:border-[#21362D] p-3 flex flex-wrap items-center justify-between gap-2"
                        >
                          <div className="min-w-0 flex-1 space-y-0.5 text-xs">
                            <div className="font-semibold text-[#0D3B2E] dark:text-[#EED285]">
                              {entry.pulaarText}
                            </div>
                            <div className="text-[#3D4C46] dark:text-[#C5D4CC]">
                              {entry.sourceText}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={validatingId === entry.id}
                            onClick={() => void handleValidateCorpus(entry.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF7F0] dark:text-[#06261C] text-[11px] font-semibold shrink-0"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Valider</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  {/* Progressive GeoNames World Localities Importer (0 EUR — CC BY 4.0) */}
                  <div className="rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#0D3B2E] dark:text-[#EED285]">
                        <Globe className="w-4 h-4 text-[#B45309] dark:text-[#D4B059]" />
                        <span>Base mondiale GeoNames — Import progressif par pays (0 €)</span>
                      </div>
                      {geoStatus && (
                        <span className="text-[11px] font-semibold text-[#0D3B2E] dark:text-[#6EE7B7] tabular-nums">
                          {geoStatus.totalLocalLocalities.toLocaleString('fr-FR')} localités locales
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#53635C] dark:text-[#9AB0A6] leading-relaxed">
                      Importe gratuitement les villes, villages et petites communautés depuis les archives officielles GeoNames (CC BY 4.0, sans frais supplémentaires). La recherche mondiale reste déjà active en direct pour les 5,2 millions de localités.
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {[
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
                        { code: 'cities500', label: 'Villes du monde (500+)' },
                      ].map((pack) => {
                        const already = geoStatus?.importedPacks?.some(
                          (p) => p.packCode.toUpperCase() === pack.code.toUpperCase()
                        );
                        return (
                          <button
                            key={pack.code}
                            type="button"
                            disabled={importingPack !== null}
                            onClick={async () => {
                              if (!adminToken || importingPack) return;
                              setImportingPack(pack.code);
                              setFeedback(null);
                              try {
                                const r = await fetch('/api/admin/geonames/import', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json', ...authHeaders() },
                                  credentials: 'same-origin',
                                  body: JSON.stringify({ packCode: pack.code }),
                                });
                                const d = await r.json();
                                if (!r.ok) {
                                  setFeedback({ type: 'error', text: d?.error || 'Import GeoNames échoué.' });
                                } else {
                                  if (d?.status) setGeoStatus(d.status);
                                  setFeedback({
                                    type: 'success',
                                    text: `Pack GeoNames « ${d.label} » importé : ${Number(d.importedCount || 0).toLocaleString('fr-FR')} localités indexées.`,
                                  });
                                }
                              } catch {
                                setFeedback({ type: 'error', text: 'Erreur réseau lors de l’import GeoNames.' });
                              } finally {
                                setImportingPack(null);
                              }
                            }}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-colors disabled:opacity-50 ${
                              already
                                ? 'bg-[#E6F4EC] dark:bg-[#143629] border-[#0D3B2E]/30 dark:border-[#6EE7B7]/40 text-[#0D3B2E] dark:text-[#6EE7B7]'
                                : 'bg-[#FAF7F0] dark:bg-[#0D1C17] border-[#DCD4C3] dark:border-[#263F35] text-[#182420] dark:text-[#F3EFE6] hover:border-[#D4B059]'
                            }`}
                          >
                            {importingPack === pack.code ? 'Import…' : `${already ? '✓ ' : '+ '}${pack.label}`}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="text"
                        value={customGeoPackCode}
                        onChange={(e) => setCustomGeoPackCode(e.target.value.toUpperCase().slice(0, 10))}
                        placeholder="Autre code ISO pays (ex. DZ, CD, KE, JP, BR…)"
                        className="flex-1 px-3 py-2 rounded-xl text-xs bg-[#FAF7F0] dark:bg-[#0D1C17] border border-[#DCD4C3] dark:border-[#263F35] text-[#182420] dark:text-[#F3EFE6]"
                      />
                      <button
                        type="button"
                        disabled={importingPack !== null || !customGeoPackCode.trim()}
                        onClick={async () => {
                          const code = customGeoPackCode.trim();
                          if (!adminToken || !code || importingPack) return;
                          setImportingPack(code);
                          setFeedback(null);
                          try {
                            const r = await fetch('/api/admin/geonames/import', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json', ...authHeaders() },
                              credentials: 'same-origin',
                              body: JSON.stringify({ packCode: code }),
                            });
                            const d = await r.json();
                            if (!r.ok) {
                              setFeedback({ type: 'error', text: d?.error || 'Code pays invalide ou indisponible.' });
                            } else {
                              if (d?.status) setGeoStatus(d.status);
                              setCustomGeoPackCode('');
                              setFeedback({
                                type: 'success',
                                text: `Pack GeoNames « ${d.label} » importé : ${Number(d.importedCount || 0).toLocaleString('fr-FR')} localités indexées.`,
                              });
                            }
                          } catch {
                            setFeedback({ type: 'error', text: 'Erreur réseau lors de l’import GeoNames.' });
                          } finally {
                            setImportingPack(null);
                          }
                        }}
                        className="px-3 py-2 rounded-xl bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF7F0] dark:text-[#06261C] text-xs font-semibold min-h-[36px] disabled:opacity-50"
                      >
                        {importingPack && importingPack === customGeoPackCode.trim() ? 'Import…' : 'Importer'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
