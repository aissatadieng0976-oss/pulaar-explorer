export type UILanguage = 'fr' | 'ff' | 'en' | 'ar' | 'zh' | 'ru';

export type ResponseLanguage = 'ff' | 'fr' | 'en' | 'ar' | 'zh' | 'ru';

export type ActiveTab =
  | 'home'
  | 'chat'
  | 'translate'
  | 'converter'
  | 'vision'
  | 'learn'
  | 'culture'
  | 'open_letter'
  | 'encyclopedia'
  | 'museum'
  | 'tools'
  | 'corpus'
  | 'favorites'
  | 'accessibility'
  | 'subscriptions';

export type SubscriptionPlanId = 'integral' | 'free' | 'standard' | 'premium';

export type SubscriptionTierId = 'free' | 'standard' | 'premium';

export type BillingCycle = 'monthly' | 'annual';

export type BillingPlatform = 'web' | 'android_app' | 'ios_app';

export type RenewalMode = 'auto' | 'manual';

export type PaymentMethodId =
  | 'paypal'
  | 'visa_mastercard'
  | 'wave'
  | 'orange_money'
  | 'mtn_momo'
  | 'mpesa'
  | 'mru_mobile'
  | 'moov_money'
  | 'airtel_money'
  | 'google_play'
  | 'apple_storekit';

export type PaymentProviderId =
  | 'paypal'
  | 'mollie_cards'
  | 'pawapay'
  | 'cinetpay'
  | 'mru_gateway'
  | 'google_play'
  | 'apple_storekit';

export interface SubscriptionPlan {
  id: SubscriptionPlanId;
  tier?: SubscriptionTierId;
  nameFr: string;
  nameFf: string;
  mottoFr: string;
  mottoFf: string;
  commitmentFr: string;
  commitmentFf: string;
  monthlyPriceEur: number;
  monthlyCents: number;
  annualPriceEur?: number;
  africaMonthlyFcfa?: number;
  africaAnnualFcfa?: number;
  googlePlaySkuMonthly?: string;
  googlePlaySkuAnnual?: string;
  badgeFr?: string;
  badgeFf?: string;
  featuresFr: string[];
  featuresFf: string[];
}

export interface ProviderReadiness {
  id: PaymentProviderId;
  label: string;
  configured: boolean;
  mode: 'sandbox' | 'live' | 'unconfigured';
  webhookConfigured: boolean;
}

export interface BillingConfigStatus {
  referenceCurrency: 'EUR';
  referenceMonthlyEur: number;
  referenceMonthlyCents: number;
  storeProductSku: string;
  storeBasePlanId: string;
  googlePlayManageUrl: string;
  enforceEntitlements: boolean;
  detectedCountryCode: string;
  providers: Record<PaymentProviderId, ProviderReadiness>;
}

export interface BillingCheckoutResponse {
  ready: boolean;
  simulated: false;
  planId: SubscriptionPlanId;
  billingCycle?: BillingCycle;
  paymentMethodId: PaymentMethodId;
  providerId: PaymentProviderId;
  countryCode: string;
  renewalMode: RenewalMode;
  amountEur: number;
  localCurrency: string;
  estimatedLocalDisplay: string;
  checkoutUrl?: string;
  referenceId?: string;
  message: string;
}

export interface SubscriptionEntitlements {
  planId: SubscriptionPlanId | 'none';
  active: boolean;
  aiChat: boolean;
  translate: boolean;
  voiceInterpreter: boolean;
  advancedVoiceChat: boolean;
  personalizedLearning: boolean;
  dictionary: boolean;
  culturalHeritage: boolean;
  variants: boolean;
  imageRecognition: boolean;
  accessibility: boolean;
  futureImprovements: boolean;
}

export interface VerifiedSubscriptionView {
  planId: SubscriptionPlanId | 'none';
  billingCycle: BillingCycle | null;
  status: 'inactive' | 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete' | 'unpaid';
  provider: PaymentProviderId | null;
  paymentMethodId: PaymentMethodId | null;
  renewalMode: RenewalMode | null;
  countryCode: string | null;
  currency: string;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  canManualRenew: boolean;
  syncedPlatforms: ('web' | 'android' | 'ios')[];
  entitlements: SubscriptionEntitlements;
  verifiedByProvider: boolean;
}

export type PulaarVariantId =
  | 'fuuta_tooro'
  | 'fouta_djalon'
  | 'mali'
  | 'niger'
  | 'cameroun'
  | 'nigeria'
  | 'tchad'
  | 'autres';

export interface PulaarVariant {
  id: PulaarVariantId;
  nameFr: string;
  nameFf: string;
  regionFr: string;
  regionFf: string;
  sampleGreeting: string;
  sampleGreetingFr: string;
  orthographyNoteFr: string;
  orthographyNoteFf: string;
}

export type TranslationLanguage = 'pulaar' | 'fr' | 'en' | 'ar' | 'zh' | 'ru';

export interface CorpusEntry {
  id: string;
  variantId: PulaarVariantId;
  sourceLanguage: 'fr' | 'en' | 'ar';
  sourceText: string;
  pulaarText: string;
  notes: string;
  category: 'salutation' | 'conversation' | 'traduction' | 'education' | 'culture';
  contributorName: string;
  contributorRegion: string;
  status: 'validated' | 'pending_review';
  validationsCount: number;
  createdAt: string;
}

export interface NativeVoiceMeta {
  id: string;
  variantId: PulaarVariantId;
  phraseText: string;
  speakerName: string;
  speakerRegion: string;
  validated: boolean;
  validationsCount: number;
  createdAt: string;
}

export type MessageFeedback = 'up' | 'down';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  variantId: PulaarVariantId;
  responseLanguage?: ResponseLanguage;
  createdAt: string;
  matchedCorpusCount?: number;
  matchedCorpusIds?: string[];
  hasNativeVoice?: boolean;
  uncertaintyNotice?: boolean;
  feedback?: MessageFeedback;
  error?: boolean;
  streaming?: boolean;
}

export interface Conversation {
  id: string;
  title: string;
  variantId: PulaarVariantId;
  messages: ChatMessage[];
  updatedAt: string;
  createdAt: string;
}

export interface TranslationResult {
  translation: string;
  confidenceLevel: 'verified_corpus' | 'probable' | 'uncertain';
  notes: string;
  alternatives: string[];
  dialectWarning: string;
  matchedCorpusEntries: CorpusEntry[];
}

export type SignLanguageId =
  | 'lsf'
  | 'lss'
  | 'lsg'
  | 'lsm'
  | 'lsn'
  | 'lsc'
  | 'nsl'
  | 'lst'
  | 'sasl'
  | 'ksl';

export type SignCoverageLevel = 'validated_core' | 'partial_community' | 'reference_only';

export type SignHandshape =
  | 'open_flat'
  | 'open_spread'
  | 'fist'
  | 'point'
  | 'thumb_up'
  | 'cupped'
  | 'pinch';

export type SignFacialExpression = 'neutral' | 'warm_smile' | 'question' | 'affirm' | 'negate' | 'urgent';

export interface SignKeyframe {
  /** Right hand target position in avatar SVG space (viewBox 0 0 260 280) */
  rx: number;
  ry: number;
  rShape: SignHandshape;
  /** Left hand target position in avatar SVG space */
  lx: number;
  ly: number;
  lShape: SignHandshape;
  /** Subtle head tilt / nod / shake */
  headTilt?: number;
  headShiftX?: number;
  headShiftY?: number;
  expression: SignFacialExpression;
  captionFr: string;
  captionFf: string;
}

export interface ValidatedSignEntry {
  id: string;
  languageId: SignLanguageId;
  gloss: string;
  frLabel: string;
  pulaarLabel: string;
  keywords: string[];
  category: 'salutation' | 'politesse' | 'besoin' | 'famille' | 'reponse';
  validationNoteFr: string;
  validationNoteFf: string;
  handshapeDescFr: string;
  locationDescFr: string;
  movementDescFr: string;
  expressionDescFr: string;
  durationMs: number;
  motionArrow?: { x1: number; y1: number; x2: number; y2: number };
  keyframes: SignKeyframe[];
}

export interface SignLanguageProfile {
  id: SignLanguageId;
  code: string;
  regionGroup: 'francophonie' | 'afrique';
  nameFr: string;
  nameFf: string;
  countriesFr: string;
  countriesFf: string;
  communitiesFr: string;
  communitiesFf: string;
  coverage: SignCoverageLevel;
  avatarSupported: boolean;
  honestyNoteFr: string;
  honestyNoteFf: string;
}

export type SignVideoCategory = 'salutation' | 'politesse' | 'besoin' | 'famille' | 'reponse';

export interface SignVideoItem {
  id: string;
  languageId: SignLanguageId;
  titleFr: string;
  titleFf: string;
  gloss: string;
  category: SignVideoCategory;
  durationSec: number;
  /** Optional hosted MP4/WebM or local Blob URL filmed by a deaf native signer */
  videoUrl?: string;
  posterUrl?: string;
  /** Linked validated gesture in VALIDATED_SIGNS for step-by-step interactive demonstration */
  linkedSignId?: string;
  signerCreditFr: string;
  signerCreditFf: string;
  descriptionFr: string;
  descriptionFf: string;
  validationStatus: 'validated' | 'community_review';
  regionTagFr?: string;
  regionTagFf?: string;
  /** True when recorded locally in this browser session */
  isLocalRecording?: boolean;
}

export type TtsVoiceProfileId = 'Charon';

export interface TtsVoiceProfile {
  id: TtsVoiceProfileId;
  label: string;
  toneFr: string;
  toneFf: string;
  descriptionFr: string;
  descriptionFf: string;
  previewFr: string;
  previewFf: string;
  previewEn: string;
}

export type TtsVoicePresetId = 'homme';

export interface TtsVoicePreset {
  id: TtsVoicePresetId;
  voiceName: TtsVoiceProfileId;
  labelFr: string;
  labelFf: string;
  subtitleFr: string;
  subtitleFf: string;
  descriptionFr: string;
  descriptionFf: string;
  previewFr: string;
  previewFf: string;
  previewEn: string;
}

export type FavoriteItemType = 'corpus' | 'culture';

export interface FavoriteItem {
  id: string;
  itemId: string;
  type: FavoriteItemType;
  pulaarText: string;
  secondaryText: string;
  titlePulaar?: string;
  titleFr?: string;
  notes?: string;
  commentaryFr?: string;
  commentaryFf?: string;
  metaLabelFr: string;
  metaLabelFf: string;
  variantId?: PulaarVariantId;
  category?: string;
  savedAt: string;
}

export interface ImageVocabularyItem {
  pulaar: string;
  french: string;
  note?: string;
}

export interface ImageRecognitionResult {
  titlePulaar: string;
  titleFr: string;
  descriptionPulaar: string;
  descriptionFr: string;
  vocabulary: ImageVocabularyItem[];
  confidenceLevel: 'high' | 'moderate' | 'uncertain';
  confidenceNoteFr: string;
  confidenceNoteFf: string;
  variantId: PulaarVariantId;
}

export interface AiQuotaStatus {
  isPremium: boolean;
  isOwner?: boolean;
  limitSeconds: number;
  usedSeconds: number;
  remainingSeconds: number | null;
  exhausted: boolean;
  localDate: string;
  timezone: string;
  resetAtIso: string;
}

export type AiReportReason =
  | 'inappropriate'
  | 'hate_or_harassment'
  | 'harmful_or_dangerous'
  | 'misinformation'
  | 'other';

export type AiReportStatus = 'received' | 'in_review' | 'resolved' | 'dismissed';

export type AiPerformanceMode = 'fast' | 'balanced' | 'high_quality';

export interface RegionalPricingTier {
  id: string;
  regionLabel: string;
  countryCodes: string;
  currency: string;
  targetMonthlyAmount: number;
  playOfferId: string;
  active: boolean;
}

export interface SolidarityProgramConfig {
  /** Strictly false by default: never modifies live 29.90 EUR pricing or activates offers without explicit owner authorization */
  enabled: boolean;
  solidarityOffersPrepared: boolean;
  temporaryDiscountsPrepared: boolean;
  sponsorshipPrepared: boolean;
  associationPartnershipsPrepared: boolean;
  complimentaryAccessPrepared: boolean;
  noSensitiveDisclosureGuarantee: true;
  regionalTiers: RegionalPricingTier[];
  ownerNotes: string;
}

export interface AdminRuntimeConfig {
  dailyFreeAiSeconds: number;
  premiumMonthlyEur: number;
  aiPerformanceMode: AiPerformanceMode;
  aiSystemDirectiveAddon: string;
  experimentalFeaturesEnabled: boolean;
  maintenanceNotice: string;
  solidarityPricing?: SolidarityProgramConfig;
  updatedAt: string;
}




