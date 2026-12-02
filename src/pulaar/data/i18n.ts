import { UILanguage } from '../types/pulaar';
import {
  AR_OVERRIDES,
  EN_OVERRIDES,
  RU_OVERRIDES,
  ZH_OVERRIDES,
} from './i18nLocales';

export interface UIStringsMap {
  appTitle: string;
  appSubtitle: string;
  navChat: string;
  navTranslate: string;
  navVision: string;
  navLearn: string;
  navCulture: string;
  navCorpus: string;
  navFavorites: string;
  navAccessibility: string;
  navSubscriptions: string;
  subTitle: string;
  subSubtitle: string;
  subMonthlyBtn: string;
  subAnnualBtn: string;
  subAnnualSavingsBadge: string;
  subChooseBtn: string;
  subSelectedBtn: string;
  subFreeLabel: string;
  subPerMonth: string;
  subPerYear: string;
  subSavingsSummary: (savings: string, yearlyMonthly: string, percent: number) => string;
  subEquivalentMonth: (monthly: string) => string;
  subRecommendedLabel: string;
  subSecureNoticeTitle: string;
  subSecureNoticeBody: string;
  subPreviewTitle: string;
  subPreviewSelectedCycle: string;
  subPreviewAmount: string;
  subPreviewClose: string;
  subStripeProceedBtn: string;
  subStripePortalBtn: string;
  subStripeCancelBtn: string;
  subStripeResumeBtn: string;
  subStripeActiveLabel: string;
  subStripeCancelScheduled: string;
  subStripeTestModeTag: string;
  subStripeCheckoutCanceled: string;
  subStripeVerifying: string;
  newChat: string;
  historyTitle: string;
  noHistory: string;
  deleteThread: string;
  convMenuAria: string;
  exportTxtLabel: string;
  exportPdfLabel: string;
  exportPdfGenerating: string;
  exportEmptyHint: string;
  exportSuccessTxt: string;
  exportSuccessPdf: string;
  exportError: string;
  variantLabel: string;
  responseLangLabel: string;
  responseLangPulaar: string;
  responseLangFrench: string;
  responseLangEnglish: string;
  continuousModeTitle: string;
  continuousModeStart: string;
  continuousModeStop: string;
  continuousListening: string;
  continuousTranscribing: string;
  continuousThinking: string;
  continuousSpeaking: string;
  continuousSendNow: string;
  micPermissionGranted: string;
  micPermissionDenied: string;
  micPermissionPrompt: string;
  micInsecureContext: string;
  micNotFound: string;
  micBusyError: string;
  micPromptTitle: string;
  micPromptBody: string;
  micPromptAllowBtn: string;
  micPromptCancelBtn: string;
  micDeniedHelp: string;
  micRetryBtn: string;
  micTestBtn: string;
  micOpenInNewTab: string;
  micIframeBlocked: string;
  micUnsupportedBrowser: string;
  micTranscriptExperimental: string;
  micStateReady: string;
  micStateListening: string;
  micStateProcessing: string;
  micStateError: string;
  micNoAudioData: string;
  micRecordingLockHint: string;
  honestyBannerTitle: string;
  honestyBannerBody: string;
  chatWelcomeTitle: string;
  chatWelcomeSubtitle: string;
  chatPlaceholder: string;
  send: string;
  sending: string;
  recordVoice: string;
  stopRecording: string;
  transcribing: string;
  webSpeechDictate: string;
  webSpeechStop: string;
  webSpeechTitle: string;
  webSpeechTitleFr: string;
  webSpeechListening: (locale: string) => string;
  webSpeechSpeakNow: string;
  webSpeechSpeakNowFr: string;
  voiceInputLangLabel: string;
  voiceInputLangAria: string;
  webSpeechFallbackNotice: string;
  webSpeechUnsupported: string;
  webSpeechNoSpeech: string;
  webSpeechNetworkError: string;
  listen: string;
  stopListening: string;
  replayAudio: string;
  loadingAudio: string;
  readAloud: string;
  readAloudStop: string;
  readAloudPause: string;
  readAloudResume: string;
  readAloudTitle: string;
  readAloudUnsupported: string;
  readAloudError: string;
  voiceSourceNative: (speaker: string) => string;
  voiceSourceAiExperimental: string;
  voiceFallbackNotice: string;
  recordNativeVoice: string;
  recordingNativeVoice: string;
  nativeVoiceSaved: string;
  specialCharsLabel: string;
  correctOrValidate: string;
  groundedWithCorpus: (n: number) => string;
  aiUnverifiedNote: string;
  feedbackGroupAria: string;
  feedbackUpAria: string;
  feedbackDownAria: string;
  feedbackRemoveAria: string;
  feedbackUpThankYou: string;
  feedbackDownThankYou: string;
  wordLookupTitle: string;
  wordLookupHint: string;
  wordLookupClose: string;
  wordLookupSourceValidated: string;
  wordLookupSourcePending: string;
  wordLookupSourceLexicon: string;
  wordLookupEmpty: (word: string) => string;
  wordLookupAddToCorpus: string;
  wordLookupMatchesCount: (n: number) => string;
  wordLookupSaveFavorite: string;
  wordLookupSavedFavorite: string;
  wordLookupSaveFavoriteAria: string;
  wordLookupRemoveFavoriteAria: string;
  headerSearchPlaceholder: string;
  headerSearchAria: string;
  headerSearchClear: string;
  headerSearchSuggestionsTitle: string;
  headerSearchNoResults: (q: string) => string;
  headerSearchCopy: string;
  headerSearchCopied: string;
  headerSearchOpenCorpus: string;
  starterPrompts: { label: string; prompt: string }[];
  translateTitle: string;
  translateSubtitle: string;
  sourceLang: string;
  targetLang: string;
  swapLangs: string;
  translatePlaceholder: string;
  translateAction: string;
  translating: string;
  translationResultLabel: string;
  confidenceVerified: string;
  confidenceProbable: string;
  confidenceUncertain: string;
  alternativesLabel: string;
  dialectNotesLabel: string;
  translateHistoryTitle: string;
  translateHistoryEmpty: string;
  translateHistorySearchPlaceholder: string;
  translateHistoryNoMatch: string;
  translateHistoryRestore: string;
  translateHistoryCopy: string;
  translateHistoryCopied: string;
  translateHistoryDelete: string;
  translateHistoryClearAll: string;
  translateHistoryConfirmClear: string;
  translateHistoryCancelClear: string;
  learnTitle: string;
  learnSubtitle: string;
  learnTabAlphabet: string;
  learnTabNumbers: string;
  learnTabGrammar: string;
  learnTabVocab: string;
  learnTabReading: string;
  learnTabQuiz: string;
  learnTabFlash: string;
  flashTitle: string;
  flashSubtitle: string;
  flashDurationLabel: string;
  flashStartBtn: string;
  flashReplayBtn: string;
  flashStopBtn: string;
  flashModeFavorites: string;
  flashModeMixed: string;
  flashModeLexicon: string;
  flashFavoritesCount: (n: number) => string;
  flashBestScoreLabel: string;
  flashEmptyFavTitle: string;
  flashEmptyFavBody: string;
  flashSeedFavBtn: string;
  flashSeedFavDone: string;
  flashHowToSwipeRight: string;
  flashHowToSwipeLeft: string;
  flashProposedLabel: string;
  flashSourceFavorite: string;
  flashSourceLexicon: string;
  flashBtnTrue: string;
  flashBtnFalse: string;
  flashStampTrue: string;
  flashStampFalse: string;
  flashFeedbackCorrect: string;
  flashFeedbackWrong: (correctMeaning: string) => string;
  flashKpiScore: string;
  flashKpiAccuracy: string;
  flashKpiStreak: string;
  flashKpiBest: string;
  flashSummaryTitle: string;
  flashSummaryNewRecord: string;
  flashSummaryPerfect: string;
  flashSummaryZero: string;
  flashSummaryAnswered: (n: number) => string;
  flashReviewTitle: string;
  flashReviewTrueMeaning: string;
  flashKeyboardHint: string;
  learnMarkLearned: string;
  learnMarkedLearned: string;
  learnProgressTitle: string;
  learnProgressSubtitle: string;
  learnProgressShow: string;
  learnProgressHide: string;
  learnProgressTodayShort: string;
  learnProgressTodayBadge: string;
  learnProgressKpiToday: string;
  learnProgressKpiTotal: string;
  learnProgressKpiStreak: string;
  learnProgressKpiAvg7d: string;
  learnProgressKpiBestDay: (n: number) => string;
  learnProgressDaysUnit: (n: number) => string;
  learnProgressPerDayUnit: string;
  learnProgressStreakActive: string;
  learnProgressStreakStart: string;
  learnProgressChartTypeAria: string;
  learnProgressPeriodAria: string;
  learnProgressModeDaily: string;
  learnProgressModeCumulative: string;
  learnProgressDaysRange: (days: number) => string;
  learnProgressGoalLabel: string;
  learnProgressGoalShort: string;
  learnProgressGoalReached: string;
  learnProgressWordsCount: (n: number) => string;
  learnProgressCumulativeTooltip: (n: number) => string;
  learnProgressEmptyHint: string;
  learnProgressGoVocab: string;
  learnProgressQuickAddWordPlaceholder: string;
  learnProgressQuickAddMeaningPlaceholder: string;
  learnProgressQuickAddBtn: string;
  learnProgressTodayListTitle: string;
  learnProgressUnmarkWord: string;
  learnProgressResetBtn: string;
  learnProgressResetConfirm: string;
  learnProgressResetCancel: string;
  cultureTitle: string;
  cultureSubtitle: string;
  cultureAll: string;
  cultureProverbs: string;
  cultureStories: string;
  cultureTraditions: string;
  cultureSearchPlaceholder: string;
  calmReadingTitle: string;
  calmReadingDesc: string;
  calmReadingEnabled: string;
  calmReadingDisabled: string;
  calmReadingShort: string;
  calmReadingExit: string;
  calmReadingOpenCulture: string;
  calmReadingActiveBanner: string;
  handsFreeTitle: string;
  handsFreeDesc: string;
  handsFreeEnabled: string;
  handsFreeDisabled: string;
  handsFreeActiveBanner: string;
  handsFreeActiveLabel: string;
  handsFreeResumingMic: string;
  handsFreeDisableBtn: string;
  handsFreeOpenChat: string;
  handsFreeMicFallbackHint: string;
  corpusTitle: string;
  corpusSubtitle: string;
  corpusAddTitle: string;
  corpusValidatedCount: string;
  corpusPendingCount: string;
  corpusFilterAll: string;
  corpusFilterValidated: string;
  corpusFilterPending: string;
  corpusSourceTextLabel: string;
  corpusPulaarTextLabel: string;
  corpusNotesLabel: string;
  corpusContributorLabel: string;
  corpusRegionLabel: string;
  corpusSubmitBtn: string;
  corpusValidateBtn: string;
  corpusValidatedTag: string;
  corpusPendingTag: string;
  corpusEmpty: string;
  corpusSearchPlaceholder: string;
  corpusCategoryAll: string;
  corpusCategories: Record<'salutation' | 'conversation' | 'traduction' | 'education' | 'culture', string>;
  corpusResultsCount: (shown: number, total: number) => string;
  corpusResetFilters: string;
  nativeVoicesSectionTitle: string;
  nativeVoicesSectionSubtitle: string;
  nativeVoicesEmpty: string;
  voiceSortLabel: string;
  voiceSortRecent: string;
  voiceSortPopular: string;
  modalTitle: string;
  modalCancel: string;
  modalSaveSuccess: string;
  languageSwitchLabel: string;
  langFrench: string;
  langPulaar: string;
  fullscreenEnter: string;
  fullscreenExit: string;
  fullscreenShort: string;
  fullscreenExitShort: string;
  pwaInstallBtn: string;
  pwaInstallIosBtn: string;
  pwaIosModalTitle: string;
  pwaIosStep1: string;
  pwaIosStep2: string;
  pwaIosClose: string;
  pwaOfflineNotice: string;
  pwaWelcomeTitle: string;
  pwaWelcomeSubtitle: string;
  pwaWelcomeLater: string;
  pwaWelcomeGuideBtn: string;
  pwaGuideModalTitle: string;
  pwaTabAndroid: string;
  pwaTabIos: string;
  pwaTabDesktop: string;
  pwaAndroidStep1: string;
  pwaAndroidStep2: string;
  pwaDesktopStep1: string;
  pwaDesktopStep2: string;
  pwaInstallNowBtn: string;
  shareBtn: string;
  shareTitle: string;
  shareText: string;
  shareCopied: string;
  shareSuccess: string;
  pushBtnLabel: string;
  pushModalTitle: string;
  pushModalSubtitle: string;
  pushEnableBtn: string;
  pushDisableBtn: string;
  pushTestBtn: string;
  pushStatusActive: string;
  pushStatusOff: string;
  pushStatusDenied: string;
  pushPrefAiTitle: string;
  pushPrefAiDesc: string;
  pushPrefCorpusTitle: string;
  pushPrefCorpusDesc: string;
  pushNotifAiTitle: string;
  pushNotifCorpusAddedTitle: string;
  pushNotifCorpusValidatedTitle: string;
  accTitle: string;
  accSubtitle: string;
  accHonestyTitle: string;
  accHonestyBody: string;
  accLargeTextToggle: string;
  accLangSelectorLabel: string;
  accTabAvatar: string;
  accTabVideos: string;
  accTabSignToText: string;
  accCoverageValidated: string;
  accCoveragePartial: string;
  accCoverageReference: string;
  accAvatarPlaceholder: string;
  accAvatarTranslateBtn: string;
  accAvatarPlay: string;
  accAvatarPause: string;
  accAvatarReplay: string;
  accAvatarSlow: string;
  accAvatarNormal: string;
  accAvatarUnsupportedTitle: string;
  accAvatarNoMatch: string;
  accAvatarUnmatchedWarning: string;
  accVideosTitle: string;
  accVideosSubtitle: string;
  accVideosEmpty: string;
  accRecordVideoTitle: string;
  accRecordVideoSubtitle: string;
  accRecordStart: string;
  accRecordStop: string;
  accSignToTextTitle: string;
  accSignToTextHonestyTitle: string;
  accSignToTextHonestyBody: string;
  accCameraTestBtn: string;
  accCameraStopBtn: string;
  accAacTitle: string;
  accAacSubtitle: string;
  accAacFullscreenBtn: string;
  accAacSendToChatBtn: string;
  favTitle: string;
  favSubtitle: string;
  favEmptyTitle: string;
  favEmptyBody: string;
  favSidebarEmpty: string;
  favFilterAll: string;
  favFilterCorpus: string;
  favFilterCulture: string;
  favSearchPlaceholder: string;
  favAddAria: string;
  favRemoveAria: string;
  favSavedTag: string;
  favOpenCorpus: string;
  favOpenCulture: string;
  favViewAll: string;
  favCount: (n: number) => string;
  favClearAll: string;
  visionTitle: string;
  visionSubtitle: string;
  visionPickGalleryBtn: string;
  visionPickGalleryDesc: string;
  visionOpenCameraBtn: string;
  visionOpenCameraDesc: string;
  visionPrivacyHint: string;
  visionCameraActiveTitle: string;
  visionCameraCaptureBtn: string;
  visionCameraSwitchBtn: string;
  visionCameraCloseBtn: string;
  visionCameraRequesting: string;
  visionCameraDeniedError: string;
  visionCameraUnsupportedError: string;
  visionCameraFallbackBtn: string;
  visionAnalyzingTitle: string;
  visionAnalyzingSubtitle: string;
  visionResultPulaarLabel: string;
  visionResultFrenchLabel: string;
  visionVocabularyTitle: string;
  visionReanalyzeVariantBtn: string;
  visionClearBtn: string;
  visionRetryBtn: string;
  visionEmptyStateTitle: string;
  visionEmptyStateBody: string;
  visionInvalidFileError: string;
}

const CORE_UI_STRINGS: Record<'fr' | 'ff', UIStringsMap> = {
  fr: {
    appTitle: 'Pulaagu',
    appSubtitle: 'Assistant IA · Variantes Pulaar & Fulfulde',
    navChat: 'Discussion',
    navTranslate: 'Traducteur',
    navVision: 'Images en Pulaar',
    navLearn: 'Apprendre',
    navCulture: 'Culture',
    navCorpus: 'Corpus natif',
    navFavorites: 'Favoris',
    navAccessibility: 'Accessibilité',
    navSubscriptions: 'Abonnement',
    subTitle: 'Pulaagu — Accès intégral',
    subSubtitle: '« Un prix unique, un accès complet, une langue pour tous. »',
    subMonthlyBtn: 'Abonnement mensuel',
    subAnnualBtn: 'Paiement annuel',
    subAnnualSavingsBadge: 'Sans engagement, résiliable à tout moment.',
    subChooseBtn: 'Souscrire à l’accès intégral',
    subSelectedBtn: 'Accès intégral sélectionné',
    subFreeLabel: 'Gratuit',
    subPerMonth: '/ mois',
    subPerYear: '/ an',
    subSavingsSummary: (savings: string, yearlyMonthly: string, percent: number) =>
      `Vous économisez ${savings} par an (${percent} %) par rapport au tarif mensuel (${yearlyMonthly} / an)`,
    subEquivalentMonth: (monthly: string) => `Soit ${monthly} / mois`,
    subRecommendedLabel: 'Accès intégral',
    subSecureNoticeTitle: 'Paiements internationaux sécurisés',
    subSecureNoticeBody:
      'Aucun paiement n’est simulé ni débité tant que les API des prestataires validés ne sont pas activées. Sans engagement, résiliable à tout moment.',
    subPreviewTitle: 'Récapitulatif de votre abonnement',
    subPreviewSelectedCycle: 'Facturation',
    subPreviewAmount: 'Tarif mensuel',
    subPreviewClose: 'Fermer',
    subStripeProceedBtn: 'Continuer vers le paiement sécurisé',
    subStripePortalBtn: 'Gérer mon abonnement',
    subStripeCancelBtn: 'Annuler le renouvellement',
    subStripeResumeBtn: 'Réactiver le renouvellement',
    subStripeActiveLabel: 'Abonnement vérifié côté serveur',
    subStripeCancelScheduled: 'Annulation programmée à la fin de la période en cours',
    subStripeTestModeTag: 'Mode test prêt',
    subStripeCheckoutCanceled: 'Paiement annulé : aucun débit n’a été effectué.',
    subStripeVerifying: 'Vérification sécurisée de votre paiement côté serveur…',
    newChat: 'Nouvelle discussion',
    historyTitle: 'Historique',
    noHistory: 'Aucune conversation enregistrée.',
    deleteThread: 'Supprimer',
    convMenuAria: 'Options de la conversation',
    exportTxtLabel: 'Exporter en texte (.txt)',
    exportPdfLabel: 'Exporter en PDF',
    exportPdfGenerating: 'Génération du PDF…',
    exportEmptyHint: 'Aucun message à exporter',
    exportSuccessTxt: 'Conversation exportée (.txt)',
    exportSuccessPdf: 'Conversation exportée (.pdf)',
    exportError: 'Impossible d’exporter cette conversation.',
    variantLabel: 'Variante régionale',
    responseLangLabel: 'Langue de réponse',
    responseLangPulaar: 'Pulaar',
    responseLangFrench: 'Français',
    responseLangEnglish: 'Anglais',
    continuousModeTitle: 'Conversation vocale continue',
    continuousModeStart: 'Mode vocal continu',
    continuousModeStop: 'Arrêter le mode continu',
    continuousListening: 'À l’écoute… Parlez en Pulaar, français ou anglais',
    continuousTranscribing: 'Conversion de votre voix en texte…',
    continuousThinking: 'Préparation de la réponse…',
    continuousSpeaking: 'Lecture vocale en cours…',
    continuousSendNow: 'Envoyer maintenant',
    micPermissionGranted: 'Micro autorisé',
    micPermissionDenied: 'Autorisation micro requise dans le navigateur',
    micPermissionPrompt: 'Appuyez sur le micro pour autoriser',
    micInsecureContext:
      'Le microphone nécessite une connexion sécurisée HTTPS (ou localhost). Ouvrez Pulaagu via HTTPS.',
    micNotFound: 'Aucun microphone détecté sur cet appareil.',
    micBusyError: 'Le microphone est déjà utilisé par une autre application.',
    micPromptTitle: 'Autoriser l’accès au microphone',
    micPromptBody:
      'Pour écouter vos questions en Pulaar, français ou anglais, Pulaagu doit accéder à votre microphone.',
    micPromptAllowBtn: 'Autoriser le micro',
    micPromptCancelBtn: 'Plus tard',
    micDeniedHelp:
      'L’accès au micro est bloqué par le navigateur ou la fenêtre intégrée. Sur Android/Chrome : appuyez sur l’icône à gauche de l’adresse → Autorisations → Microphone → Autoriser, ou ouvrez l’application directement dans un onglet HTTPS.',
    micRetryBtn: 'Réessayer le micro',
    micTestBtn: 'Tester le micro',
    micOpenInNewTab: 'Ouvrir en onglet HTTPS',
    micIframeBlocked:
      'Le microphone est bloqué par la fenêtre intégrée (iframe). Ouvrez Pulaagu directement dans un nouvel onglet HTTPS Chrome pour autoriser le micro.',
    micUnsupportedBrowser:
      'Votre navigateur ne prend pas en charge l’enregistrement audio (MediaRecorder). La reconnaissance vocale native du navigateur ne supporte pas le Pulaar ; utilisez Chrome sur Android ou un navigateur récent en HTTPS.',
    micTranscriptExperimental:
      'Transcription Pulaar assistée par IA (expérimentale) — vérifiez ou corrigez les lettres spéciales (ɓ, ɗ, ŋ, ɲ, ñ, ƴ) si nécessaire.',
    micStateReady: 'Micro : Prêt',
    micStateListening: 'Micro : Écoute',
    micStateProcessing: 'Micro : Traitement',
    micStateError: 'Micro : Erreur',
    micNoAudioData:
      'Aucune donnée audio reçue par le navigateur. Vérifiez que le microphone n’est pas coupé sur votre appareil.',
    micRecordingLockHint: 'Enregistrement vocal en cours — terminez la dictée avant d’envoyer.',
    honestyBannerTitle: 'Transparence linguistique',
    honestyBannerBody:
      'L’IA ne maîtrise pas encore toutes les variantes du Pulaar. Elle signale ses incertitudes, privilégie les voix validées par des locuteurs natifs et n’utilise jamais une voix française pour simuler le Pulaar.',
    chatWelcomeTitle: 'A jaaraama e Pulaagu',
    chatWelcomeSubtitle:
      'Parlez ou écrivez en Pulaar (Fuuta Tooro, Fuuta Jallon…), français ou anglais. Choisissez la langue de réponse et activez le mode vocal continu pour dialoguer librement.',
    chatPlaceholder: 'Écrivez ou dictez en Pulaar, français ou anglais…',
    send: 'Envoyer',
    sending: 'Réponse…',
    recordVoice: 'Parler',
    stopRecording: 'Terminer',
    transcribing: 'Transcription…',
    webSpeechDictate: 'Dicter',
    webSpeechStop: 'Arrêter',
    webSpeechTitle: 'Dicter en direct en Pulaar (Web Speech API)',
    webSpeechTitleFr: 'Dicter en direct en Français (Web Speech API)',
    webSpeechListening: (locale: string) => `Dictée directe active (${locale})`,
    webSpeechSpeakNow: 'Parlez en Pulaar : vos mots apparaissent en direct dans la barre de chat.',
    webSpeechSpeakNowFr: 'Parlez en français : vos mots apparaissent en direct dans la barre de chat.',
    voiceInputLangLabel: 'Langue vocale',
    voiceInputLangAria: 'Choisir la langue de dictée vocale (Pulaar ou Français)',
    webSpeechFallbackNotice:
      'Votre navigateur ne propose pas encore la reconnaissance native du Pulaar (ff) : dictée phonétique active. Vérifiez les lettres ɓ, ɗ, ŋ, ɲ, ñ, ƴ ou utilisez le micro IA.',
    webSpeechUnsupported:
      'La dictée directe (Web Speech API) n’est pas prise en charge par ce navigateur. Utilisez le bouton « Parler » (micro IA) à gauche.',
    webSpeechNoSpeech: 'Aucune parole détectée pendant la dictée. Réessayez près du micro.',
    webSpeechNetworkError:
      'Service vocal du navigateur inaccessible (réseau). Réessayez ou utilisez le micro IA à gauche.',
    listen: 'Écouter',
    stopListening: 'Arrêter',
    replayAudio: 'Répéter',
    loadingAudio: 'Audio…',
    readAloud: 'Lire à haute voix',
    readAloudStop: 'Arrêter la lecture',
    readAloudPause: 'Mettre en pause',
    readAloudResume: 'Reprendre la lecture',
    readAloudTitle: 'Lecture vocale immédiate via le navigateur (Web Speech API)',
    readAloudUnsupported:
      'La synthèse vocale du navigateur (Web Speech API) n’est pas disponible sur cet appareil. Utilisez le bouton « Écouter » à côté.',
    readAloudError: 'Impossible de lire ce message à haute voix dans le navigateur.',
    voiceSourceNative: (speaker: string) => `Voix validée par locuteur natif (${speaker})`,
    voiceSourceAiExperimental: 'Voix IA (prononciation Pulaar non certifiée — enregistrez votre voix native)',
    voiceFallbackNotice: 'Synthèse vocale Pulaar indisponible : affichage du guide phonétique (aucune voix française utilisée).',
    recordNativeVoice: 'Enregistrer ma voix native',
    recordingNativeVoice: 'Enregistrement… (cliquer pour valider)',
    nativeVoiceSaved: 'Voix enregistrée et envoyée pour validation par un locuteur natif !',
    specialCharsLabel: 'Lettres Pulaar :',
    correctOrValidate: 'Corriger / Valider',
    groundedWithCorpus: (n: number) => `Appuyé par ${n} entrée${n > 1 ? 's' : ''} validée${n > 1 ? 's' : ''} du corpus`,
    aiUnverifiedNote: 'Formulation IA en cours de vérification — à confirmer avec un locuteur natif',
    feedbackGroupAria: 'Évaluer la pertinence de cette réponse',
    feedbackUpAria: 'Réponse pertinente',
    feedbackDownAria: 'Réponse peu pertinente',
    feedbackRemoveAria: 'Retirer mon évaluation',
    feedbackUpThankYou: 'Merci pour votre avis !',
    feedbackDownThankYou: 'Avis enregistré — vous pouvez proposer une correction',
    wordLookupTitle: 'Définition · Corpus Pulaar',
    wordLookupHint: 'Double-cliquez sur un mot Pulaar pour voir sa traduction dans le corpus',
    wordLookupClose: 'Fermer la définition',
    wordLookupSourceValidated: 'Corpus validé',
    wordLookupSourcePending: 'Corpus (en révision)',
    wordLookupSourceLexicon: 'Lexique Pulaagu',
    wordLookupEmpty: (word: string) =>
      `Ce mot (« ${word} ») est encore en cours de vérification dans notre corpus. Par respect pour la langue pulaar, Pulaagu n’invente aucune traduction : vous pouvez le proposer pour validation par un locuteur natif.`,
    wordLookupAddToCorpus: 'Ajouter au corpus',
    wordLookupMatchesCount: (n: number) => `${n} entrée${n > 1 ? 's' : ''} trouvée${n > 1 ? 's' : ''}`,
    wordLookupSaveFavorite: 'Favori',
    wordLookupSavedFavorite: 'En favori',
    wordLookupSaveFavoriteAria: 'Enregistrer ce mot en favori',
    wordLookupRemoveFavoriteAria: 'Retirer ce mot des favoris',
    headerSearchPlaceholder: 'Chercher un mot dans le corpus…',
    headerSearchAria: 'Recherche rapide dans le corpus Pulaar',
    headerSearchClear: 'Effacer la recherche',
    headerSearchSuggestionsTitle: 'Expressions du corpus',
    headerSearchNoResults: (q: string) =>
      `Ce mot (« ${q} ») est encore en cours de vérification dans notre corpus. Par respect pour le Pulaar, nous n’inventons aucune traduction : vous pouvez le proposer ci-dessous.`,
    headerSearchCopy: 'Copier',
    headerSearchCopied: 'Copié',
    headerSearchOpenCorpus: 'Ouvrir le corpus',
    starterPrompts: [
      {
        label: 'Salutation Fuuta Tooro',
        prompt: 'Salue-moi le matin et demande des nouvelles de la famille en Pulaar du Fuuta Tooro.',
      },
      {
        label: 'Salutation Fuuta Jallon',
        prompt: 'Salue-moi naturellement en Pular du Fouta-Djalon et explique la nuance avec le Fuuta Tooro.',
      },
      {
        label: 'Sagesse Pulaagu',
        prompt: 'Haal am e Pulaar hol ko woni pulaagu e teddungal.',
      },
    ],
    translateTitle: 'Traducteur Multilingue',
    translateSubtitle: 'Pulaar · Français · Anglais · Arabe — avec indication claire du niveau de fiabilité.',
    sourceLang: 'Langue source',
    targetLang: 'Langue cible',
    swapLangs: 'Inverser',
    translatePlaceholder: 'Saisissez un mot, une phrase ou un texte à traduire…',
    translateAction: 'Traduire',
    translating: 'Traduction…',
    translationResultLabel: 'Résultat proposé',
    confidenceVerified: 'Vérifié dans le corpus natif',
    confidenceProbable: 'Traduction IA probable — à relire',
    confidenceUncertain: 'En cours de vérification — confirmation recommandée auprès d’un locuteur natif',
    alternativesLabel: 'Formulations possibles',
    dialectNotesLabel: 'Notes dialectales et nuances',
    translateHistoryTitle: 'Historique des traductions',
    translateHistoryEmpty:
      'Vos dernières recherches de mots et phrases traduites apparaîtront automatiquement ici.',
    translateHistorySearchPlaceholder: 'Filtrer l’historique…',
    translateHistoryNoMatch: 'Aucune traduction ne correspond à ce filtre.',
    translateHistoryRestore: 'Recharger',
    translateHistoryCopy: 'Copier',
    translateHistoryCopied: 'Copié',
    translateHistoryDelete: 'Supprimer cette entrée',
    translateHistoryClearAll: 'Tout effacer',
    translateHistoryConfirmClear: 'Confirmer',
    translateHistoryCancelClear: 'Annuler',
    learnTitle: 'Apprendre le Pulaar',
    learnSubtitle: 'Alphabet spécial, grammaire des classes nominales, vocabulaire, lecture et quiz.',
    learnTabAlphabet: 'Alphabet',
    learnTabNumbers: 'Chiffres et nombres',
    learnTabGrammar: 'Grammaire',
    learnTabVocab: 'Vocabulaire',
    learnTabReading: 'Lecture',
    learnTabQuiz: 'Quiz',
    learnTabFlash: 'Défi Éclair',
    flashTitle: 'Défi Éclair · 30 secondes',
    flashSubtitle:
      'Validez un maximum de mots en 30 secondes grâce au swipe : à droite si la traduction est juste, à gauche si elle est fausse.',
    flashDurationLabel: '30 s',
    flashStartBtn: 'Lancer le Défi (30 s)',
    flashReplayBtn: 'Rejouer (30 s)',
    flashStopBtn: 'Arrêter',
    flashModeFavorites: 'Mes favoris',
    flashModeMixed: 'Favoris + Lexique',
    flashModeLexicon: 'Lexique Pulaar',
    flashFavoritesCount: (n: number) => `${n} favori${n > 1 ? 's' : ''} prêt${n > 1 ? 's' : ''}`,
    flashBestScoreLabel: 'Record',
    flashEmptyFavTitle: 'Aucun mot favori enregistré pour le moment',
    flashEmptyFavBody:
      'Ajoutez des mots en favoris depuis le Corpus, la Culture ou en double-cliquant dans le Chat. Vous pouvez déjà jouer avec le lexique Pulaar intégré ou ajouter 5 mots essentiels en un clic.',
    flashSeedFavBtn: 'Ajouter 5 mots essentiels aux favoris',
    flashSeedFavDone: '5 mots ajoutés à vos favoris !',
    flashHowToSwipeRight: 'Glisser à droite = Vrai',
    flashHowToSwipeLeft: 'Glisser à gauche = Faux',
    flashProposedLabel: 'Traduction proposée',
    flashSourceFavorite: 'Favori',
    flashSourceLexicon: 'Lexique',
    flashBtnTrue: 'Vrai',
    flashBtnFalse: 'Faux',
    flashStampTrue: 'VRAI',
    flashStampFalse: 'FAUX',
    flashFeedbackCorrect: 'Correct !',
    flashFeedbackWrong: (correctMeaning: string) => `Raté · Vrai sens : ${correctMeaning}`,
    flashKpiScore: 'Bonnes réponses',
    flashKpiAccuracy: 'Précision',
    flashKpiStreak: 'Meilleure série',
    flashKpiBest: 'Record personnel',
    flashSummaryTitle: 'Temps écoulé !',
    flashSummaryNewRecord: 'Nouveau record !',
    flashSummaryPerfect: 'Sans faute ! Excellente maîtrise de vos mots.',
    flashSummaryZero: 'Aucune carte validée sur cette manche — relancez un défi !',
    flashSummaryAnswered: (n: number) => `${n} carte${n > 1 ? 's' : ''} jouée${n > 1 ? 's' : ''} en 30 s`,
    flashReviewTitle: 'Mots à revoir',
    flashReviewTrueMeaning: 'Sens exact :',
    flashKeyboardHint: 'Glissez la carte, touchez les boutons ou utilisez ← / →',
    learnMarkLearned: 'Marquer appris',
    learnMarkedLearned: 'Appris',
    learnProgressTitle: 'Progrès d’apprentissage Pulaar',
    learnProgressSubtitle: 'Mots et notions appris par jour — suivi visuel de votre régularité',
    learnProgressShow: 'Afficher',
    learnProgressHide: 'Masquer',
    learnProgressTodayShort: 'aujourd’hui',
    learnProgressTodayBadge: 'Aujourd’hui',
    learnProgressKpiToday: 'Aujourd’hui',
    learnProgressKpiTotal: 'Total appris',
    learnProgressKpiStreak: 'Série active',
    learnProgressKpiAvg7d: 'Moyenne (7 j)',
    learnProgressKpiBestDay: (n: number) => `Record : ${n} mot${n > 1 ? 's' : ''} / jour`,
    learnProgressDaysUnit: (n: number) => (n > 1 ? 'jours' : 'jour'),
    learnProgressPerDayUnit: 'mots/j',
    learnProgressStreakActive: 'Continuez sur votre lancée !',
    learnProgressStreakStart: 'Apprenez 1 mot pour démarrer',
    learnProgressChartTypeAria: 'Type de graphique',
    learnProgressPeriodAria: 'Période affichée',
    learnProgressModeDaily: 'Par jour',
    learnProgressModeCumulative: 'Cumul',
    learnProgressDaysRange: (days: number) => `${days} jours`,
    learnProgressGoalLabel: 'Objectif / jour',
    learnProgressGoalShort: 'Objectif',
    learnProgressGoalReached: 'Objectif atteint',
    learnProgressWordsCount: (n: number) => `${n} mot${n > 1 ? 's' : ''} appris`,
    learnProgressCumulativeTooltip: (n: number) => `${n} mot${n > 1 ? 's' : ''} au total`,
    learnProgressEmptyHint:
      'Cochez « Appris » sur une lettre, un mot de vocabulaire ou réussissez une question de quiz pour voir votre graphique évoluer.',
    learnProgressGoVocab: 'Ouvrir le vocabulaire',
    learnProgressQuickAddWordPlaceholder: 'Noter un mot Pulaar appris (ex. munyal)…',
    learnProgressQuickAddMeaningPlaceholder: 'Sens en français (optionnel)…',
    learnProgressQuickAddBtn: 'Ajouter',
    learnProgressTodayListTitle: 'Appris aujourd’hui',
    learnProgressUnmarkWord: 'Retirer',
    learnProgressResetBtn: 'Réinitialiser',
    learnProgressResetConfirm: 'Confirmer',
    learnProgressResetCancel: 'Annuler',
    cultureTitle: 'Patrimoine & Culture Peule',
    cultureSubtitle: 'Proverbes (Malli), contes (Taali) et repères culturels du Pulaagu.',
    cultureAll: 'Tout',
    cultureProverbs: 'Proverbes',
    cultureStories: 'Histoires',
    cultureTraditions: 'Traditions',
    cultureSearchPlaceholder: 'Rechercher un proverbe, un thème…',
    calmReadingTitle: 'Mode Lecture apaisée',
    calmReadingDesc:
      'Simplifie l’interface en masquant les éléments secondaires et agrandit la typographie sur un fond doux pour lire longuement les contenus culturels.',
    calmReadingEnabled: 'Activé',
    calmReadingDisabled: 'Désactivé',
    calmReadingShort: 'Lecture apaisée',
    calmReadingExit: 'Quitter la lecture apaisée',
    calmReadingOpenCulture: 'Lire les contenus culturels',
    calmReadingActiveBanner: 'Lecture apaisée active — affichage épuré et typographie agrandie.',
    handsFreeTitle: 'Mode mains-libres',
    handsFreeDesc:
      'Active automatiquement le microphone dès que l’IA a fini de parler pour enchaîner la conversation sans cliquer sur le bouton de dictée.',
    handsFreeEnabled: 'Activé',
    handsFreeDisabled: 'Désactivé',
    handsFreeActiveBanner: 'Mains-libres actif — le micro s’ouvre après chaque réponse vocale.',
    handsFreeActiveLabel: 'Mode mains-libres actif — écoute auto après la voix de l’IA',
    handsFreeResumingMic: 'Réactivation automatique du micro…',
    handsFreeDisableBtn: 'Désactiver',
    handsFreeOpenChat: 'Ouvrir la discussion',
    handsFreeMicFallbackHint:
      'La dictée automatique mains-libres nécessite la Web Speech API (Chrome / Edge / Safari). Utilisez la Conversation Vocale Continue sur ce navigateur.',
    corpusTitle: 'Corpus & Voix validées par des locuteurs natifs',
    corpusSubtitle:
      'Chaque phrase et chaque enregistrement vocal validé ici améliore directement la compréhension et la prononciation authentique de Pulaagu.',
    corpusAddTitle: 'Proposer une expression ou correction',
    corpusValidatedCount: 'Entrées validées',
    corpusPendingCount: 'En attente de revue',
    corpusFilterAll: 'Toutes',
    corpusFilterValidated: 'Validées',
    corpusFilterPending: 'À valider',
    corpusSourceTextLabel: 'Sens en français / anglais / arabe',
    corpusPulaarTextLabel: 'Texte exact en Pulaar / Fulfulde',
    corpusNotesLabel: 'Contexte ou nuance régionale (optionnel)',
    corpusContributorLabel: 'Votre prénom ou pseudo',
    corpusRegionLabel: 'Localité / Pays (optionnel)',
    corpusSubmitBtn: 'Enregistrer dans le corpus',
    corpusValidateBtn: 'Valider en tant que locuteur',
    corpusValidatedTag: 'Validé',
    corpusPendingTag: 'À vérifier',
    corpusEmpty:
      'Aucune entrée vérifiée ne correspond encore à ce filtre. Vous pouvez enrichir Pulaagu en proposant une expression ci-dessus.',
    corpusSearchPlaceholder: 'Rechercher un mot Pulaar, une traduction, une note ou une catégorie…',
    corpusCategoryAll: 'Toutes les catégories',
    corpusCategories: {
      salutation: 'Salutations',
      conversation: 'Conversation',
      traduction: 'Traduction',
      education: 'Éducation',
      culture: 'Culture',
    },
    corpusResultsCount: (shown: number, total: number) =>
      `${shown} résultat${shown > 1 ? 's' : ''} sur ${total}`,
    corpusResetFilters: 'Réinitialiser',
    nativeVoicesSectionTitle: 'Banque de voix natives',
    nativeVoicesSectionSubtitle:
      'Lorsqu’une phrase correspond à un enregistrement validé ci-dessous, Pulaagu diffuse la voix authentique du locuteur natif en priorité.',
    nativeVoicesEmpty: 'Aucune voix native enregistrée pour l’instant. Utilisez le bouton « Enregistrer ma voix native » dans le chat.',
    voiceSortLabel: 'Trier les voix natives',
    voiceSortRecent: 'Plus récentes',
    voiceSortPopular: 'Plus populaires',
    modalTitle: 'Améliorer Pulaagu — Contribution native',
    modalCancel: 'Annuler',
    modalSaveSuccess: 'Merci ! Votre contribution a été ajoutée au corpus.',
    languageSwitchLabel: 'Langue de l’interface',
    langFrench: 'Français',
    langPulaar: 'Pulaar',
    fullscreenEnter: 'Activer le mode plein écran',
    fullscreenExit: 'Quitter le plein écran',
    fullscreenShort: 'Plein écran',
    fullscreenExitShort: 'Quitter',
    pwaInstallBtn: 'Installer l’app',
    pwaInstallIosBtn: 'Installer sur iOS',
    pwaIosModalTitle: 'Installer Pulaagu sur iPhone / iPad',
    pwaIosStep1: 'Appuyez sur le bouton Partager dans la barre Safari',
    pwaIosStep2: 'Faites défiler puis appuyez sur « Sur l’écran d’accueil ».',
    pwaIosClose: 'Compris',
    pwaOfflineNotice: 'Mode hors ligne — les contenus locaux restent accessibles.',
    pwaWelcomeTitle: 'Installez Pulaagu sur votre appareil',
    pwaWelcomeSubtitle:
      'Ajoutez l’application à votre écran d’accueil via le menu du navigateur pour un accès direct en plein écran.',
    pwaWelcomeLater: 'Plus tard',
    pwaWelcomeGuideBtn: 'Voir les étapes',
    pwaGuideModalTitle: 'Installer Pulaagu en application',
    pwaTabAndroid: 'Android',
    pwaTabIos: 'iPhone / iPad',
    pwaTabDesktop: 'Ordinateur',
    pwaAndroidStep1: 'Ouvrez le menu ⋮ en haut à droite de Chrome.',
    pwaAndroidStep2:
      'Appuyez sur « Installer l’application » ou « Ajouter à l’écran d’accueil », puis confirmez.',
    pwaDesktopStep1:
      'Cliquez sur l’icône d’installation dans la barre d’adresse ou ouvrez le menu ⋮ du navigateur.',
    pwaDesktopStep2: 'Sélectionnez « Installer Pulaagu » pour l’ouvrir comme une application native.',
    pwaInstallNowBtn: 'Installer maintenant',
    shareBtn: 'Partager',
    shareTitle: 'Pulaagu — Langue & Culture Peules',
    shareText:
      'Découvrez Pulaagu, l’application dédiée pour discuter, traduire et apprendre le Pulaar et ses variantes régionales.',
    shareCopied: 'Lien copié !',
    shareSuccess: 'Partagé !',
    pushBtnLabel: 'Notifications',
    pushModalTitle: 'Notifications push Pulaagu',
    pushModalSubtitle:
      'Recevez une alerte lorsque le corpus natif est enrichi ou lorsqu’une réponse de l’IA arrive en arrière-plan.',
    pushEnableBtn: 'Activer les notifications',
    pushDisableBtn: 'Désactiver',
    pushTestBtn: 'Envoyer un test',
    pushStatusActive: 'Alertes activées',
    pushStatusOff: 'Alertes désactivées',
    pushStatusDenied: 'Bloquées dans le navigateur',
    pushPrefAiTitle: 'Réponses de l’IA',
    pushPrefAiDesc: 'Prévenir lorsqu’une réponse arrive pendant que l’onglet est en arrière-plan.',
    pushPrefCorpusTitle: 'Mises à jour du corpus natif',
    pushPrefCorpusDesc: 'Prévenir lorsqu’une expression Pulaar est ajoutée ou validée.',
    pushNotifAiTitle: 'Pulaagu a répondu',
    pushNotifCorpusAddedTitle: 'Nouvelle expression dans le corpus',
    pushNotifCorpusValidatedTitle: 'Expression validée dans le corpus',
    accTitle: 'Espace Accessibilité & Langues des Signes',
    accSubtitle:
      'Conçu pour les personnes sourdes, malentendantes et non oralisantes : LSF, langues des signes africaines, démonstrations visuelles, avatar honnête et communication directe.',
    accHonestyTitle: 'Transparence sur les langues des signes',
    accHonestyBody:
      'Pulaagu ne simule jamais une langue des signes qu’il ne maîtrise pas. L’avatar anime uniquement les signes documentés et validés, et la reconnaissance automatique signes → texte reste désactivée tant qu’aucun modèle fiable certifié n’est disponible.',
    accLargeTextToggle: 'Grand texte',
    accLangSelectorLabel: 'Choisir une langue des signes',
    accTabAvatar: 'Avatar · Texte → Signes',
    accTabVideos: 'Vidéos de démonstration',
    accTabSignToText: 'Signes → Texte & Aide',
    accCoverageValidated: 'Lexique de base validé',
    accCoveragePartial: 'Validation communautaire partielle',
    accCoverageReference: 'Référencée · Avatar désactivé',
    accAvatarPlaceholder: 'Tapez un mot ou une phrase simple (ex. Bonjour, Merci, Aide, Eau, Famille)…',
    accAvatarTranslateBtn: 'Afficher les signes validés',
    accAvatarPlay: 'Lire',
    accAvatarPause: 'Pause',
    accAvatarReplay: 'Rejouer',
    accAvatarSlow: 'Ralenti 0,5×',
    accAvatarNormal: 'Vitesse 1×',
    accAvatarUnsupportedTitle: 'Traduction par avatar indisponible pour cette langue',
    accAvatarNoMatch:
      'Aucun mot de votre texte ne correspond encore à un signe validé dans cette langue. Aucun geste inventé n’est affiché.',
    accAvatarUnmatchedWarning: 'Mots encore en cours de vérification en langue des signes (aucun geste inventé) :',
    accVideosTitle: 'Démonstrations visuelles en langue des signes',
    accVideosSubtitle:
      'Observez chaque signe étape par étape (configuration de la main, emplacement, mouvement, expression faciale) au ralenti ou en vitesse normale.',
    accVideosEmpty:
      'Aucune démonstration validée n’est encore publiée pour cette langue des signes. Vous pouvez enregistrer une vidéo de référence locale ci-dessous.',
    accRecordVideoTitle: 'Enregistrer une démonstration vidéo (locuteur sourd)',
    accRecordVideoSubtitle:
      'Enregistrez un signe directement avec votre caméra pour le visionner et préparer des contributions communautaires validées (stockage local sur votre appareil uniquement).',
    accRecordStart: 'Enregistrer une vidéo',
    accRecordStop: 'Arrêter l’enregistrement',
    accSignToTextTitle: 'Conversion Signes → Texte',
    accSignToTextHonestyTitle: 'Reconnaissance automatique non activée (honnêteté technologique)',
    accSignToTextHonestyBody:
      'Les technologies grand public actuelles ne reconnaissent pas avec une fiabilité suffisante la grammaire spatiale et les expressions faciales de la LSF ni des langues des signes africaines. Pulaagu refuse d’afficher de fausses traductions et prépare ici le cadrage caméra pour de futurs modèles certifiés.',
    accCameraTestBtn: 'Tester le cadrage caméra',
    accCameraStopBtn: 'Couper la caméra',
    accAacTitle: 'Communication directe (personnes non oralisantes)',
    accAacSubtitle:
      'Sélectionnez une phrase rapide ou écrivez un message pour l’afficher en très grand format sur téléphone, le lire à voix haute ou l’envoyer dans la discussion.',
    accAacFullscreenBtn: 'Afficher en grand écran',
    accAacSendToChatBtn: 'Envoyer dans le chat',
    favTitle: 'Mes Favoris',
    favSubtitle:
      'Retrouvez rapidement vos entrées du corpus natif, proverbes et récits peuls enregistrés sur cet appareil.',
    favEmptyTitle: 'Aucun favori enregistré',
    favEmptyBody:
      'Appuyez sur l’étoile d’une entrée du corpus ou d’un proverbe pour le garder sous la main, même hors ligne.',
    favSidebarEmpty: 'Étoilez un proverbe ou une entrée du corpus pour y accéder ici.',
    favFilterAll: 'Tout',
    favFilterCorpus: 'Corpus natif',
    favFilterCulture: 'Proverbes & Culture',
    favSearchPlaceholder: 'Filtrer dans vos favoris…',
    favAddAria: 'Ajouter aux favoris',
    favRemoveAria: 'Retirer des favoris',
    favSavedTag: 'Favori',
    favOpenCorpus: 'Explorer le corpus',
    favOpenCulture: 'Explorer les proverbes',
    favViewAll: 'Tout voir',
    favCount: (n: number) => `${n} favori${n > 1 ? 's' : ''}`,
    favClearAll: 'Tout vider',
    visionTitle: 'Reconnaissance d’images en Pulaar',
    visionSubtitle:
      'Sélectionnez une photo depuis votre galerie ou prenez-en une avec votre caméra : Pulaagu l’analyse automatiquement en Pulaar et en français.',
    visionPickGalleryBtn: 'Prendre une photo',
    visionPickGalleryDesc: 'Sélectionner une image depuis la galerie du téléphone',
    visionOpenCameraBtn: 'Ouvrir la caméra',
    visionOpenCameraDesc: 'Prendre directement une photo avec la caméra',
    visionPrivacyHint:
      'L’autorisation d’accès à la caméra est demandée uniquement lorsque vous choisissez « Ouvrir la caméra ».',
    visionCameraActiveTitle: 'Caméra active — cadrez votre sujet',
    visionCameraCaptureBtn: 'Capturer la photo',
    visionCameraSwitchBtn: 'Changer de caméra',
    visionCameraCloseBtn: 'Fermer la caméra',
    visionCameraRequesting: 'Demande d’autorisation caméra en cours…',
    visionCameraDeniedError:
      'Accès à la caméra refusé. Autorisez la caméra dans les paramètres de votre navigateur ou utilisez « Prendre une photo » pour choisir dans la galerie.',
    visionCameraUnsupportedError:
      'La caméra en direct n’est pas disponible dans ce navigateur ou cet aperçu. Vous pouvez utiliser l’appareil photo natif ci-dessous ou sélectionner une image dans votre galerie.',
    visionCameraFallbackBtn: 'Capturer via l’appareil photo du téléphone',
    visionAnalyzingTitle: 'Analyse automatique de l’image en cours…',
    visionAnalyzingSubtitle:
      'Identification visuelle et rédaction du résultat en Pulaar et en français.',
    visionResultPulaarLabel: 'Résultat en Pulaar',
    visionResultFrenchLabel: 'Résultat en français',
    visionVocabularyTitle: 'Vocabulaire détecté (Pulaar · Français)',
    visionReanalyzeVariantBtn: 'Réanalyser dans cette variante',
    visionClearBtn: 'Nouvelle image',
    visionRetryBtn: 'Réessayer l’analyse',
    visionEmptyStateTitle: 'Aucune photo sélectionnée',
    visionEmptyStateBody:
      'Choisissez « Prendre une photo » pour parcourir votre galerie ou « Ouvrir la caméra » pour photographier un objet, un plat, un lieu ou un texte autour de vous.',
    visionInvalidFileError: 'Veuillez sélectionner un fichier image valide (JPG, PNG ou WebP).',
  },
  ff: {
    appTitle: 'Pulaagu',
    appSubtitle: 'Ballitoowo IA · Calɗi Pulaar & Fulfulde',
    navChat: 'Yeewtere',
    navTranslate: 'Firo',
    navVision: 'Annditgol natal',
    navLearn: 'Jaŋde',
    navCulture: 'Pinal',
    navCorpus: 'Deftere konnguɗi',
    navFavorites: 'Cuɓaaɗi',
    navAccessibility: 'Ballal / Maandeeji',
    navSubscriptions: 'Coggital',
    subTitle: 'Pulaagu — Naatgol Timmungol',
    subSubtitle: '« Coggu gooto, naatgol timmungol, ɗemngal wonande yimɓe fof. »',
    subMonthlyBtn: 'Yoɓde lewru kala',
    subAnnualBtn: 'Yoɓde hitaande kala',
    subAnnualSavingsBadge: 'Alaa fawre, ina waawi dartineede sahaa kala.',
    subChooseBtn: 'Naat e coggital timmungal',
    subSelectedBtn: 'Naatgol timmungol suɓaama',
    subFreeLabel: 'Ko meere',
    subPerMonth: '/ lewru',
    subPerYear: '/ hitaande',
    subSavingsSummary: (savings: string, yearlyMonthly: string, percent: number) =>
      `Aɗa dannda ${savings} e hitaande (${percent} %) so yerondiraama e yoɓde lewru kala (${yearlyMonthly} / hitaande)`,
    subEquivalentMonth: (monthly: string) => `Waawi wonde ${monthly} / lewru`,
    subRecommendedLabel: 'Naatgol timmungol',
    subSecureNoticeTitle: 'Yoɓde winndere kisnal',
    subSecureNoticeBody:
      'Alaa kaalis ittetee kadi alaa yoɓde fenaande so tawii API yoɓirɗe ɗee cuɓaaka, kuɓɓaaka tawo. Alaa fawre, ina waawi dartineede sahaa kala.',
    subPreviewTitle: 'Tonngol coggital maa',
    subPreviewSelectedCycle: 'Sifaa yoɓde',
    subPreviewAmount: 'Coggu lewru',
    subPreviewClose: 'Uddu',
    subStripeProceedBtn: 'Jokku e yoɓirde kisnal',
    subStripePortalBtn: 'Toppito coggital am',
    subStripeCancelBtn: 'Dartin hesɗitinol',
    subStripeResumeBtn: 'Huɓɓit hesɗitinol',
    subStripeActiveLabel: 'Coggital tabitinaangal e sarwoor',
    subStripeCancelScheduled: 'Dartingol ina fadi e joofnirde dumunna oo',
    subStripeTestModeTag: 'Mbaydi ƴeewndo hebiima',
    subStripeCheckoutCanceled: 'Yoɓde dartinaama : alaa kaalis ittaaka.',
    subStripeVerifying: 'Nana ƴeewtoo yoɓde maa e sarwoor…',
    newChat: 'Yeewtere hesere',
    historyTitle: 'Daartol jeewte',
    noHistory: 'Alaa yeewtere danndaaɗe tawo.',
    deleteThread: 'Momtu',
    convMenuAria: 'Cuɓe yeewtere ndee',
    exportTxtLabel: 'Yaltin e binndol (.txt)',
    exportPdfLabel: 'Yaltin e PDF',
    exportPdfGenerating: 'Nana feewna PDF…',
    exportEmptyHint: 'Alaa ɓatakuure ngam yaltinde',
    exportSuccessTxt: 'Yeewtere yaltinaama (.txt)',
    exportSuccessPdf: 'Yeewtere yaltinaama (.pdf)',
    exportError: 'Yaltinde yeewtere ndee waawaaka.',
    variantLabel: 'Calɗi ɗemngal',
    responseLangLabel: 'Ɗemngal jaabawol',
    responseLangPulaar: 'Pulaar',
    responseLangFrench: 'Farayse',
    responseLangEnglish: 'Engele',
    continuousModeTitle: 'Yeewtere daande jokkondirnde',
    continuousModeStart: 'Yeewtere daande jokkondirnde',
    continuousModeStop: 'Dartin yeewtere jokkondirnde',
    continuousListening: 'Nana heɗoo… Haal e Pulaar, Farayse walla Engele',
    continuousTranscribing: 'Nana winnda daande maa…',
    continuousThinking: 'Nana hebloo jaabawol…',
    continuousSpeaking: 'Nana janga jaabawol…',
    continuousSendNow: 'Neldu jooni',
    micPermissionGranted: 'Mikroo ina yamiroo',
    micPermissionDenied: 'Yamiroore mikroo ina haani e jaynirgal',
    micPermissionPrompt: 'Ɗoɓɓu mikroo ngam yamirde',
    micInsecureContext:
      'Mikroo ina naamnii jokkondiral kisnal HTTPS. Uddit Pulaagu e HTTPS.',
    micNotFound: 'Alaa mikroo yiytaa e ndee kaɓirgal.',
    micBusyError: 'Mikroo oo ina huutoree e junngo goɗɗo jooni.',
    micPromptTitle: 'Yamir naatgol mikroo',
    micPromptBody:
      'Ngam heɗaade naamne maa e Pulaar, Farayse walla Engele, Pulaagu ina haani yamireede mikroo maa.',
    micPromptAllowBtn: 'Yamir mikroo',
    micPromptCancelBtn: 'Caggal',
    micDeniedHelp:
      'Jaynirgal maa uggii mikroo oo. E Android/Chrome : ɗoɓɓu maande nano e ñiiɓirde → Yamirooje → Mikroo → Yamir, walla uddit lowre ndee e HTTPS.',
    micRetryBtn: 'Fuɗɗito ƴeewtaade mikroo',
    micTestBtn: 'Ƴeewto mikroo',
    micOpenInNewTab: 'Uddit e lowre HTTPS',
    micIframeBlocked:
      'Henorde ndee (iframe) ina uddi mikroo oo. Uddit Pulaagu e lowre hesere HTTPS e Chrome ngam yamirde mikroo.',
    micUnsupportedBrowser:
      'Ngal jaynirgal waawaa nanngude daande (MediaRecorder). Jaynirgal ngal alaa faamgol Pulaar e koye mum ; huutoro Chrome e Android walla jaynirgal kesal e HTTPS.',
    micTranscriptExperimental:
      'Winndugol daande Pulaar ko eɓɓoore IA — ƴeewto walla feewnu harfeeje (ɓ, ɗ, ŋ, ɲ, ñ, ƴ) so ina haani.',
    micStateReady: 'Mikroo : Hebiima',
    micStateListening: 'Mikroo : Nana heɗoo',
    micStateProcessing: 'Mikroo : Nana golloo',
    micStateError: 'Mikroo : Juumre',
    micNoAudioData:
      'Alaa daande heɓaa e jaynirgal ngal. Ƴeewto so mikroo oo uddaaka.',
    micRecordingLockHint: 'Nana nannga daande — gasin ko adii neldude.',
    honestyBannerTitle: 'Goonga e keeri ganndal',
    honestyBannerBody:
      'IA oo anndaa tawo calɗi Pulaar fof no haanirta. Omo hollita ko o laaɓtaani heen, omo huutoroo daaɗe haalooɓe ɗemngal ngal tabitini so woodii.',
    chatWelcomeTitle: 'A jaaraama e Pulaagu',
    chatWelcomeSubtitle:
      'Haal walla winndu e Pulaar (Fuuta Tooro, Fuuta Jaloo…), Farayse walla Engele. Suɓo ɗemngal jaabawol, mbaawaa huutoraade yeewtere daande jokkondirnde.',
    chatPlaceholder: 'Winndu walla haal e Pulaar, Farayse walla Engele…',
    send: 'Neldu',
    sending: 'Nana jaaboo…',
    recordVoice: 'Haal',
    stopRecording: 'Gasii',
    transcribing: 'Nana winnda daande…',
    webSpeechDictate: 'Winndu e daande',
    webSpeechStop: 'Dartin',
    webSpeechTitle: 'Haal e Pulaar jooni-jooni e nokku binndol (Web Speech API)',
    webSpeechTitleFr: 'Haal e Farayse jooni-jooni e nokku binndol (Web Speech API)',
    webSpeechListening: (locale: string) => `Nana winnda daande jooni (${locale})`,
    webSpeechSpeakNow: 'Haal e Pulaar : konnguɗi maa ina njalta jooni-jooni e nokku binndol.',
    webSpeechSpeakNowFr: 'Haal e Farayse : konnguɗi maa ina njalta jooni-jooni e nokku binndol.',
    voiceInputLangLabel: 'Ɗemngal daande',
    voiceInputLangAria: 'Suɓo ɗemngal haala (Pulaar walla Farayse)',
    webSpeechFallbackNotice:
      'Jaynirgal maa alaa faamgol Pulaar (ff) tawo : winndugol sawto ina golloo. Ƴeewto harfeeje ɓ, ɗ, ŋ, ɲ, ñ, ƴ walla huutoro mikroo IA.',
    webSpeechUnsupported:
      'Web Speech API wallittaaka e ngal jaynirgal. Huutoro butoŋ « Haal » (mikroo IA) nano oo.',
    webSpeechNoSpeech: 'Alaa konngol nanaama e daande maa. Fuɗɗito ɓadtaade mikroo.',
    webSpeechNetworkError:
      'Sarwiis daande jaynirgal heɓaaka (jokkondiral). Fuɗɗito walla huutoro mikroo IA nano oo.',
    listen: 'Heɗo',
    stopListening: 'Dartin',
    replayAudio: 'Rutto',
    loadingAudio: 'Daande…',
    readAloud: 'Janngu e daande toownde',
    readAloudStop: 'Dartin janngugol',
    readAloudPause: 'Fooftu seeɗa',
    readAloudResume: 'Jokku janngugol',
    readAloudTitle: 'Janngugol yaawngol e jaynirgal (Web Speech API)',
    readAloudUnsupported:
      'Web Speech API alaa e ndee kaɓirgal. Huutoro butoŋ « Heɗo » sara mum oo.',
    readAloudError: 'Janngude ndee ɓatakuure e daande toownde waawaaka e jaynirgal ngal.',
    voiceSourceNative: (speaker: string) => `Daande haaloowo Pulaar tabitinaande (${speaker})`,
    voiceSourceAiExperimental: 'Daande IA (laaɓtaani tawo — aɗa waawi nanngude daande maa)',
    voiceFallbackNotice: 'Daande Pulaar alaa jooni : kollitgol no harfeeje ɗee janngirtee (alaa daande Farayse huutortenoo).',
    recordNativeVoice: 'Nanngu daande am',
    recordingNativeVoice: 'Nana nannga… (ɗoɓɓu ngam tabitinde)',
    nativeVoiceSaved: 'Daande maa danndaama, nde neldaama ngam tabitingol haaloowo !',
    specialCharsLabel: 'Harfeeje Pulaar :',
    correctOrValidate: 'Feewnu / Tabitin',
    groundedWithCorpus: (n: number) => `Tuugnii e konnguɗi tabitinaaɗi ${n} e deftere ndee`,
    aiUnverifiedNote: 'Jaabawol IA nana e ƴeewto — ina haani haaloowo ɗemngal tabitina',
    feedbackGroupAria: 'Ɓet nafoore ndee jaabawol',
    feedbackUpAria: 'Jaabawol ina moƴƴi',
    feedbackDownAria: 'Jaabawol laaɓaani',
    feedbackRemoveAria: 'Ittu ɓetol am',
    feedbackUpThankYou: 'A jaaraama e miijo maa !',
    feedbackDownThankYou: 'Miijo danndaama — aɗa waawi feewnude',
    wordLookupTitle: 'Firo helmere · Korpus Pulaar',
    wordLookupHint: 'Ɗoɓɓu laabi ɗiɗi e helmere Pulaar ngam yiyde firo mum e korpus oo',
    wordLookupClose: 'Uddu firo ngoo',
    wordLookupSourceValidated: 'Korpus tabitinaaɗo',
    wordLookupSourcePending: 'Korpus (nana ƴeewtee)',
    wordLookupSourceLexicon: 'Deftere Pulaagu',
    wordLookupEmpty: (word: string) =>
      `Ndee helmere (« ${word} ») nana e ƴeewto tawo, nde tabitinaaka e korpus men. Pulaagu sosataa firo : aɗa waawi ɓeydude nde ngam haaloowo ɗemngal tabitina nde.`,
    wordLookupAddToCorpus: 'Ɓeydu e korpus',
    wordLookupMatchesCount: (n: number) => `Konnguɗi ${n} njiiyaama`,
    wordLookupSaveFavorite: 'Cuɓaaɗo',
    wordLookupSavedFavorite: 'Danndaama',
    wordLookupSaveFavoriteAria: 'Danndu ndee helmere e cuɓaaɗi',
    wordLookupRemoveFavoriteAria: 'Ittu ndee helmere e cuɓaaɗi',
    headerSearchPlaceholder: 'Yiylo helmere e korpus…',
    headerSearchAria: 'Njiylawu yaawɗo e korpus Pulaar',
    headerSearchClear: 'Momtu njiylawu',
    headerSearchSuggestionsTitle: 'Konnguɗi korpus oo',
    headerSearchNoResults: (q: string) =>
      `Ndee helmere (« ${q} ») nana e ƴeewto tawo e korpus men. Pulaagu sosataa firo : aɗa waawi hollirde nde les ɗoo.`,
    headerSearchCopy: 'Natto',
    headerSearchCopied: 'Nattaama',
    headerSearchOpenCorpus: 'Uddit korpus',
    starterPrompts: [
      {
        label: 'Calminaali Fuuta Tooro',
        prompt: 'Salmin am subaka e Pulaar Fuuta Tooro, naamno kabaaru galle oo.',
      },
      {
        label: 'Calminaali Fuuta Jaloo',
        prompt: 'Salmin am e Pular Fuuta Jaloo, kollitaa ceerungal hakkunde makko e Fuuta Tooro.',
      },
      {
        label: 'Pulaagu e teddungal',
        prompt: 'Haal am e Pulaar hol ko woni pulaagu e teddungal.',
      },
    ],
    translateTitle: 'Firoowo Ɗemɗe Nayi',
    translateSubtitle: 'Pulaar · Farayse · Engele · Arab — ina hollita no firo ngoo hoolorii.',
    sourceLang: 'Ɗemngal iwdi',
    targetLang: 'Ɗemngal firo',
    swapLangs: 'Waylu',
    translatePlaceholder: 'Winndu helmere walla konngol ngam firde…',
    translateAction: 'Fir',
    translating: 'Nana fira…',
    translationResultLabel: 'Firo eɓɓaaɗo',
    confidenceVerified: 'Tabitinaama e deftere haalooɓe',
    confidenceProbable: 'Firo IA — ina haani ƴeewteede',
    confidenceUncertain: 'Nana e ƴeewto — haaloowo Pulaar ina wasiyaa yo tabitin',
    alternativesLabel: 'Konnguɗi goɗɗi baawɗi wonde',
    dialectNotesLabel: 'Paamgol e ceerungal calɗi',
    translateHistoryTitle: 'Daartol firooji',
    translateHistoryEmpty:
      'Konnguɗi e kelme ɗe pirtu-ɗaa cakkitiiɗe maa njaltu ɗoo e koye mum en ngam heɓde ɗi e yaawre.',
    translateHistorySearchPlaceholder: 'Yiylo e daartol…',
    translateHistoryNoMatch: 'Alaa firo hawri e ndee yiylore.',
    translateHistoryRestore: 'Uddit',
    translateHistoryCopy: 'Natto',
    translateHistoryCopied: 'Nattaama',
    translateHistoryDelete: 'Momtu ngoo firo',
    translateHistoryClearAll: 'Momtu fof',
    translateHistoryConfirmClear: 'Tabitin',
    translateHistoryCancelClear: 'Boppu',
    learnTitle: 'Jaŋde Pulaar',
    learnSubtitle: 'Harfeeje keertiiɗe, pelle inɗe, kelme, taro e ƴeewndorɗe.',
    learnTabAlphabet: 'Harfeeje',
    learnTabNumbers: 'Limooje',
    learnTabGrammar: 'Celluka',
    learnTabVocab: 'Kelme',
    learnTabReading: 'Taro',
    learnTabQuiz: 'Ƴeewndo',
    learnTabFlash: 'Ƴeewndo Yaawngo',
    flashTitle: 'Ƴeewndo Yaawngo · Leƴƴanɗe 30',
    flashSubtitle:
      'Ƴeewto ganndal maa e leƴƴanɗe 30 e dirtingol kartal : ñaamo so firo ngoo ina feewi, nano so ngo feewaani.',
    flashDurationLabel: '30 s',
    flashStartBtn: 'Fuɗɗo ƴeewndo (30 s)',
    flashReplayBtn: 'Fuɗɗito (30 s)',
    flashStopBtn: 'Dartin',
    flashModeFavorites: 'Cuɓaaɗi am',
    flashModeMixed: 'Cuɓaaɗi + Kelme',
    flashModeLexicon: 'Kelme Pulaar',
    flashFavoritesCount: (n: number) => `Cuɓaaɗi ${n} kebiima`,
    flashBestScoreLabel: 'Ɓurɗo toowde',
    flashEmptyFavTitle: 'Alaa cuɓaaɗi danndaaɗi tawo',
    flashEmptyFavBody:
      'Ɓeydu kelme e cuɓaaɗi maa gila e Deftere konnguɗi, Pinal walla Yeewtere. Aɗa waawi fuɗɗaade jooni e kelme Pulaar walla ɓeydude kelme 5 kuuɓtidinɗe e ɗoɓɓere wootere.',
    flashSeedFavBtn: 'Ɓeydu kelme 5 e cuɓaaɗi am',
    flashSeedFavDone: 'Kelme 5 ɓeydaama e cuɓaaɗi maa !',
    flashHowToSwipeRight: 'Dirtin ñaamo = Gooŋga',
    flashHowToSwipeLeft: 'Dirtin nano = Fewre',
    flashProposedLabel: 'Firo eɓɓaaɗo',
    flashSourceFavorite: 'Cuɓaaɗo',
    flashSourceLexicon: 'Kelme',
    flashBtnTrue: 'Gooŋga',
    flashBtnFalse: 'Fewre',
    flashStampTrue: 'GOOŊGA',
    flashStampFalse: 'FEWRE',
    flashFeedbackCorrect: 'Ina feewi !',
    flashFeedbackWrong: (correctMeaning: string) => `Feewaani · Maanaa goonga : ${correctMeaning}`,
    flashKpiScore: 'Jaabawuuji peewɗi',
    flashKpiAccuracy: 'Peewal',
    flashKpiStreak: 'Jokkondiral ɓurngal',
    flashKpiBest: 'Ɓurɗo toowde',
    flashSummaryTitle: 'Waktu gasii !',
    flashSummaryNewRecord: 'Kewal kesal !',
    flashSummaryPerfect: 'Alaa juumre ! Aɗa anndi kelme maa no feewi.',
    flashSummaryZero: 'Alaa kartal jaabaangal — fuɗɗito ƴeewndo ngoo !',
    flashSummaryAnswered: (n: number) => `Karteeje ${n} e leƴƴanɗe 30`,
    flashReviewTitle: 'Kelme potɗe ƴeewteede',
    flashReviewTrueMeaning: 'Maanaa goonga :',
    flashKeyboardHint: 'Dirtin kartal ngal, ɗoɓɓu butoŋaaji walla huutoro ← / →',
    learnMarkLearned: 'Maando janngaama',
    learnMarkedLearned: 'Janngaama',
    learnProgressTitle: 'Ɓamtaare jaŋde Pulaar',
    learnProgressSubtitle: 'Kelme janngaaɗe ñalawma kala — ƴeewndo yahdu maa',
    learnProgressShow: 'Hollit',
    learnProgressHide: 'Suuɗ',
    learnProgressTodayShort: 'hannde',
    learnProgressTodayBadge: 'Hannde',
    learnProgressKpiToday: 'Hannde',
    learnProgressKpiTotal: 'Kelme fof',
    learnProgressKpiStreak: 'Ñalɗi jokkondirɗi',
    learnProgressKpiAvg7d: 'Hakindo (ñalɗi 7)',
    learnProgressKpiBestDay: (n: number) => `Ɓurɗo heewde : ${n} / ñalawma`,
    learnProgressDaysUnit: (n: number) => (n > 1 ? 'ñalɗi' : 'ñalawma'),
    learnProgressPerDayUnit: 'kelme/ñal',
    learnProgressStreakActive: 'Jokku ndee yahdu moƴƴere !',
    learnProgressStreakStart: 'Janngu helmere 1 ngam fuɗɗaade',
    learnProgressChartTypeAria: 'Sifaa natal limooje',
    learnProgressPeriodAria: 'Dumunna kollitaaɗo',
    learnProgressModeDaily: 'Ñalawma kala',
    learnProgressModeCumulative: 'Denndaaɗo',
    learnProgressDaysRange: (days: number) => `Ñalɗi ${days}`,
    learnProgressGoalLabel: 'Faandaare / ñalawma',
    learnProgressGoalShort: 'Faandaare',
    learnProgressGoalReached: 'Faandaare heɓaama',
    learnProgressWordsCount: (n: number) => `Kelme ${n} janngaaɗe`,
    learnProgressCumulativeTooltip: (n: number) => `Kelme ${n} e kuuɓal`,
    learnProgressEmptyHint:
      'Ɗoɓɓu « Janngaama » e harfeere, helmere walla jaabo ƴeewndo ngam yiyde natal ɓamtaare maa ina mawna.',
    learnProgressGoVocab: 'Uddit kelme',
    learnProgressQuickAddWordPlaceholder: 'Winndu helmere Pulaar janngaande (yeru: munyal)…',
    learnProgressQuickAddMeaningPlaceholder: 'Maanaa (suɓaaɗo)…',
    learnProgressQuickAddBtn: 'Ɓeydu',
    learnProgressTodayListTitle: 'Janngaaɗe hannde',
    learnProgressUnmarkWord: 'Ittu',
    learnProgressResetBtn: 'Fuɗɗito',
    learnProgressResetConfirm: 'Tabitin',
    learnProgressResetCancel: 'Boppu',
    cultureTitle: 'Pinal e Daartol Fulɓe',
    cultureSubtitle: 'Malli (konnguɗi hikma), taali e aadaaji pulaagu.',
    cultureAll: 'Fof',
    cultureProverbs: 'Malli',
    cultureStories: 'Taali',
    cultureTraditions: 'Aadaaji',
    cultureSearchPlaceholder: 'Yiylo malli walla taali…',
    calmReadingTitle: 'Mbaadi Tarol Deƴƴungol',
    calmReadingDesc:
      'Ina newna jaynirgal ngal e suuɗde geɗe ɗiɗmere e mawninde binndol ngol e dow mbaadi deeƴndi ngam tarude taali, malli e aadaaji no juuti.',
    calmReadingEnabled: 'Huɓɓaama',
    calmReadingDisabled: 'Ñifaama',
    calmReadingShort: 'Tarol deƴƴungol',
    calmReadingExit: 'Yaltu tarol deƴƴungol',
    calmReadingOpenCulture: 'Tar binndanɗe pinal',
    calmReadingActiveBanner: 'Tarol deƴƴungol ina huɓɓii — jaynirgal newingal e binndol mawngol.',
    handsFreeTitle: 'Mbaadi Junngo Meere',
    handsFreeDesc:
      'Ina huɓɓa mikroo oo e hoore mum caggal nde IA oo gasni haalde, ngam yeewtere laaɓnde tawa aɗa haajaa ɗoɓɓude butoŋ winndugol daande.',
    handsFreeEnabled: 'Huɓɓaama',
    handsFreeDisabled: 'Ñifaama',
    handsFreeActiveBanner: 'Junngo meere ina huɓɓii — mikroo ina udditoo caggal jaabawol kala.',
    handsFreeActiveLabel: 'Mbaadi junngo meere ina huɓɓii — heɗaade e hoore mum caggal daande IA',
    handsFreeResumingMic: 'Nana huɓɓit mikroo e hoore mum…',
    handsFreeDisableBtn: 'Ñif',
    handsFreeOpenChat: 'Uddit yeewtere',
    handsFreeMicFallbackHint:
      'Huɓɓitde mikroo e hoore mum ina naamnii Web Speech API (Chrome / Edge / Safari). Huutoro Yeewtere Daande Jokkondirnde e ngal jaynirgal.',
    corpusTitle: 'Deftere konnguɗi e daaɗe tabitinaaɗe',
    corpusSubtitle:
      'Konngol kala e daande kala tabitinaande ɗoo ina wallita Pulaagu ɓeydaade faamde e janngude Pulaar e goonga.',
    corpusAddTitle: 'Ɓeydu konngol walla feewnugol',
    corpusValidatedCount: 'Tabitinaaɗi',
    corpusPendingCount: 'Nana fadi ƴeewto',
    corpusFilterAll: 'Fof',
    corpusFilterValidated: 'Tabitinaaɗi',
    corpusFilterPending: 'Nana fadi',
    corpusSourceTextLabel: 'Maanaa e Farayse / Engele / Arab',
    corpusPulaarTextLabel: 'Konngol goonga e Pulaar / Fulfulde',
    corpusNotesLabel: 'Faamgol walla nokku (suɓaande)',
    corpusContributorLabel: 'Innde maa',
    corpusRegionLabel: 'Wuro walla leydi (suɓaande)',
    corpusSubmitBtn: 'Danndu e deftere ndee',
    corpusValidateBtn: 'Tabitin wonde ina feewi',
    corpusValidatedTag: 'Tabitinaama',
    corpusPendingTag: 'Nana fadi',
    corpusEmpty:
      'Alaa konngol tabitinaangol yiytaa e ngol cuɓol tawo. Aɗa waawi ɓeydude konngol e Pulaagu dow ɗoo.',
    corpusSearchPlaceholder: 'Yiylo helmere Pulaar, firo, faamgol walla fannu…',
    corpusCategoryAll: 'Fannuuji fof',
    corpusCategories: {
      salutation: 'Calminaali',
      conversation: 'Yeewtere',
      traduction: 'Firo',
      education: 'Jaŋde',
      culture: 'Pinal',
    },
    corpusResultsCount: (shown: number, total: number) => `${shown} e nder ${total}`,
    corpusResetFilters: 'Fuɗɗito',
    nativeVoicesSectionTitle: 'Daaɗe haalooɓe Pulaar',
    nativeVoicesSectionSubtitle:
      'So konngol ina jogii daande tabitinaande ɗoo, Pulaagu ina janga nde ko adii.',
    nativeVoicesEmpty: 'Alaa daande nanngaande tawo. Huutoro « Nanngu daande am » e nder yeewtere ndee.',
    voiceSortLabel: 'Leelno daaɗe',
    voiceSortRecent: 'Ɓurɗe hesɗude',
    voiceSortPopular: 'Ɓurɗe yiɗeede',
    modalTitle: 'Ɓeydu ganndal Pulaagu — Ballal haaloowo',
    modalCancel: 'Boppu',
    modalSaveSuccess: 'A jaaraama ! Ballal maa ɓeydaama e deftere ndee.',
    languageSwitchLabel: 'Ɗemngal jaynirgal',
    langFrench: 'Farayse',
    langPulaar: 'Pulaar',
    fullscreenEnter: 'Huɓɓu mbaadi yaynirde timmunde',
    fullscreenExit: 'Yaltu yaynirde timmunde',
    fullscreenShort: 'Yaynirde timmunde',
    fullscreenExitShort: 'Yaltu',
    pwaInstallBtn: 'Aaf lowre ndee',
    pwaInstallIosBtn: 'Aaf e iOS',
    pwaIosModalTitle: 'Aaf Pulaagu e iPhone / iPad',
    pwaIosStep1: 'Ɗoɓɓu e butoŋ Lollinde (Partager) e nder Safari',
    pwaIosStep2: 'Yetto les, cuɓo-ɗaa « Sur l’écran d’accueil » (E yaynirde jaɓɓorgo).',
    pwaIosClose: 'Mi faami',
    pwaOfflineNotice: 'Alaa jokkondiral — binndanɗe nokku ina mbaawi janngude.',
    pwaWelcomeTitle: 'Aaf Pulaagu e kaɓirgal maa',
    pwaWelcomeSubtitle:
      'Ɓeydu Pulaagu e yaynirde jaɓɓorgo rewrude e doggol jaynirgal ngam huutoraade ɗum no jaaɓnirgal goongawal.',
    pwaWelcomeLater: 'Caggal ɗuum',
    pwaWelcomeGuideBtn: 'Yiy daawe ɗee',
    pwaGuideModalTitle: 'Hol no Pulaagu aafirtee',
    pwaTabAndroid: 'Android',
    pwaTabIos: 'iPhone / iPad',
    pwaTabDesktop: 'Ordiinateer',
    pwaAndroidStep1: 'Uddit doggol ⋮ to dow ñaamo e nder Chrome.',
    pwaAndroidStep2:
      'Ɗoɓɓu e « Installer l’application » walla « Ajouter à l’écran d’accueil », caggal ɗuum tabitin.',
    pwaDesktopStep1:
      'Ɗoɓɓu e maande aafgol e nder baar ñiiɓirde walla uddit doggol ⋮ jaynirgal ngal.',
    pwaDesktopStep2: 'Suɓo « Installer Pulaagu » ngam udditde ɗum no jaaɓnirgal goongawal.',
    pwaInstallNowBtn: 'Aaf jooni',
    shareBtn: 'Lollinde',
    shareTitle: 'Pulaagu — Ɗemngal e Pinal Fulɓe',
    shareText:
      'Yiytu Pulaagu, jaaɓnirgal ngam yeewtidde, firde e janngude Pulaar e calɗi mum.',
    shareCopied: 'Nattaama !',
    shareSuccess: 'Lollinaama !',
    pushBtnLabel: 'Tintine',
    pushModalTitle: 'Tintine push Pulaagu',
    pushModalSubtitle:
      'Heɓ tintinol so konngol kesol ɓeydaama e korpus walla so jaabawol IA arii tawa aɗa huutoroo lowre woɗnde.',
    pushEnableBtn: 'Huɓɓu tintine',
    pushDisableBtn: 'Ñif tintine',
    pushTestBtn: 'Neldu ƴeewndo',
    pushStatusActive: 'Tintine kuɓɓaama',
    pushStatusOff: 'Tintine ñifaama',
    pushStatusDenied: 'Uddaama e jaynirgal ngal',
    pushPrefAiTitle: 'Jaabaaji IA',
    pushPrefAiDesc: 'Tintin so jaabawol arii tawa jaynirgal ngal woni ko caggal.',
    pushPrefCorpusTitle: 'Kesɗitingol korpus',
    pushPrefCorpusDesc: 'Tintin so konngol Pulaar ɓeydaama walla tabitinaama.',
    pushNotifAiTitle: 'Pulaagu jaabiima',
    pushNotifCorpusAddedTitle: 'Konngol kesol e korpus oo',
    pushNotifCorpusValidatedTitle: 'Konngol tabitinaama e korpus oo',
    accTitle: 'Nokku Ballal & Ɗemɗe Maandeeji',
    accSubtitle:
      'Heblanaama yimɓe muumɓe e waasɓe haalde : LSF, ɗemɗe maandeeji Afrik, kollirɗe wideyoo, awataar goongaaɗo e jokkondiral yaawngal.',
    accHonestyTitle: 'Goonga e ɗemɗe maandeeji',
    accHonestyBody:
      'Pulaagu waɗataa firo maandeeji fenaande. Awataar oo hollitta tan ko maandeeji tabitinaaɗi, kadi firgol maandeeji haa binndol ina ñifaama haa karallaagal hoolningal heɓoo.',
    accLargeTextToggle: 'Binndi mawɗi',
    accLangSelectorLabel: 'Suɓo ɗemngal maandeeji',
    accTabAvatar: 'Awataar · Binndol → Maandeeji',
    accTabVideos: 'Wideyooji kollirɗe',
    accTabSignToText: 'Maandeeji → Binndol & Ballal',
    accCoverageValidated: 'Kelme tuugnorgal tabitinaaɗe',
    accCoveragePartial: 'Tabitingol renndo feccere',
    accCoverageReference: 'Anndaama · Awataar ñifaama',
    accAvatarPlaceholder: 'Winndu helmere (yeru : Bonjour, Merci, Aide, Eau, Famille)…',
    accAvatarTranslateBtn: 'Hollit maandeeji tabitinaaɗi',
    accAvatarPlay: 'Jangu',
    accAvatarPause: 'Dartin',
    accAvatarReplay: 'Rutto',
    accAvatarSlow: 'Seeɗa 0,5×',
    accAvatarNormal: 'Tolno 1×',
    accAvatarUnsupportedTitle: 'Firo awataar alaa tawo e ndee ɗemngal',
    accAvatarNoMatch:
      'Alaa helmere e binndol maa nanndunde e maande tabitinaande e ndee ɗemngal. Alaa maande fenaande hollittee.',
    accAvatarUnmatchedWarning: 'Kelme nana e ƴeewto tawo e ɗemngal maandeeji (alaa maande sosaande) :',
    accVideosTitle: 'Kollirɗe maandeeji daawe-daawe',
    accVideosSubtitle:
      'Ƴeewto kala maande daawe-daawe (sifaa junngo, nokku, dille e yeeso) seeɗa walla e tolno goonga.',
    accVideosEmpty:
      'Alaa kollirgol tabitinaangol tawo e ndee ɗemngal maandeeji. Aɗa waawi nanngude wideyoo e kamera maa les ɗoo.',
    accRecordVideoTitle: 'Nanngu wideyoo kollirgol (haaloowo maandeeji)',
    accRecordVideoSubtitle:
      'Nanngu maande e kamera maa ngam ƴeewtaade nde (danndetee ko e kaɓirgal maa tan).',
    accRecordStart: 'Fuɗɗo nanngude wideyoo',
    accRecordStop: 'Dartin nanngugol',
    accSignToTextTitle: 'Firgol Maandeeji → Binndol',
    accSignToTextHonestyTitle: 'Annditgol e koye mum ñifaama (goonga karallaagal)',
    accSignToTextHonestyBody:
      'Karallaagal hannde ngal waawaa tawo annditude LSF walla ɗemɗe maandeeji Afrik tawa juumataa. Pulaagu saliima waɗde firo fenaande, omo hebla tan kamera ngam karallaagal hoolningal garoowal.',
    accCameraTestBtn: 'Ƴeewto kamera',
    accCameraStopBtn: 'Ñif kamera',
    accAacTitle: 'Jokkondiral yaawngal (waasɓe haalde)',
    accAacSubtitle:
      'Suɓo konngol walla winndu ngam hollirde e binndi mawɗi e telefon maa, janngude walla neldude e yeewtere.',
    accAacFullscreenBtn: 'Hollit e binndi mawɗi',
    accAacSendToChatBtn: 'Neldu e yeewtere',
    favTitle: 'Cuɓaaɗi Am',
    favSubtitle:
      'Heɓ ko yaawi konnguɗi korpus, malli e taali Fulɓe ɗi danndu-ɗaa e ndee kaɓirgal.',
    favEmptyTitle: 'Alaa cuɓaaɗi danndaaɗi tawo',
    favEmptyBody:
      'Ɗoɓɓu hoodere e konngol korpus walla mallol ngam danndude ɗum ɗoo, hay so alaa jokkondiral.',
    favSidebarEmpty: 'Ɗoɓɓu hoodere e mallol walla konngol korpus ngam yiyde ɗum ɗoo.',
    favFilterAll: 'Fof',
    favFilterCorpus: 'Deftere konnguɗi',
    favFilterCulture: 'Malli & Pinal',
    favSearchPlaceholder: 'Yiylo e cuɓaaɗi maa…',
    favAddAria: 'Ɓeydu e cuɓaaɗi',
    favRemoveAria: 'Ittu e cuɓaaɗi',
    favSavedTag: 'Suɓaama',
    favOpenCorpus: 'Uddit deftere konnguɗi',
    favOpenCulture: 'Uddit malli & pinal',
    favViewAll: 'Yiy fof',
    favCount: (n: number) => `${n} cuɓaa${n > 1 ? 'ɗi' : 'ngol'}`,
    favClearAll: 'Momtu fof',
    visionTitle: 'Annditgol natal e Pulaar',
    visionSubtitle:
      'Suɓo natal e galleeri telefon maa walla nanngu natal e kamera : Pulaagu ina ƴeewtoo ɗum e koye mum e Pulaar e Farayse.',
    visionPickGalleryBtn: 'Prendre une photo',
    visionPickGalleryDesc: 'Suɓo natal e galleeri telefon maa (galerie)',
    visionOpenCameraBtn: 'Ouvrir la caméra',
    visionOpenCameraDesc: 'Nanngu natal e kamera telefon maa jooni',
    visionPrivacyHint:
      'Yamiroore kamera naamnetee ko so a cuɓiima « Ouvrir la caméra » tan.',
    visionCameraActiveTitle: 'Kamera ina huɓɓi — feewnu natal ngal',
    visionCameraCaptureBtn: 'Nanngu natal ngal',
    visionCameraSwitchBtn: 'Waylu kamera',
    visionCameraCloseBtn: 'Uddu kamera',
    visionCameraRequesting: 'Ina naamnoo yamiroore kamera…',
    visionCameraDeniedError:
      'Yamiroore kamera salaa. Yamir kamera e teelte wanngorde maa walla huutoro « Prendre une photo » ngam suɓaade e galleeri.',
    visionCameraUnsupportedError:
      'Kamera toɗɗaaɗo alaa e ndee wanngorde. Aɗa waawi huutoraade kamera telefon maa les ɗoo walla suɓaade natal e galleeri.',
    visionCameraFallbackBtn: 'Nanngu e kamera telefon maa',
    visionAnalyzingTitle: 'Ina ƴeewtoo natal ngal e koye mum…',
    visionAnalyzingSubtitle: 'Annditgol natal e winndugol jaabawol e Pulaar e Farayse.',
    visionResultPulaarLabel: 'Jaabawol e Pulaar',
    visionResultFrenchLabel: 'Jaabawol e Farayse',
    visionVocabularyTitle: 'Kelme tawaaɗe (Pulaar · Farayse)',
    visionReanalyzeVariantBtn: 'Ƴeewto kadi e ngol calɗi',
    visionClearBtn: 'Natal kesal',
    visionRetryBtn: 'Eto ƴeewtaade kadi',
    visionEmptyStateTitle: 'Alaa natal suɓaa tawo',
    visionEmptyStateBody:
      'Ɗoɓɓu « Prendre une photo » ngam suɓaade e galleeri maa walla « Ouvrir la caméra » ngam nanngude natal kuutorɗo walla nokku.',
    visionInvalidFileError: 'Tiiɗno suɓo fiilde natal moƴƴere (JPG, PNG walla WebP).',
  },
};

const EN_STRINGS: UIStringsMap = {
  ...CORE_UI_STRINGS.fr,
  ...EN_OVERRIDES,
};

export const UI_STRINGS: Record<UILanguage, UIStringsMap> = {
  fr: CORE_UI_STRINGS.fr,
  ff: CORE_UI_STRINGS.ff,
  en: EN_STRINGS,
  ar: { ...EN_STRINGS, ...AR_OVERRIDES },
  zh: { ...EN_STRINGS, ...ZH_OVERRIDES },
  ru: { ...EN_STRINGS, ...RU_OVERRIDES },
};
