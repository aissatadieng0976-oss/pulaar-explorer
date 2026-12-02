// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRightLeft,
  Brain,
  Calculator,
  CheckCircle2,
  Globe,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  computeCommercialTransaction,
  generateMentalMathProblem,
  INDICATIVE_CURRENCIES,
  type CommercialCartItem,
  type MentalMathCategory,
  type MentalMathDifficulty,
  type MentalMathProblem,
} from '../data/quizAndMath';
import manuscriptImg from '../assets/images/pulaar_learning_manuscript_1795496130383.jpg';
import {
  AmountPronunciationBar,
  computeChangeBreakdownForPool,
  CURRENCY_DENOMINATIONS,
  getDenominationsForAnyCurrency,
  InteractiveMoneyComposer,
  mapCurrencyCodeToVisual,
  MoneyPieceSvg,
  type MoneyDenomination,
  type VisualMoneyCurrency,
} from './CurrencyVisualTray';
import { UnlimitedMediaQuizWorkspace } from './UnlimitedMediaQuizWorkspace';
import { VoiceCurrencyConverter, type WorldCurrencyOption } from './VoiceCurrencyConverter';
import type { UILanguage } from '../types/pulaar';

/** Comprehensive indicative EUR reference rates across world currencies (Africa, Europe, Asia, Americas, Oceania). */
const WORLD_EUR_RATES: Record<string, { perEuro: number; decimals?: number }> = {
  XOF: { perEuro: 655.957, decimals: 0 },
  XAF: { perEuro: 655.957, decimals: 0 },
  GNF: { perEuro: 9300, decimals: 0 },
  EUR: { perEuro: 1, decimals: 2 },
  USD: { perEuro: 1.08, decimals: 2 },
  GBP: { perEuro: 0.85, decimals: 2 },
  CHF: { perEuro: 0.96, decimals: 2 },
  CAD: { perEuro: 1.48, decimals: 2 },
  AUD: { perEuro: 1.65, decimals: 2 },
  NZD: { perEuro: 1.8, decimals: 2 },
  JPY: { perEuro: 165, decimals: 0 },
  CNY: { perEuro: 7.8, decimals: 2 },
  INR: { perEuro: 90, decimals: 2 },
  NGN: { perEuro: 1700, decimals: 0 },
  MRU: { perEuro: 43, decimals: 2 },
  GMD: { perEuro: 75, decimals: 2 },
  MAD: { perEuro: 10.8, decimals: 2 },
  DZD: { perEuro: 145, decimals: 0 },
  TND: { perEuro: 3.35, decimals: 2 },
  EGP: { perEuro: 52, decimals: 2 },
  LYD: { perEuro: 5.2, decimals: 2 },
  GHS: { perEuro: 16.5, decimals: 2 },
  KES: { perEuro: 140, decimals: 0 },
  ZAR: { perEuro: 19.8, decimals: 2 },
  ETB: { perEuro: 130, decimals: 2 },
  RWF: { perEuro: 1450, decimals: 0 },
  TZS: { perEuro: 2850, decimals: 0 },
  UGX: { perEuro: 4000, decimals: 0 },
  CDF: { perEuro: 3050, decimals: 0 },
  BIF: { perEuro: 3150, decimals: 0 },
  AOA: { perEuro: 980, decimals: 0 },
  MZN: { perEuro: 69, decimals: 2 },
  MGA: { perEuro: 4950, decimals: 0 },
  KMF: { perEuro: 491.97, decimals: 0 },
  CVE: { perEuro: 110.265, decimals: 0 },
  DJF: { perEuro: 192, decimals: 0 },
  MUR: { perEuro: 50, decimals: 2 },
  SCR: { perEuro: 15, decimals: 2 },
  BWP: { perEuro: 14.8, decimals: 2 },
  NAD: { perEuro: 19.8, decimals: 2 },
  ZMW: { perEuro: 29, decimals: 2 },
  MWK: { perEuro: 1870, decimals: 0 },
  SLE: { perEuro: 24.5, decimals: 2 },
  LRD: { perEuro: 210, decimals: 0 },
  SOS: { perEuro: 615, decimals: 0 },
  SDG: { perEuro: 650, decimals: 0 },
  SSP: { perEuro: 1650, decimals: 0 },
  ERN: { perEuro: 16.2, decimals: 2 },
  STN: { perEuro: 24.5, decimals: 2 },
  LSL: { perEuro: 19.8, decimals: 2 },
  SZL: { perEuro: 19.8, decimals: 2 },
  ZWG: { perEuro: 28, decimals: 2 },
  SAR: { perEuro: 4.05, decimals: 2 },
  AED: { perEuro: 3.97, decimals: 2 },
  QAR: { perEuro: 3.93, decimals: 2 },
  KWD: { perEuro: 0.33, decimals: 2 },
  BHD: { perEuro: 0.41, decimals: 2 },
  OMR: { perEuro: 0.42, decimals: 2 },
  JOD: { perEuro: 0.77, decimals: 2 },
  LBP: { perEuro: 96500, decimals: 0 },
  ILS: { perEuro: 4.0, decimals: 2 },
  IQD: { perEuro: 1415, decimals: 0 },
  IRR: { perEuro: 45500, decimals: 0 },
  TRY: { perEuro: 37, decimals: 2 },
  RUB: { perEuro: 102, decimals: 2 },
  UAH: { perEuro: 44.5, decimals: 2 },
  PLN: { perEuro: 4.3, decimals: 2 },
  CZK: { perEuro: 25.2, decimals: 2 },
  HUF: { perEuro: 400, decimals: 0 },
  RON: { perEuro: 4.97, decimals: 2 },
  BGN: { perEuro: 1.96, decimals: 2 },
  SEK: { perEuro: 11.4, decimals: 2 },
  NOK: { perEuro: 11.7, decimals: 2 },
  DKK: { perEuro: 7.46, decimals: 2 },
  ISK: { perEuro: 149, decimals: 0 },
  RSD: { perEuro: 117, decimals: 0 },
  ALL: { perEuro: 99, decimals: 0 },
  BAM: { perEuro: 1.96, decimals: 2 },
  MKD: { perEuro: 61.5, decimals: 2 },
  MDL: { perEuro: 19.5, decimals: 2 },
  GEL: { perEuro: 2.95, decimals: 2 },
  AMD: { perEuro: 420, decimals: 0 },
  AZN: { perEuro: 1.84, decimals: 2 },
  BYN: { perEuro: 3.55, decimals: 2 },
  BRL: { perEuro: 6.1, decimals: 2 },
  MXN: { perEuro: 21.5, decimals: 2 },
  ARS: { perEuro: 1080, decimals: 0 },
  CLP: { perEuro: 1020, decimals: 0 },
  COP: { perEuro: 4650, decimals: 0 },
  PEN: { perEuro: 4.05, decimals: 2 },
  UYU: { perEuro: 45, decimals: 2 },
  PYG: { perEuro: 8400, decimals: 0 },
  BOB: { perEuro: 7.45, decimals: 2 },
  VES: { perEuro: 48, decimals: 2 },
  CRC: { perEuro: 550, decimals: 0 },
  DOP: { perEuro: 65, decimals: 2 },
  GTQ: { perEuro: 8.35, decimals: 2 },
  HNL: { perEuro: 27, decimals: 2 },
  NIO: { perEuro: 39.8, decimals: 2 },
  PAB: { perEuro: 1.08, decimals: 2 },
  JMD: { perEuro: 170, decimals: 0 },
  HTG: { perEuro: 142, decimals: 0 },
  TTD: { perEuro: 7.3, decimals: 2 },
  BBD: { perEuro: 2.16, decimals: 2 },
  BSD: { perEuro: 1.08, decimals: 2 },
  XCD: { perEuro: 2.92, decimals: 2 },
  CUP: { perEuro: 26, decimals: 2 },
  KRW: { perEuro: 1500, decimals: 0 },
  HKD: { perEuro: 8.4, decimals: 2 },
  TWD: { perEuro: 34.8, decimals: 0 },
  SGD: { perEuro: 1.45, decimals: 2 },
  MYR: { perEuro: 4.75, decimals: 2 },
  THB: { perEuro: 37.2, decimals: 2 },
  IDR: { perEuro: 17100, decimals: 0 },
  PHP: { perEuro: 62.5, decimals: 2 },
  VND: { perEuro: 27400, decimals: 0 },
  PKR: { perEuro: 300, decimals: 0 },
  BDT: { perEuro: 129, decimals: 0 },
  LKR: { perEuro: 320, decimals: 0 },
  NPR: { perEuro: 144, decimals: 0 },
  MMK: { perEuro: 2270, decimals: 0 },
  KHR: { perEuro: 4400, decimals: 0 },
  LAK: { perEuro: 23700, decimals: 0 },
  MNT: { perEuro: 3700, decimals: 0 },
  KZT: { perEuro: 530, decimals: 0 },
  UZS: { perEuro: 13800, decimals: 0 },
  KGS: { perEuro: 94, decimals: 0 },
  TJS: { perEuro: 11.6, decimals: 2 },
  TMT: { perEuro: 3.8, decimals: 2 },
  AFN: { perEuro: 75, decimals: 0 },
  BND: { perEuro: 1.45, decimals: 2 },
  MVR: { perEuro: 16.7, decimals: 2 },
  BTN: { perEuro: 90, decimals: 2 },
  FJD: { perEuro: 2.45, decimals: 2 },
  PGK: { perEuro: 4.25, decimals: 2 },
  WST: { perEuro: 2.98, decimals: 2 },
  TOP: { perEuro: 2.55, decimals: 2 },
  VUV: { perEuro: 129, decimals: 0 },
  SBD: { perEuro: 9.1, decimals: 2 },
};

export type CommercialToolSection = 'calculator' | 'converter' | 'mental' | 'quiz';

interface CommercialToolsWorkspaceProps {
  uiLanguage: UILanguage;
  billingToken?: string | null;
  initialTool?: CommercialToolSection;
}

interface ToolsCopy {
  kicker: string;
  heroTitle: string;
  heroSubtitle: string;
  tabCalc: string;
  tabConverter: string;
  tabMental: string;
  tabQuiz: string;
  registerTitle: string;
  registerSubtitle: string;
  exampleBtn: string;
  addItemBtn: string;
  discountLabel: string;
  tenderedLabel: string;
  costLabel: string;
  optionalPlaceholder: string;
  quickBillsLabel: string;
  resetZero: string;
  exactTotalLabel: string;
  subtotalLabel: string;
  discountLineLabel: string;
  totalDueLabel: string;
  exactPaymentLabel: string;
  changeDueLabel: string;
  breakdownLabel: string;
  shortfallLabel: string;
  marginLabel: string;
  deficitLabel: string;
  newRegisterBtn: string;
  converterTitle: string;
  amountLabel: string;
  fromLabel: string;
  toLabel: string;
  mentalTitle: string;
  mentalSubtitle: string;
  scoreLabel: string;
  billGivenLabel: string;
  answerPlaceholder: string;
  verifyBtn: string;
  newExerciseBtn: string;
  exactAnswerTitle: string;
  wrongAnswerPrefix: string;
  levelPrefix: string;
  levels: Record<MentalMathDifficulty, string>;
  categories: Record<MentalMathCategory, string>;
}

const TOOLS_COPY: Record<UILanguage, ToolsCopy> = {
  fr: {
    kicker: 'Outil financier du quotidien · Calcul illimité & Quiz multilingues ∞',
    heroTitle: 'Calcul & Rendu de Monnaie, Calcul mental & Quiz ∞',
    heroSubtitle: 'Caisse de commerce sobre et précise couvrant les 195 pays et toutes les devises du monde (FCFA, GNF, EUR, USD, MAD, GBP, JPY, NGN, ZAR…), prononciation vocale en Pulaar et quiz illimités.',
    tabCalc: 'Calcul & Rendu de Monnaie',
    tabConverter: 'Convertisseur écrit & vocal (195 pays)',
    tabMental: 'Entraînement Caisse & Calcul mental ∞',
    tabQuiz: 'Quiz universels ∞ (Illimité)',
    registerTitle: 'Caisse & Encaissement',
    registerSubtitle: 'Saisie directe des prix ou composition rapide par coupures officielles',
    exampleBtn: 'Exemple 3 750 / 5 000',
    addItemBtn: 'Ajouter une ligne',
    discountLabel: 'Remise (%)',
    tenderedLabel: 'Montant remis',
    costLabel: 'Coût d’achat (marge)',
    optionalPlaceholder: 'Optionnel',
    quickBillsLabel: 'Coupures rapides',
    resetZero: 'Remettre à 0',
    exactTotalLabel: 'Décompte exact',
    subtotalLabel: 'Sous-total',
    discountLineLabel: 'Remise commerciale',
    totalDueLabel: 'Total à encaisser',
    exactPaymentLabel: 'Règlement exact',
    changeDueLabel: 'Monnaie à rendre',
    breakdownLabel: 'Répartition optimale en coupures & pièces :',
    shortfallLabel: 'Solde manquant',
    marginLabel: 'Marge nette estimée',
    deficitLabel: 'Déficit estimé',
    newRegisterBtn: 'Nouvelle opération de caisse',
    converterTitle: 'Convertisseur multi-devises indicatif',
    amountLabel: 'Montant',
    fromLabel: 'Devise source',
    toLabel: 'Devise cible',
    mentalTitle: 'Entraînement Caisse & Calcul mental illimité',
    mentalSubtitle: 'Enchaînez les exercices à l’infini sans chronomètre : composez la monnaie avec les billets officiels ou saisissez le montant directement.',
    scoreLabel: 'Score',
    billGivenLabel: 'Billet remis',
    answerPlaceholder: 'Saisissez le montant…',
    verifyBtn: 'Vérifier',
    newExerciseBtn: 'Nouvel exercice (∞)',
    exactAnswerTitle: 'Exact ! Montant vérifié.',
    wrongAnswerPrefix: 'La bonne réponse était',
    levelPrefix: 'Niveau :',
    levels: { accessible: 'Accessible', intermediaire: 'Intermédiaire', avance: 'Avancé' },
    categories: {
      monnaie: 'Monnaie à rendre',
      addition: 'Additions',
      soustraction: 'Soustractions',
      multiplication: 'Multiplications',
      division: 'Divisions exactes',
      pourcentage: 'Pourcentages',
      suite: 'Suites logiques',
      quotidien: 'Situations commerciales',
    },
  },
  ff: {
    kicker: 'Kuutorgal kaalis ñalnde kala · Hiisa alaa keeri & Ƴeewndo ∞',
    heroTitle: 'Hiisa & Ruttugol Kaalis, Hiisa hakkille & Ƴeewndo ∞',
    heroSubtitle: 'Keesu yeeyooɓe laaɓtuɗo e kaayitaaji kaalis laawɗuɗi (XOF/XAF, GNF, EUR, USD, NGN), janngugol limooje e daande Pulaar, e ƴeewndo alaa keeri e nate e daande.',
    tabCalc: 'Hiisa & Ruttugol Kaalis',
    tabConverter: 'Wayloore Kaalis (Winndande & Daande)',
    tabMental: 'Ekkoragol Keesu & Hiisa hakkille ∞',
    tabQuiz: 'Ƴeewndo winndere ∞ (Alaa keeri)',
    registerTitle: 'Keesu & Njoɓdi',
    registerSubtitle: 'Winndu coggu walla cuɓo kaayitaaji kaalis laawɗuɗi',
    exampleBtn: 'Yeru 3 750 / 5 000',
    addItemBtn: 'Ɓeydu huunde',
    discountLabel: 'Ustagol (%)',
    tenderedLabel: 'Kaalis dokkaaɗo',
    costLabel: 'Coggu coodgol',
    optionalPlaceholder: 'So a yiɗii',
    quickBillsLabel: 'Kaayitaaji kaalis yaawɗi',
    resetZero: 'Rutto to 0',
    exactTotalLabel: 'Hiisa laaɓtuɗo',
    subtotalLabel: 'Tolno adanngo',
    discountLineLabel: 'Ustagol coggu',
    totalDueLabel: 'Kuuɓal yoɓetengal',
    exactPaymentLabel: 'Njoɓdi fotndi',
    changeDueLabel: 'Kaalis rutteteengol',
    breakdownLabel: 'Peccitagol e kaayitaaji e mbuuɗi :',
    shortfallLabel: 'Kaalis ŋakkungol',
    marginLabel: 'Nafa teskaande',
    deficitLabel: 'Ŋakkeende teskaande',
    newRegisterBtn: 'Fuɗɗito hiisa keso',
    converterTitle: 'Wayloore kaalis leyɗeele',
    amountLabel: 'Tolno kaalis',
    fromLabel: 'Kaalis iwdi',
    toLabel: 'Kaalis faandaare',
    mentalTitle: 'Ekkoragol Keesu & Hiisa hakkille alaa keeri',
    mentalSubtitle: 'Jokku ekkoragol alaa keeri : cuɓo kaayitaaji kaalis walla winndu limoore ndee.',
    scoreLabel: 'Toɓɓe',
    billGivenLabel: 'Kaayit dokkaaɗo',
    answerPlaceholder: 'Winndu jaabawol maa…',
    verifyBtn: 'Ƴeewto',
    newExerciseBtn: 'Ekkoragol kesol (∞)',
    exactAnswerTitle: 'A feewnii ! Hiisa oo ina laaɓi.',
    wrongAnswerPrefix: 'Jaabawol feewngol ngol ko',
    levelPrefix: 'Tolno :',
    levels: { accessible: 'Weeɓngo', intermediaire: 'Hakkundeejo', avance: 'Toowngo' },
    categories: {
      monnaie: 'Kaalis rutteteengol',
      addition: 'Ɓeydugol',
      soustraction: 'Ustugol',
      multiplication: 'Cowgol',
      division: 'Peccugol',
      pourcentage: 'Teemedere (%)',
      suite: 'Jokkondiral limooje',
      quotidien: 'Golle njulaagu',
    },
  },
  en: {
    kicker: 'Everyday Financial Tool · Unlimited Math & Multilingual Quiz ∞',
    heroTitle: 'Cash Register & Change, Mental Math & Quiz ∞',
    heroSubtitle: 'Clean commercial register with official banknotes & coins (XOF/XAF, GNF, EUR, USD, NGN), Pulaar & French vocal amount readout, and unlimited visual-audio quizzes.',
    tabCalc: 'Register & Change Calculator',
    tabConverter: 'Written & Voice Converter (195)',
    tabMental: 'Cashier & Mental Math Training ∞',
    tabQuiz: 'Universal Quiz ∞ (Unlimited)',
    registerTitle: 'Register & Checkout',
    registerSubtitle: 'Enter prices directly or tap official banknotes',
    exampleBtn: 'Example 3,750 / 5,000',
    addItemBtn: 'Add line item',
    discountLabel: 'Discount (%)',
    tenderedLabel: 'Amount tendered',
    costLabel: 'Cost price (margin)',
    optionalPlaceholder: 'Optional',
    quickBillsLabel: 'Quick banknotes',
    resetZero: 'Reset to 0',
    exactTotalLabel: 'Exact settlement',
    subtotalLabel: 'Subtotal',
    discountLineLabel: 'Discount',
    totalDueLabel: 'Total due',
    exactPaymentLabel: 'Exact payment',
    changeDueLabel: 'Change due',
    breakdownLabel: 'Optimal bills & coins breakdown:',
    shortfallLabel: 'Balance remaining',
    marginLabel: 'Estimated net margin',
    deficitLabel: 'Estimated shortfall',
    newRegisterBtn: 'New register transaction',
    converterTitle: 'Indicative Multi-Currency Converter',
    amountLabel: 'Amount',
    fromLabel: 'From currency',
    toLabel: 'To currency',
    mentalTitle: 'Unlimited Cashier & Mental Math Practice',
    mentalSubtitle: 'Practice endlessly without timers: assemble change using official bills & coins or type the exact amount.',
    scoreLabel: 'Score',
    billGivenLabel: 'Bill received',
    answerPlaceholder: 'Enter amount…',
    verifyBtn: 'Check',
    newExerciseBtn: 'New exercise (∞)',
    exactAnswerTitle: 'Correct! Verified amount.',
    wrongAnswerPrefix: 'The correct answer was',
    levelPrefix: 'Level:',
    levels: { accessible: 'Accessible', intermediaire: 'Intermediate', avance: 'Advanced' },
    categories: {
      monnaie: 'Making change',
      addition: 'Additions',
      soustraction: 'Subtractions',
      multiplication: 'Multiplications',
      division: 'Exact divisions',
      pourcentage: 'Percentages',
      suite: 'Number patterns',
      quotidien: 'Commercial math',
    },
  },
  ar: {
    kicker: 'أداة مالية يومية · حساب غير محدود واختبارات متعددة اللغات ∞',
    heroTitle: 'الحساب وردّ الباقي، الحساب الذهني والاختبارات ∞',
    heroSubtitle: 'صندوق تجاري دقيق بالأوراق النقدية الرسمية (XOF/XAF، GNF، EUR، USD، NGN) مع النطق الصوتي واختبارات لا نهائية بالصور والصوت.',
    tabCalc: 'الحساب وردّ الباقي',
    tabConverter: 'محوّل العملات الكتابي والصوتي',
    tabMental: 'تدريب الصندوق والحساب الذهني ∞',
    tabQuiz: 'اختبارات عالمية ∞ (بلا حدود)',
    registerTitle: 'الصندوق والتحصيل',
    registerSubtitle: 'أدخل الأسعار مباشرة أو استخدم الأوراق النقدية الرسمية',
    exampleBtn: 'مثال 3750 / 5000',
    addItemBtn: 'إضافة صنف',
    discountLabel: 'الخصم (%)',
    tenderedLabel: 'المبلغ المدفوع',
    costLabel: 'تكلفة الشراء',
    optionalPlaceholder: 'اختياري',
    quickBillsLabel: 'الأوراق النقدية السريعة',
    resetZero: 'إعادة إلى 0',
    exactTotalLabel: 'الحساب الدقيق',
    subtotalLabel: 'المجموع الفرعي',
    discountLineLabel: 'الخصم التجاري',
    totalDueLabel: 'الإجمالي المستحق',
    exactPaymentLabel: 'دفع مطابق تماماً',
    changeDueLabel: 'الباقي المستحق',
    breakdownLabel: 'توزيع الأوراق والعملات المعدنية:',
    shortfallLabel: 'المبلغ المتبقي',
    marginLabel: 'الربح الصافي التقديري',
    deficitLabel: 'العجز التقديري',
    newRegisterBtn: 'عملية صندوق جديدة',
    converterTitle: 'محوّل العملات الاسترشادي',
    amountLabel: 'المبلغ',
    fromLabel: 'من عملة',
    toLabel: 'إلى عملة',
    mentalTitle: 'تدريب الصندوق والحساب الذهني بلا حدود',
    mentalSubtitle: 'تدرّب بلا حدود وبدون مؤقّت: كوّن الباقي بالأوراق النقدية أو أدخل القيمة مباشرة.',
    scoreLabel: 'النتيجة',
    billGivenLabel: 'الورقة المقدّمة',
    answerPlaceholder: 'أدخل الإجابة…',
    verifyBtn: 'تحقق',
    newExerciseBtn: 'تمرين جديد (∞)',
    exactAnswerTitle: 'صحيح! مبلغ دقيق.',
    wrongAnswerPrefix: 'الإجابة الصحيحة كانت',
    levelPrefix: 'المستوى:',
    levels: { accessible: 'ميسّر', intermediaire: 'متوسط', avance: 'متقدم' },
    categories: {
      monnaie: 'ردّ الباقي',
      addition: 'الجمع',
      soustraction: 'الطرح',
      multiplication: 'الضرب',
      division: 'القسمة الدقيقة',
      pourcentage: 'النسب المئوية',
      suite: 'المتتاليات',
      quotidien: 'حسابات تجارية',
    },
  },
  zh: {
    kicker: '日常金融工具 · 无限计算与多语言问答 ∞',
    heroTitle: '商业收银找零、心算与无限问答 ∞',
    heroSubtitle: '优雅实用的商业收银台，支持官方纸币与硬币（XOF/XAF、GNF、EUR、USD、NGN）、普拉尔语语音报数及无限图文语音问答。',
    tabCalc: '收银与找零计算',
    tabConverter: '文字与语音汇率换算 (195国)',
    tabMental: '收银与心算训练 ∞',
    tabQuiz: '全球无限问答 ∞',
    registerTitle: '收银与结账',
    registerSubtitle: '直接输入价格或点击官方纸币快速组合',
    exampleBtn: '示例 3 750 / 5 000',
    addItemBtn: '添加商品',
    discountLabel: '折扣 (%)',
    tenderedLabel: '实收金额',
    costLabel: '采购成本',
    optionalPlaceholder: '可选',
    quickBillsLabel: '常用纸币',
    resetZero: '清零',
    exactTotalLabel: '精确结算',
    subtotalLabel: '小计',
    discountLineLabel: '商业折扣',
    totalDueLabel: '应收总额',
    exactPaymentLabel: '正好付清',
    changeDueLabel: '应找零钱',
    breakdownLabel: '最佳纸币与硬币组合：',
    shortfallLabel: '尚缺金额',
    marginLabel: '预计净利',
    deficitLabel: '预计亏损',
    newRegisterBtn: '新建收银',
    converterTitle: '参考汇率换算器',
    amountLabel: '金额',
    fromLabel: '原币种',
    toLabel: '目标币种',
    mentalTitle: '无限收银找零与心算练习',
    mentalSubtitle: '无计时器压力，用官方纸币硬币组合找零或直接输入结果。',
    scoreLabel: '得分',
    billGivenLabel: '顾客付款纸币',
    answerPlaceholder: '输入答案…',
    verifyBtn: '验证',
    newExerciseBtn: '下一道练习 (∞)',
    exactAnswerTitle: '完全正确！',
    wrongAnswerPrefix: '正确答案是',
    levelPrefix: '难度：',
    levels: { accessible: '入门', intermediaire: '中级', avance: '进阶' },
    categories: {
      monnaie: '找零练习',
      addition: '加法',
      soustraction: '减法',
      multiplication: '乘法',
      division: '整除',
      pourcentage: '百分比',
      suite: '逻辑数列',
      quotidien: '商业应用',
    },
  },
  ru: {
    kicker: 'Финансовый инструмент · Безлимитный счёт и викторины ∞',
    heroTitle: 'Касса и сдача, устный счёт и викторины ∞',
    heroSubtitle: 'Точный коммерческий расчёт с официальными купюрами (XOF/XAF, GNF, EUR, USD, NGN), озвучкой сумм и бесконечными викторинами.',
    tabCalc: 'Касса и расчёт сдачи',
    tabConverter: 'Текстовый и голосовой конвертер',
    tabMental: 'Тренировка сдачи и устный счёт ∞',
    tabQuiz: 'Универсальная викторина ∞',
    registerTitle: 'Касса и оплата',
    registerSubtitle: 'Введите цены вручную или выберите официальные купюры',
    exampleBtn: 'Пример 3 750 / 5 000',
    addItemBtn: 'Добавить позицию',
    discountLabel: 'Скидка (%)',
    tenderedLabel: 'Получено от клиента',
    costLabel: 'Себестоимость',
    optionalPlaceholder: 'Необязательно',
    quickBillsLabel: 'Быстрые купюры',
    resetZero: 'Сбросить в 0',
    exactTotalLabel: 'Точный расчёт',
    subtotalLabel: 'Промежуточный итог',
    discountLineLabel: 'Скидка',
    totalDueLabel: 'К оплате',
    exactPaymentLabel: 'Точная оплата',
    changeDueLabel: 'Сдача клиенту',
    breakdownLabel: 'Оптимальный набор купюр и монет:',
    shortfallLabel: 'Не хватает',
    marginLabel: 'Ожидаемая прибыль',
    deficitLabel: 'Ожидаемый убыток',
    newRegisterBtn: 'Новая операция',
    converterTitle: 'Ориентировочный конвертер валют',
    amountLabel: 'Сумма',
    fromLabel: 'Из валюты',
    toLabel: 'В валюту',
    mentalTitle: 'Безлимитная тренировка кассы и устного счёта',
    mentalSubtitle: 'Тренируйтесь без таймера: собирайте сдачу купюрами или вводите сумму напрямую.',
    scoreLabel: 'Счёт',
    billGivenLabel: 'Полученная купюра',
    answerPlaceholder: 'Введите ответ…',
    verifyBtn: 'Проверить',
    newExerciseBtn: 'Новое задание (∞)',
    exactAnswerTitle: 'Верно! Сумма подтверждена.',
    wrongAnswerPrefix: 'Правильный ответ:',
    levelPrefix: 'Уровень:',
    levels: { accessible: 'Доступный', intermediaire: 'Средний', avance: 'Продвинутый' },
    categories: {
      monnaie: 'Расчёт сдачи',
      addition: 'Сложение',
      soustraction: 'Вычитание',
      multiplication: 'Умножение',
      division: 'Точное деление',
      pourcentage: 'Проценты',
      suite: 'Последовательности',
      quotidien: 'Торговые задачи',
    },
  },
};

export const CommercialToolsWorkspace: React.FC<CommercialToolsWorkspaceProps> = ({
  uiLanguage,
  billingToken,
  initialTool = 'calculator',
}) => {
  const t = TOOLS_COPY[uiLanguage] || TOOLS_COPY.fr;
  const [activeTool, setActiveTool] = useState<CommercialToolSection>(initialTool);

  useEffect(() => {
    setActiveTool(initialTool);
  }, [initialTool]);

  // ==================== 1. COMMERCIAL REGISTER & CHANGE CALCULATOR (ALL 195 COUNTRIES / WORLD CURRENCIES) ====================
  const [worldCurrencies, setWorldCurrencies] = useState<WorldCurrencyOption[]>(() =>
    INDICATIVE_CURRENCIES.map((c) => ({
      code: c.code,
      nameFr: c.nameFr,
      symbol: c.symbol,
      countriesLabel: c.nameFr,
      perEuro: c.perEuro,
      decimals: c.decimals,
    }))
  );
  const [countrySearch, setCountrySearch] = useState('');
  const [currencyCode, setCurrencyCode] = useState<string>('XOF');
  const [items, setItems] = useState<CommercialCartItem[]>([
    { id: 'item-1', label: 'Article 1', unitPrice: 3750, quantity: 1 },
  ]);
  const [discountPct, setDiscountPct] = useState<string>('0');
  const [amountTendered, setAmountTendered] = useState<string>('5000');
  const [costPrice, setCostPrice] = useState<string>('');

  const [convAmount, setConvAmount] = useState<string>('10000');
  const [convFrom, setConvFrom] = useState<string>('XOF');
  const [convTo, setConvTo] = useState<string>('EUR');

  // Hydrate all 195 countries' official currencies from /api/countries
  useEffect(() => {
    let active = true;
    void fetch('/api/countries')
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          payload: {
            countries?: Array<{
              nameFr: string;
              currencies?: Array<{ code: string; name: string; symbol: string }>;
            }>;
          } | null
        ) => {
          if (!active || !payload?.countries?.length) return;
          const byCode = new Map<
            string,
            { code: string; nameFr: string; symbol: string; countries: string[] }
          >();

          // Seed core priority currencies first
          for (const base of INDICATIVE_CURRENCIES) {
            byCode.set(base.code, {
              code: base.code,
              nameFr: base.nameFr.replace(/\s*\(indicatif\)/gi, ''),
              symbol: base.symbol,
              countries: [],
            });
          }

          for (const country of payload.countries) {
            for (const cur of country.currencies || []) {
              const code = (cur.code || '').toUpperCase().trim();
              if (!code) continue;
              const existing = byCode.get(code);
              if (existing) {
                if (!existing.countries.includes(country.nameFr)) {
                  existing.countries.push(country.nameFr);
                }
              } else {
                byCode.set(code, {
                  code,
                  nameFr: cur.name || code,
                  symbol: cur.symbol || code,
                  countries: [country.nameFr],
                });
              }
            }
          }

          const priorityOrder = ['XOF', 'XAF', 'GNF', 'EUR', 'USD', 'GBP', 'CHF', 'CAD', 'MAD', 'NGN', 'MRU', 'GMD', 'GHS', 'KES', 'ZAR', 'EGP', 'DZD', 'TND', 'JPY', 'CNY', 'INR', 'BRL', 'AED', 'SAR'];
          const list: WorldCurrencyOption[] = Array.from(byCode.values()).map((entry) => {
            const rateMeta = WORLD_EUR_RATES[entry.code];
            const perEuro = rateMeta?.perEuro ?? 10;
            const decimals = rateMeta?.decimals ?? (perEuro >= 100 ? 0 : 2);
            const countriesPreview =
              entry.countries.length > 0
                ? entry.countries.slice(0, 4).join(', ') +
                  (entry.countries.length > 4 ? ` (+${entry.countries.length - 4})` : '')
                : entry.nameFr;
            return {
              code: entry.code,
              nameFr: entry.nameFr,
              symbol: entry.symbol,
              countriesLabel: countriesPreview,
              perEuro,
              decimals,
            };
          });

          list.sort((a, b) => {
            const ia = priorityOrder.indexOf(a.code);
            const ib = priorityOrder.indexOf(b.code);
            if (ia !== -1 && ib !== -1) return ia - ib;
            if (ia !== -1) return -1;
            if (ib !== -1) return 1;
            return a.code.localeCompare(b.code);
          });

          setWorldCurrencies(list);
        }
      )
      .catch(() => {
        // Keep base currencies fallback
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredWorldCurrencies = useMemo(() => {
    const q = countrySearch
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
    if (!q) return worldCurrencies;
    return worldCurrencies.filter((c) => {
      const hay = `${c.code} ${c.nameFr} ${c.symbol} ${c.countriesLabel}`
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [countrySearch, worldCurrencies]);

  const activeCurrency = useMemo(
    () => worldCurrencies.find((c) => c.code === currencyCode) || worldCurrencies[0],
    [worldCurrencies, currencyCode]
  );

  const calc = useMemo(
    () =>
      computeCommercialTransaction({
        items,
        discountPercent: Number(discountPct) || 0,
        amountTendered: Number(amountTendered) || 0,
        costPrice: costPrice.trim() === '' ? null : Number(costPrice),
      }),
    [items, discountPct, amountTendered, costPrice]
  );

  const formatMoney = (val: number, cur = activeCurrency) =>
    `${val.toLocaleString('fr-FR', {
      minimumFractionDigits: cur.decimals > 0 && !Number.isInteger(val) ? cur.decimals : 0,
      maximumFractionDigits: cur.decimals,
    })} ${cur.symbol}`;

  // ==================== 2. UNLIMITED EXECUTIVE MENTAL MATH & CHANGE PRACTICE ====================
  const [mathCategory, setMathCategory] = useState<MentalMathCategory>('monnaie');
  const [mathDifficulty, setMathDifficulty] = useState<MentalMathDifficulty>('accessible');
  const [mathCurrency, setMathCurrency] = useState<VisualMoneyCurrency>('XOF');
  const [problem, setProblem] = useState<MentalMathProblem>(() =>
    generateMentalMathProblem('monnaie', 'accessible', 'XOF')
  );
  const [mathInput, setMathInput] = useState('');
  const [selectedChangePieces, setSelectedChangePieces] = useState<MoneyDenomination[]>([]);
  const [mathFeedback, setMathFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [mathStats, setMathStats] = useState({ correct: 0, total: 0 });

  const loadNextMath = (
    cat: MentalMathCategory = mathCategory,
    diff: MentalMathDifficulty = mathDifficulty,
    cur: VisualMoneyCurrency = mathCurrency
  ) => {
    setProblem(generateMentalMathProblem(cat, diff, cur));
    setMathInput('');
    setSelectedChangePieces([]);
    setMathFeedback('idle');
  };

  const handleAddChangePiece = (denom: MoneyDenomination) => {
    const nextPieces = [...selectedChangePieces, denom];
    setSelectedChangePieces(nextPieces);
    const total = Math.round(nextPieces.reduce((s, p) => s + p.value, 0) * 100) / 100;
    setMathInput(String(total));
    if (mathFeedback !== 'idle') setMathFeedback('idle');
  };

  const handleRemoveLastChangePiece = () => {
    const nextPieces = selectedChangePieces.slice(0, -1);
    setSelectedChangePieces(nextPieces);
    const total = Math.round(nextPieces.reduce((s, p) => s + p.value, 0) * 100) / 100;
    setMathInput(nextPieces.length > 0 ? String(total) : '');
    if (mathFeedback !== 'idle') setMathFeedback('idle');
  };

  const handleClearChangePieces = () => {
    setSelectedChangePieces([]);
    setMathInput('');
    if (mathFeedback !== 'idle') setMathFeedback('idle');
  };

  const handleCheckMath = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(mathInput.replace(/\s+/g, '').replace(',', '.'));
    if (!Number.isFinite(parsed)) return;
    const isCorrect = Math.abs(parsed - problem.answer) < 0.001;
    setMathFeedback(isCorrect ? 'correct' : 'wrong');
    setMathStats((prev) => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const visualCalcCurrency = mapCurrencyCodeToVisual(currencyCode);
  const activeCurrencyDenoms = useMemo(
    () =>
      getDenominationsForAnyCurrency(
        activeCurrency.code,
        activeCurrency.symbol,
        activeCurrency.perEuro
      ),
    [activeCurrency]
  );
  const calcChangeBreakdown = useMemo(
    () => computeChangeBreakdownForPool(calc.changeDue, activeCurrencyDenoms),
    [calc.changeDue, activeCurrencyDenoms]
  );

  const problemTenderedDenom = useMemo(() => {
    if (problem.category !== 'monnaie' || !problem.tenderedAmount) return null;
    const cur = problem.moneyCurrency || mathCurrency;
    return (
      CURRENCY_DENOMINATIONS[cur].find(
        (d) => d.kind === 'bill' && Math.abs(d.value - (problem.tenderedAmount || 0)) < 0.001
      ) || null
    );
  }, [problem, mathCurrency]);

  return (
    <div className="w-full pb-14 bg-[#FAF5EA] dark:bg-[#071410] min-h-full">
      {/* Sober Executive Forest-Green & Brushed-Gold Header Banner */}
      <section className="relative overflow-hidden bg-[#06261C] text-[#FAF5EA] border-b border-[#D4B059]/45">
        <img
          src={manuscriptImg}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#06261C]/96 via-[#06261C]/88 to-[#0D3B2E]/78"
        />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E5C675]">
            {t.kicker}
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-bold leading-snug text-[#FAF5EA]">
            {t.heroTitle}
          </h1>
          <p className="text-xs sm:text-sm text-[#FAF5EA]/85 max-w-2xl leading-relaxed">
            {t.heroSubtitle}
          </p>
        </div>
      </section>

      {/* Navigation Tabs (100% Translated, Zero Fixed Limit Numbers) */}
      <div className="sticky top-0 z-20 bg-[#FAF5EA]/95 dark:bg-[#071410]/95 backdrop-blur-md border-b border-[#E2D3B5] dark:border-[#1F352C]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 overflow-x-auto py-2.5">
          {(
            [
              ['calculator', t.tabCalc, Calculator],
              ['converter', t.tabConverter, ArrowRightLeft],
              ['mental', t.tabMental, Brain],
              ['quiz', t.tabQuiz, Sparkles],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTool(id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold min-h-[42px] whitespace-nowrap shrink-0 border transition-colors ${
                activeTool === id
                  ? 'bg-[#06261C] dark:bg-[#D4B059] text-[#EED285] dark:text-[#06261C] border-[#D4B059]/60'
                  : 'bg-transparent border-transparent text-[#3D4C46] dark:text-[#B4C8BF] hover:bg-[#EFE5D1] dark:hover:bg-[#11261E]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* ==================== TAB 1: COMMERCIAL REGISTER & CHANGE CALCULATOR ==================== */}
        {activeTool === 'calculator' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Left: Register Entry & Banknotes */}
              <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#0E201A] border border-[#DFC996]/80 dark:border-[#1F352C] p-5 sm:p-6 space-y-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFE5D1] dark:border-[#1F352C]">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
                      {t.registerTitle}
                    </h2>
                    <p className="text-[11px] text-[#53635C] dark:text-[#9DB2A8]">
                      {t.registerSubtitle}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    <div className="relative flex-1 sm:flex-initial">
                      <Search className="w-3.5 h-3.5 text-[#8C5B2B] dark:text-[#E5C675] absolute start-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        value={countrySearch}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCountrySearch(val);
                          const q = val
                            .normalize('NFD')
                            .replace(/[\u0300-\u036f]/g, '')
                            .toLowerCase()
                            .trim();
                          if (q.length >= 2) {
                            const hit = worldCurrencies.find((c) =>
                              `${c.code} ${c.nameFr} ${c.countriesLabel}`
                                .normalize('NFD')
                                .replace(/[\u0300-\u036f]/g, '')
                                .toLowerCase()
                                .includes(q)
                            );
                            if (hit) setCurrencyCode(hit.code);
                          }
                        }}
                        placeholder="Pays ou devise (195 pays)…"
                        aria-label="Rechercher un pays ou une devise parmi les 195 pays"
                        className="w-full sm:w-44 ps-8 pe-2.5 py-1.5 rounded-xl border border-[#D4B059]/55 dark:border-[#244237] bg-[#FAF5EA] dark:bg-[#11261E] text-xs text-[#0D3B2E] dark:text-[#FAF5EA] placeholder:text-[#66756F] min-h-[38px]"
                      />
                    </div>
                    <select
                      aria-label={t.fromLabel}
                      value={currencyCode}
                      onChange={(e) => setCurrencyCode(e.target.value)}
                      className="max-w-[240px] rounded-xl border border-[#D4B059]/60 dark:border-[#244237] bg-[#FAF5EA] dark:bg-[#11261E] px-3 py-1.5 text-xs font-semibold text-[#0D3B2E] dark:text-[#EED285] min-h-[38px]"
                    >
                      {(filteredWorldCurrencies.length > 0
                        ? filteredWorldCurrencies
                        : worldCurrencies
                      ).map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code} ({c.symbol}) — {c.countriesLabel}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setCountrySearch('');
                        setCurrencyCode('XOF');
                        setItems([{ id: 'ex-1', label: 'Article 1', unitPrice: 3750, quantity: 1 }]);
                        setDiscountPct('0');
                        setAmountTendered('5000');
                        setCostPrice('');
                      }}
                      className="px-3 py-1.5 rounded-xl border border-[#D4B059]/50 text-[11px] font-semibold text-[#8C5B2B] dark:text-[#E5C675] hover:bg-[#FAF5EA] dark:hover:bg-[#11261E] min-h-[38px] whitespace-nowrap"
                    >
                      {t.exampleBtn}
                    </button>
                  </div>
                </div>

                {/* Selected Country/Currency Context Strip */}
                <div className="flex items-center justify-between gap-2 text-[11px] text-[#53635C] dark:text-[#9DB2A8] bg-[#FAF5EA]/70 dark:bg-[#11261E]/70 px-3 py-2 rounded-xl border border-[#EFE5D1] dark:border-[#1F352C]">
                  <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                    <Globe className="w-3.5 h-3.5 text-[#9A7426] dark:text-[#E5C675] shrink-0" />
                    <strong className="text-[#0D3B2E] dark:text-[#EED285] shrink-0">
                      {activeCurrency.code} ({activeCurrency.symbol})
                    </strong>
                    <span className="truncate">· {activeCurrency.nameFr} — {activeCurrency.countriesLabel}</span>
                  </span>
                  <span className="font-mono tabular-nums shrink-0 text-[#8C5B2B] dark:text-[#E5C675]">
                    {worldCurrencies.length} devises
                  </span>
                </div>

                {/* Items List */}
                <div className="space-y-2.5">
                  {items.map((item, idx) => (
                    <div
                      key={item.id}
                      className="grid grid-cols-12 gap-2 items-center rounded-xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E6DFD1] dark:border-[#244237] p-2.5"
                    >
                      <input
                        type="text"
                        value={item.label}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((it) =>
                              it.id === item.id ? { ...it, label: e.target.value } : it
                            )
                          )
                        }
                        aria-label={`Article ${idx + 1}`}
                        className="col-span-5 rounded-lg border border-[#D9CEB8] dark:border-[#244237] bg-white dark:bg-[#0E201A] px-2.5 py-2 text-xs min-h-[38px]"
                      />
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={item.unitPrice || ''}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((it) =>
                              it.id === item.id
                                ? { ...it, unitPrice: Number(e.target.value) || 0 }
                                : it
                            )
                          )
                        }
                        placeholder="0"
                        aria-label={`Prix ${idx + 1}`}
                        className="col-span-3 rounded-lg border border-[#D9CEB8] dark:border-[#244237] bg-white dark:bg-[#0E201A] px-2.5 py-2 text-xs font-semibold tabular-nums min-h-[38px]"
                      />
                      <input
                        type="number"
                        min={1}
                        step={1}
                        value={item.quantity}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((it) =>
                              it.id === item.id
                                ? { ...it, quantity: Math.max(1, Number(e.target.value) || 1) }
                                : it
                            )
                          )
                        }
                        aria-label={`Qte ${idx + 1}`}
                        className="col-span-2 rounded-lg border border-[#D9CEB8] dark:border-[#244237] bg-white dark:bg-[#0E201A] px-2 py-2 text-xs text-center font-semibold tabular-nums min-h-[38px]"
                      />
                      <button
                        type="button"
                        disabled={items.length === 1}
                        onClick={() =>
                          setItems((prev) => prev.filter((it) => it.id !== item.id))
                        }
                        aria-label="Delete"
                        className="col-span-2 flex items-center justify-center p-2 rounded-lg text-[#53635C] hover:text-red-700 disabled:opacity-30 min-h-[38px]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      setItems((prev) => [
                        ...prev,
                        {
                          id: `item-${Date.now()}`,
                          label: `Article ${prev.length + 1}`,
                          unitPrice: 0,
                          quantity: 1,
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D4B059]/55 text-xs font-semibold text-[#0D3B2E] dark:text-[#E5C675] hover:bg-[#FAF5EA] dark:hover:bg-[#11261E] min-h-[38px]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.addItemBtn}</span>
                  </button>
                </div>

                {/* Discount, Tendered, Cost */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#EFE5D1] dark:border-[#1F352C]">
                  <label className="space-y-1 text-xs">
                    <span className="font-semibold text-[#3D4C46] dark:text-[#B4C8BF]">{t.discountLabel}</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={discountPct}
                      onChange={(e) => setDiscountPct(e.target.value)}
                      className="w-full rounded-xl border border-[#D9CEB8] dark:border-[#244237] bg-[#FAF5EA] dark:bg-[#11261E] px-3 py-2.5 text-sm font-semibold tabular-nums min-h-[42px]"
                    />
                  </label>
                  <label className="space-y-1 text-xs">
                    <span className="font-semibold text-[#0D3B2E] dark:text-[#EED285]">
                      {t.tenderedLabel} ({activeCurrency.symbol})
                    </span>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={amountTendered}
                      onChange={(e) => setAmountTendered(e.target.value)}
                      className="w-full rounded-xl border-2 border-[#0D3B2E] dark:border-[#D4B059] bg-white dark:bg-[#0E201A] px-3 py-2.5 text-sm font-bold tabular-nums min-h-[42px]"
                    />
                  </label>
                  <label className="space-y-1 text-xs">
                    <span className="font-semibold text-[#3D4C46] dark:text-[#B4C8BF]">
                      {t.costLabel}
                    </span>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={costPrice}
                      onChange={(e) => setCostPrice(e.target.value)}
                      placeholder={t.optionalPlaceholder}
                      className="w-full rounded-xl border border-[#D9CEB8] dark:border-[#244237] bg-[#FAF5EA] dark:bg-[#11261E] px-3 py-2.5 text-sm tabular-nums min-h-[42px]"
                    />
                  </label>
                </div>

                {/* Quick Sovereign Banknote Pad */}
                <div className="pt-3 border-t border-[#EFE5D1] dark:border-[#1F352C] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8C5B2B] dark:text-[#E5C675]">
                      {t.quickBillsLabel} · {activeCurrency.nameFr} ({activeCurrency.code})
                    </span>
                    <button
                      type="button"
                      onClick={() => setAmountTendered('0')}
                      className="text-[11px] font-semibold text-[#53635C] dark:text-[#9DB2A8] hover:underline"
                    >
                      {t.resetZero}
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activeCurrencyDenoms
                      .filter((d) => d.kind === 'bill')
                      .map((denom) => (
                        <button
                          key={denom.id}
                          type="button"
                          onClick={() => {
                            const current = Number(amountTendered) || 0;
                            setAmountTendered(String(Math.round((current + denom.value) * 100) / 100));
                          }}
                          aria-label={`+${denom.shortLabel} ${denom.unitLabel}`}
                          className="rounded-lg hover:-translate-y-0.5 active:scale-[0.98] transition-transform focus:outline-none focus:ring-2 focus:ring-[#D4B059]"
                        >
                          <MoneyPieceSvg denom={denom} size="sm" />
                        </button>
                      ))}
                  </div>
                </div>
              </div>

              {/* Right: Executive Emerald Settlement Panel */}
              <div className="lg:col-span-5 rounded-2xl bg-[#06261C] text-[#FAF5EA] border border-[#D4B059]/50 p-6 flex flex-col justify-between gap-5 shadow-sm">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#FAF5EA]/12 pb-2.5">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E5C675]">
                      {t.exactTotalLabel}
                    </span>
                    <span className="text-[11px] font-mono text-[#EED285]/90">
                      {activeCurrency.code}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#FAF5EA]/75">{t.subtotalLabel}</span>
                      <span className="font-semibold tabular-nums">{formatMoney(calc.subtotal)}</span>
                    </div>
                    {calc.discountAmount > 0 && (
                      <div className="flex justify-between text-[#EED285]">
                        <span>{t.discountLineLabel}</span>
                        <span className="font-semibold tabular-nums">
                          − {formatMoney(calc.discountAmount)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between pt-2 border-t border-[#FAF5EA]/15 text-base font-bold">
                      <span>{t.totalDueLabel}</span>
                      <span className="tabular-nums">{formatMoney(calc.totalDue)}</span>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#0D3B2E] border border-[#D4B059]/50 p-4 space-y-3">
                    {calc.exactPayment ? (
                      <div>
                        <div className="text-xs font-medium text-[#6EE7B7]">{t.exactPaymentLabel}</div>
                        <div className="font-display text-3xl font-bold text-[#FAF5EA] tabular-nums">
                          0 {activeCurrency.symbol}
                        </div>
                      </div>
                    ) : calc.changeDue > 0 ? (
                      <>
                        <div>
                          <div className="text-xs font-medium text-[#EED285]">{t.changeDueLabel}</div>
                          <div className="font-display text-3xl sm:text-4xl font-bold text-[#EED285] tabular-nums">
                            {formatMoney(calc.changeDue)}
                          </div>
                        </div>
                        {calcChangeBreakdown.length > 0 && (
                          <div className="pt-2.5 border-t border-[#FAF5EA]/15 space-y-2">
                            <div className="text-[11px] font-medium text-[#FAF5EA]/82">
                              {t.breakdownLabel}
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              {calcChangeBreakdown.map(({ denom, count }) => (
                                <div
                                  key={denom.id}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#06261C]/75 border border-[#D4B059]/35 px-2 py-1"
                                >
                                  <span className="text-xs font-bold text-[#EED285] tabular-nums">
                                    {count}×
                                  </span>
                                  <MoneyPieceSvg denom={denom} size="sm" />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        <AmountPronunciationBar
                          amount={calc.changeDue}
                          currency={visualCalcCurrency}
                          customCurrency={{
                            code: activeCurrency.code,
                            nameFr: activeCurrency.nameFr,
                            symbol: activeCurrency.symbol,
                          }}
                          uiLanguage={uiLanguage}
                          billingToken={billingToken}
                          darkSurface
                        />
                      </>
                    ) : (
                      <div>
                        <div className="text-xs font-medium text-amber-300">{t.shortfallLabel}</div>
                        <div className="font-display text-3xl sm:text-4xl font-bold text-amber-200 tabular-nums">
                          {formatMoney(calc.amountShort)}
                        </div>
                      </div>
                    )}
                  </div>

                  {calc.netProfit !== null && (
                    <div className="flex justify-between text-xs pt-1">
                      <span className="text-[#FAF5EA]/75">
                        {calc.netProfit >= 0 ? t.marginLabel : t.deficitLabel}
                      </span>
                      <span
                        className={`font-bold tabular-nums ${
                          calc.netProfit >= 0 ? 'text-[#6EE7B7]' : 'text-amber-300'
                        }`}
                      >
                        {calc.netProfit >= 0 ? '+' : ''}
                        {formatMoney(calc.netProfit)}
                      </span>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setItems([{ id: `item-${Date.now()}`, label: 'Article 1', unitPrice: 0, quantity: 1 }]);
                    setDiscountPct('0');
                    setAmountTendered('0');
                    setCostPrice('');
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#FAF5EA]/12 hover:bg-[#FAF5EA]/20 border border-[#D4B059]/30 text-xs font-semibold min-h-[42px] transition-colors"
                >
                  {t.newRegisterBtn}
                </button>
              </div>
            </div>

            {/* Written & Voice Multi-Currency Converter (195 Countries) */}
            <VoiceCurrencyConverter
              worldCurrencies={worldCurrencies}
              uiLanguage={uiLanguage}
              billingToken={billingToken}
              convAmount={convAmount}
              convFrom={convFrom}
              convTo={convTo}
              onChangeAmount={setConvAmount}
              onChangeFrom={setConvFrom}
              onChangeTo={setConvTo}
            />
          </div>
        )}

        {/* ==================== TAB 1B: DEDICATED WRITTEN & VOICE CURRENCY CONVERTER (195 COUNTRIES) ==================== */}
        {activeTool === 'converter' && (
          <VoiceCurrencyConverter
            worldCurrencies={worldCurrencies}
            uiLanguage={uiLanguage}
            billingToken={billingToken}
            convAmount={convAmount}
            convFrom={convFrom}
            convTo={convTo}
            onChangeAmount={setConvAmount}
            onChangeFrom={setConvFrom}
            onChangeTo={setConvTo}
            prominent
          />
        )}

        {/* ==================== TAB 2: UNLIMITED EXECUTIVE MENTAL MATH & CHANGE PRACTICE ==================== */}
        {activeTool === 'mental' && (
          <div className="rounded-2xl bg-white dark:bg-[#0E201A] border border-[#DFC996]/80 dark:border-[#1F352C] p-5 sm:p-6 space-y-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EFE5D1] dark:border-[#1F352C]">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2]">
                  {t.mentalTitle}
                </h2>
                <p className="text-xs text-[#53635C] dark:text-[#9DB2A8]">
                  {t.mentalSubtitle}
                </p>
              </div>
              <div className="px-3.5 py-2 rounded-xl bg-[#06261C] text-[#EED285] border border-[#D4B059]/45 text-xs font-bold tabular-nums">
                {t.scoreLabel} : {mathStats.correct} / {mathStats.total}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(Object.keys(t.categories) as MentalMathCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setMathCategory(cat);
                    loadNextMath(cat, mathDifficulty, mathCurrency);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold min-h-[36px] border transition-colors ${
                    mathCategory === cat
                      ? 'bg-[#0D3B2E] text-[#FAF5EA] border-[#0D3B2E] dark:bg-[#D4B059] dark:text-[#06261C] dark:border-[#D4B059]'
                      : 'bg-[#FAF5EA] dark:bg-[#11261E] text-[#3D4C46] dark:text-[#B4C8BF] border-[#E6DFD1] dark:border-[#244237] hover:border-[#C5983D]'
                  }`}
                >
                  {t.categories[cat]}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {(Object.keys(t.levels) as MentalMathDifficulty[]).map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => {
                      setMathDifficulty(diff);
                      loadNextMath(mathCategory, diff, mathCurrency);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold min-h-[34px] border ${
                      mathDifficulty === diff
                        ? 'border-[#C5983D] bg-[#F6EFE0] dark:bg-[#1A2F26] text-[#0D3B2E] dark:text-[#EED285]'
                        : 'border-transparent text-[#53635C] dark:text-[#9DB2A8]'
                    }`}
                  >
                    {t.levelPrefix} {t.levels[diff]}
                  </button>
                ))}
              </div>

              {mathCategory === 'monnaie' && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      ['XOF', 'XOF/XAF · FCFA'],
                      ['GNF', 'GNF · Franc Guinéen'],
                      ['EUR', 'EUR · €'],
                      ['USD', 'USD · $'],
                      ['NGN', 'NGN · Naira ₦'],
                    ] as Array<[VisualMoneyCurrency, string]>
                  ).map(([cur, label]) => (
                    <button
                      key={cur}
                      type="button"
                      onClick={() => {
                        setMathCurrency(cur);
                        loadNextMath('monnaie', mathDifficulty, cur);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold min-h-[34px] border transition-colors ${
                        mathCurrency === cur
                          ? 'bg-[#06261C] text-[#EED285] border-[#D4B059]'
                          : 'bg-[#FAF5EA] dark:bg-[#11261E] text-[#3D4C46] dark:text-[#B4C8BF] border-[#E6DFD1] dark:border-[#244237] hover:border-[#C5983D]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-[#FAF5EA] dark:bg-[#11261E] border border-[#E2D3B5] dark:border-[#244237] p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="font-display text-2xl sm:text-3xl font-bold text-[#0D3B2E] dark:text-[#F5EFE2] leading-snug">
                  {problem.promptFr}
                </p>
                {problemTenderedDenom && (
                  <div className="inline-flex flex-col items-center gap-1.5 rounded-xl bg-white dark:bg-[#0B1C16] border border-[#D4B059]/50 px-3.5 py-2.5 shrink-0 self-start shadow-xs">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8C5B2B] dark:text-[#E5C675]">
                      {t.billGivenLabel}
                    </span>
                    <MoneyPieceSvg denom={problemTenderedDenom} />
                  </div>
                )}
              </div>

              {mathCategory === 'monnaie' && (
                <InteractiveMoneyComposer
                  currency={problem.moneyCurrency || mathCurrency}
                  selectedPieces={selectedChangePieces}
                  uiLanguage={uiLanguage}
                  billingToken={billingToken}
                  onAddPiece={handleAddChangePiece}
                  onRemoveLast={handleRemoveLastChangePiece}
                  onClear={handleClearChangePieces}
                />
              )}

              <form onSubmit={handleCheckMath} className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  inputMode="decimal"
                  value={mathInput}
                  onChange={(e) => setMathInput(e.target.value)}
                  placeholder={t.answerPlaceholder}
                  className="w-52 rounded-xl border border-[#D4B059]/65 dark:border-[#244237] bg-white dark:bg-[#0E201A] px-4 py-2.5 text-base font-bold tabular-nums min-h-[44px]"
                />
                {problem.unit && (
                  <span className="text-sm font-semibold text-[#53635C] dark:text-[#9DB2A8]">
                    {problem.unit}
                  </span>
                )}
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#06261C] dark:bg-[#D4B059] text-[#EED285] dark:text-[#06261C] border border-[#D4B059]/50 text-xs font-bold min-h-[44px]"
                >
                  {t.verifyBtn}
                </button>
                <button
                  type="button"
                  onClick={() => loadNextMath()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#D9CEB8] dark:border-[#244237] bg-white dark:bg-[#0E201A] text-xs font-semibold min-h-[44px] hover:border-[#C5983D]"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{t.newExerciseBtn}</span>
                </button>
              </form>

              {mathFeedback !== 'idle' && (
                <div className="space-y-3">
                  <div
                    role="status"
                    className={`rounded-xl px-4 py-3.5 text-sm flex items-start gap-2.5 border ${
                      mathFeedback === 'correct'
                        ? 'bg-[#ECFDF5] dark:bg-[#064E3B]/45 border-[#059669]/40 text-[#065F46] dark:text-[#6EE7B7]'
                        : 'bg-amber-50 dark:bg-amber-950/40 border-amber-400/50 text-amber-900 dark:text-amber-200'
                    }`}
                  >
                    {mathFeedback === 'correct' ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="font-semibold">
                        {mathFeedback === 'correct'
                          ? t.exactAnswerTitle
                          : `${t.wrongAnswerPrefix} ${problem.answer.toLocaleString('fr-FR')}${problem.unit ? ` ${problem.unit}` : ''}.`}
                      </div>
                      <div className="text-xs opacity-90 mt-0.5">{problem.explanationFr}</div>
                    </div>
                  </div>

                  {mathCategory === 'monnaie' && problem.answer > 0 && (
                    <AmountPronunciationBar
                      amount={problem.answer}
                      currency={problem.moneyCurrency || mathCurrency}
                      uiLanguage={uiLanguage}
                      billingToken={billingToken}
                    />
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 3: INFINITE MULTILINGUAL AI MEDIA QUIZ ==================== */}
        {activeTool === 'quiz' && (
          <UnlimitedMediaQuizWorkspace uiLanguage={uiLanguage} billingToken={billingToken} />
        )}
      </div>
    </div>
  );
};
