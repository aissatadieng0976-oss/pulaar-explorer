// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
/**
 * Deterministic Commercial Calculator, Currency Converter, Mental Math (16 to 100+ years, no forced timer),
 * and Verified Multi-Theme Quiz Bank.
 *
 * 100% Free · 100% Local · Zero AI calls · Zero AI quota consumption.
 */

// ==================== 1. COMMERCIAL CALCULATOR & EXACT ARITHMETIC ====================

export interface CommercialCartItem {
  id: string;
  label: string;
  unitPrice: number;
  quantity: number;
}

export interface CommercialCalculationResult {
  subtotal: number;
  discountAmount: number;
  totalDue: number;
  amountTendered: number;
  changeDue: number; // > 0 when customer overpaid
  amountShort: number; // > 0 when customer underpaid
  exactPayment: boolean;
  netProfit: number | null; // totalDue - costPrice when costPrice provided
}

export function roundMoney(value: number, decimals = 2): number {
  if (!Number.isFinite(value)) return 0;
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function computeCommercialTransaction(params: {
  items: CommercialCartItem[];
  discountPercent?: number;
  amountTendered?: number;
  costPrice?: number | null;
}): CommercialCalculationResult {
  const subtotalRaw = params.items.reduce((sum, item) => {
    const unit = Number.isFinite(item.unitPrice) && item.unitPrice > 0 ? item.unitPrice : 0;
    const qty = Number.isFinite(item.quantity) && item.quantity > 0 ? item.quantity : 0;
    return sum + unit * qty;
  }, 0);

  const subtotal = roundMoney(subtotalRaw);
  const clampedDiscount = Math.min(
    100,
    Math.max(0, Number.isFinite(params.discountPercent) ? Number(params.discountPercent) : 0)
  );
  const discountAmount = roundMoney((subtotal * clampedDiscount) / 100);
  const totalDue = roundMoney(Math.max(0, subtotal - discountAmount));
  const amountTendered = roundMoney(
    Number.isFinite(params.amountTendered) && Number(params.amountTendered) > 0
      ? Number(params.amountTendered)
      : 0
  );

  const diff = roundMoney(amountTendered - totalDue);
  const changeDue = diff > 0 ? diff : 0;
  const amountShort = diff < 0 ? roundMoney(Math.abs(diff)) : 0;
  const exactPayment = totalDue > 0 && diff === 0;

  const netProfit =
    typeof params.costPrice === 'number' && Number.isFinite(params.costPrice) && params.costPrice >= 0
      ? roundMoney(totalDue - params.costPrice)
      : null;

  return {
    subtotal,
    discountAmount,
    totalDue,
    amountTendered,
    changeDue,
    amountShort,
    exactPayment,
    netProfit,
  };
}

// ==================== 2. DATED INDICATIVE CURRENCY CONVERTER ====================

export interface CurrencyRateEntry {
  code: 'XOF' | 'XAF' | 'EUR' | 'USD' | 'GNF' | 'NGN' | 'MRU' | 'GMD';
  nameFr: string;
  symbol: string;
  /** Indicative value of 1 EUR in this currency */
  perEuro: number;
  decimals: number;
}

export const CURRENCY_RATES_UPDATED_DATE = 'Taux indicatifs de référence (parité fixe FCFA/EUR 655,957 ; autres devises indicatives)';

export const INDICATIVE_CURRENCIES: CurrencyRateEntry[] = [
  { code: 'XOF', nameFr: 'Franc CFA (UEMOA — Sénégal, Mali, Niger…)', symbol: 'FCFA', perEuro: 655.957, decimals: 0 },
  { code: 'XAF', nameFr: 'Franc CFA (CEMAC — Cameroun, Tchad…)', symbol: 'FCFA', perEuro: 655.957, decimals: 0 },
  { code: 'GNF', nameFr: 'Franc guinéen (indicatif)', symbol: 'GNF', perEuro: 9300, decimals: 0 },
  { code: 'EUR', nameFr: 'Euro', symbol: '€', perEuro: 1, decimals: 2 },
  { code: 'USD', nameFr: 'Dollar américain (indicatif)', symbol: '$', perEuro: 1.08, decimals: 2 },
  { code: 'NGN', nameFr: 'Naira nigérian (indicatif)', symbol: '₦', perEuro: 1700, decimals: 0 },
  { code: 'MRU', nameFr: 'Ouguiya mauritanien (indicatif)', symbol: 'MRU', perEuro: 43, decimals: 2 },
  { code: 'GMD', nameFr: 'Dalasi gambien (indicatif)', symbol: 'GMD', perEuro: 75, decimals: 2 },
];

export function convertCurrencyAmount(
  amount: number,
  fromCode: CurrencyRateEntry['code'],
  toCode: CurrencyRateEntry['code']
): number {
  if (!Number.isFinite(amount) || amount < 0) return 0;
  const from = INDICATIVE_CURRENCIES.find((c) => c.code === fromCode);
  const to = INDICATIVE_CURRENCIES.find((c) => c.code === toCode);
  if (!from || !to) return 0;
  const inEur = amount / from.perEuro;
  return roundMoney(inEur * to.perEuro, to.decimals);
}

// ==================== 3. MENTAL MATH GENERATOR (16 TO 100+ YEARS, NO FORCED TIMER) ====================

export type MentalMathCategory =
  | 'addition'
  | 'soustraction'
  | 'multiplication'
  | 'division'
  | 'pourcentage'
  | 'monnaie'
  | 'suite'
  | 'quotidien';

export type MentalMathDifficulty = 'accessible' | 'intermediaire' | 'avance';

export interface MentalMathProblem {
  id: string;
  category: MentalMathCategory;
  difficulty: MentalMathDifficulty;
  promptFr: string;
  answer: number;
  unit?: string;
  explanationFr: string;
  moneyCurrency?: 'XOF' | 'GNF' | 'EUR' | 'USD' | 'NGN';
  tenderedAmount?: number;
  costAmount?: number;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function generateMentalMathProblem(
  category: MentalMathCategory,
  difficulty: MentalMathDifficulty,
  moneyCurrency: 'XOF' | 'GNF' | 'EUR' | 'USD' | 'NGN' = 'XOF'
): MentalMathProblem {
  const id = `mm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  if (category === 'addition') {
    const [a, b] =
      difficulty === 'accessible'
        ? [randInt(12, 85), randInt(8, 65)]
        : difficulty === 'intermediaire'
        ? [randInt(125, 890), randInt(75, 640)]
        : [randInt(1250, 7850), randInt(650, 4950)];
    return {
      id,
      category,
      difficulty,
      promptFr: `Combien font ${a.toLocaleString('fr-FR')} + ${b.toLocaleString('fr-FR')} ?`,
      answer: a + b,
      explanationFr: `${a.toLocaleString('fr-FR')} + ${b.toLocaleString('fr-FR')} = ${(a + b).toLocaleString('fr-FR')}.`,
    };
  }

  if (category === 'soustraction') {
    const [a, b] =
      difficulty === 'accessible'
        ? [randInt(45, 140), randInt(12, 42)]
        : difficulty === 'intermediaire'
        ? [randInt(350, 1200), randInt(95, 340)]
        : [randInt(2500, 9500), randInt(780, 2450)];
    return {
      id,
      category,
      difficulty,
      promptFr: `Combien font ${a.toLocaleString('fr-FR')} − ${b.toLocaleString('fr-FR')} ?`,
      answer: a - b,
      explanationFr: `${a.toLocaleString('fr-FR')} − ${b.toLocaleString('fr-FR')} = ${(a - b).toLocaleString('fr-FR')}.`,
    };
  }

  if (category === 'multiplication') {
    const [a, b] =
      difficulty === 'accessible'
        ? [randInt(3, 12), randInt(3, 9)]
        : difficulty === 'intermediaire'
        ? [randInt(12, 28), randInt(4, 9)]
        : [randInt(15, 45), randInt(11, 24)];
    return {
      id,
      category,
      difficulty,
      promptFr: `Combien font ${a} × ${b} ?`,
      answer: a * b,
      explanationFr: `${a} × ${b} = ${(a * b).toLocaleString('fr-FR')}.`,
    };
  }

  if (category === 'division') {
    const divisor =
      difficulty === 'accessible'
        ? randInt(2, 9)
        : difficulty === 'intermediaire'
        ? randInt(4, 12)
        : randInt(6, 18);
    const quotient =
      difficulty === 'accessible'
        ? randInt(4, 15)
        : difficulty === 'intermediaire'
        ? randInt(12, 35)
        : randInt(18, 65);
    const dividend = divisor * quotient;
    return {
      id,
      category,
      difficulty,
      promptFr: `Combien font ${dividend.toLocaleString('fr-FR')} ÷ ${divisor} ?`,
      answer: quotient,
      explanationFr: `Car ${divisor} × ${quotient} = ${dividend.toLocaleString('fr-FR')}.`,
    };
  }

  if (category === 'pourcentage') {
    const pctOptions =
      difficulty === 'accessible'
        ? [10, 20, 25, 50]
        : difficulty === 'intermediaire'
        ? [5, 10, 15, 20, 25, 30]
        : [12, 15, 25, 35, 40];
    const pct = pctOptions[randInt(0, pctOptions.length - 1)];
    const base =
      difficulty === 'accessible'
        ? randInt(2, 20) * 100
        : difficulty === 'intermediaire'
        ? randInt(4, 40) * 100
        : randInt(10, 80) * 100;
    const ans = roundMoney((base * pct) / 100);
    return {
      id,
      category,
      difficulty,
      promptFr: `Combien représentent ${pct} % de ${base.toLocaleString('fr-FR')} ?`,
      answer: ans,
      explanationFr: `(${base.toLocaleString('fr-FR')} × ${pct}) ÷ 100 = ${ans.toLocaleString('fr-FR')}.`,
    };
  }

  if (category === 'monnaie') {
    if (moneyCurrency === 'EUR') {
      const bills = difficulty === 'accessible' ? [10, 20] : difficulty === 'intermediaire' ? [20, 50] : [50];
      const paid = bills[randInt(0, bills.length - 1)];
      const stepCents = difficulty === 'accessible' ? 100 : difficulty === 'intermediaire' ? 50 : 20;
      const minCents = Math.floor((paid * 100 * 0.25) / stepCents) * stepCents;
      const maxCents = Math.floor((paid * 100 * 0.85) / stepCents) * stepCents;
      const cost = roundMoney((randInt(minCents / stepCents, maxCents / stepCents) * stepCents) / 100, 2);
      const change = roundMoney(paid - cost, 2);
      return {
        id,
        category,
        difficulty,
        promptFr: `Un achat coûte ${cost.toLocaleString('fr-FR')} €. Le client remet un billet de ${paid.toLocaleString('fr-FR')} €. Combien faut-il rendre ?`,
        answer: change,
        unit: '€',
        moneyCurrency: 'EUR',
        tenderedAmount: paid,
        costAmount: cost,
        explanationFr: `${paid.toLocaleString('fr-FR')} € − ${cost.toLocaleString('fr-FR')} € = ${change.toLocaleString('fr-FR')} € à rendre.`,
      };
    }

    if (moneyCurrency === 'GNF') {
      const bills = difficulty === 'accessible' ? [5000, 10000] : [10000, 20000];
      const paid = bills[randInt(0, bills.length - 1)];
      const step = difficulty === 'accessible' ? 1000 : 500;
      const minCost = Math.floor((paid * 0.25) / step) * step;
      const maxCost = Math.floor((paid * 0.85) / step) * step;
      const cost = randInt(minCost / step, maxCost / step) * step;
      const change = paid - cost;
      return {
        id,
        category,
        difficulty,
        promptFr: `Un achat coûte ${cost.toLocaleString('fr-FR')} GNF. Le client remet un billet de ${paid.toLocaleString('fr-FR')} GNF. Combien faut-il rendre ?`,
        answer: change,
        unit: 'GNF',
        moneyCurrency: 'GNF',
        tenderedAmount: paid,
        costAmount: cost,
        explanationFr: `${paid.toLocaleString('fr-FR')} − ${cost.toLocaleString('fr-FR')} = ${change.toLocaleString('fr-FR')} GNF à rendre.`,
      };
    }

    if (moneyCurrency === 'NGN') {
      const bills = difficulty === 'accessible' ? [200, 500] : [500, 1000];
      const paid = bills[randInt(0, bills.length - 1)];
      const step = difficulty === 'accessible' ? 50 : 20;
      const minCost = Math.floor((paid * 0.25) / step) * step;
      const maxCost = Math.floor((paid * 0.85) / step) * step;
      const cost = randInt(minCost / step, maxCost / step) * step;
      const change = paid - cost;
      return {
        id,
        category,
        difficulty,
        promptFr: `Un achat coûte ${cost.toLocaleString('fr-FR')} ₦. Le client remet un billet de ${paid.toLocaleString('fr-FR')} ₦. Combien faut-il rendre ?`,
        answer: change,
        unit: '₦',
        moneyCurrency: 'NGN',
        tenderedAmount: paid,
        costAmount: cost,
        explanationFr: `${paid.toLocaleString('fr-FR')} ₦ − ${cost.toLocaleString('fr-FR')} ₦ = ${change.toLocaleString('fr-FR')} ₦ à rendre.`,
      };
    }

    if (moneyCurrency === 'USD') {
      const bills = difficulty === 'accessible' ? [10, 20] : [20, 50];
      const paid = bills[randInt(0, bills.length - 1)];
      const stepCents = difficulty === 'accessible' ? 100 : 25;
      const minCents = Math.floor((paid * 100 * 0.25) / stepCents) * stepCents;
      const maxCents = Math.floor((paid * 100 * 0.85) / stepCents) * stepCents;
      const cost = roundMoney((randInt(minCents / stepCents, maxCents / stepCents) * stepCents) / 100, 2);
      const change = roundMoney(paid - cost, 2);
      return {
        id,
        category,
        difficulty,
        promptFr: `Un achat coûte ${cost.toLocaleString('fr-FR')} $. Le client remet un billet de ${paid.toLocaleString('fr-FR')} $. Combien faut-il rendre ?`,
        answer: change,
        unit: '$',
        moneyCurrency: 'USD',
        tenderedAmount: paid,
        costAmount: cost,
        explanationFr: `${paid.toLocaleString('fr-FR')} $ − ${cost.toLocaleString('fr-FR')} $ = ${change.toLocaleString('fr-FR')} $ à rendre.`,
      };
    }

    const bills =
      difficulty === 'accessible'
        ? [1000, 2000, 5000]
        : difficulty === 'intermediaire'
        ? [5000, 10000]
        : [10000];
    const paid = bills[randInt(0, bills.length - 1)];
    const step = difficulty === 'accessible' ? 250 : 100;
    const minCost = Math.floor((paid * 0.25) / step) * step;
    const maxCost = Math.floor((paid * 0.85) / step) * step;
    const cost = randInt(minCost / step, maxCost / step) * step;
    const change = paid - cost;
    return {
      id,
      category,
      difficulty,
      promptFr: `Un achat coûte ${cost.toLocaleString('fr-FR')} FCFA. Le client remet un billet de ${paid.toLocaleString('fr-FR')} FCFA. Combien faut-il rendre ?`,
      answer: change,
      unit: 'FCFA',
      moneyCurrency: 'XOF',
      tenderedAmount: paid,
      costAmount: cost,
      explanationFr: `${paid.toLocaleString('fr-FR')} − ${cost.toLocaleString('fr-FR')} = ${change.toLocaleString('fr-FR')} FCFA à rendre.`,
    };
  }

  if (category === 'suite') {
    const start = randInt(3, 25);
    const step =
      difficulty === 'accessible'
        ? randInt(2, 7)
        : difficulty === 'intermediaire'
        ? randInt(6, 15)
        : randInt(11, 27);
    const seq = [start, start + step, start + step * 2, start + step * 3];
    const ans = start + step * 4;
    return {
      id,
      category,
      difficulty,
      promptFr: `Complétez la suite logique : ${seq.join(' · ')} · ?`,
      answer: ans,
      explanationFr: `On ajoute ${step} à chaque étape : ${seq[3]} + ${step} = ${ans}.`,
    };
  }

  // 'quotidien' — everyday practical calculation
  const qty = difficulty === 'accessible' ? randInt(2, 6) : randInt(3, 12);
  const price =
    difficulty === 'accessible'
      ? randInt(2, 10) * 100
      : difficulty === 'intermediaire'
      ? randInt(5, 25) * 50
      : randInt(12, 45) * 50;
  const total = qty * price;
  return {
    id,
    category: 'quotidien',
    difficulty,
    promptFr: `Au marché, vous achetez ${qty} kilos de mangues à ${price.toLocaleString('fr-FR')} FCFA le kilo. Quel est le montant total ?`,
    answer: total,
    unit: 'FCFA',
    explanationFr: `${qty} × ${price.toLocaleString('fr-FR')} = ${total.toLocaleString('fr-FR')} FCFA.`,
  };
}

// ==================== 4. VERIFIED UNIVERSAL QUIZ BANK ====================

export type QuizThemeId =
  | 'tous'
  | 'pulaar'
  | 'afrique'
  | 'monde'
  | 'histoire'
  | 'metiers_arts'
  | 'nature_sciences'
  | 'langues';

export interface QuizQuestion {
  id: string;
  theme: Exclude<QuizThemeId, 'tous'>;
  questionFr: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationFr: string;
}

export const QUIZ_THEME_LABELS: Record<QuizThemeId, string> = {
  tous: 'Tous les thèmes',
  pulaar: 'Langue & culture pulaar',
  afrique: 'Afrique & capitales',
  monde: 'Pays & géographie du monde',
  histoire: 'Histoire & civilisations',
  metiers_arts: 'Métiers, arts & sculpture',
  nature_sciences: 'Animaux, nature & univers',
  langues: 'Langues & écritures du monde',
};

export const VERIFIED_QUIZ_BANK: QuizQuestion[] = [
  // PULAAR
  {
    id: 'q-pul-1',
    theme: 'pulaar',
    questionFr: 'Que signifie la salutation pulaar « Jam waali » ?',
    options: [
      'As-tu passé la nuit en paix ? (Bonjour)',
      'Bonne route',
      'À demain soir',
      'Merci beaucoup',
    ],
    correctIndex: 0,
    explanationFr: '« Jam waali » est la salutation matinale traditionnelle en pulaar : littéralement « la paix a-t-elle passé la nuit ? ».',
  },
  {
    id: 'q-pul-2',
    theme: 'pulaar',
    questionFr: 'Comment dit-on « Merci » en pulaar (Fuuta Tooro) ?',
    options: ['A jaaraama', 'Jam tan', 'Ndeen ne', 'Waali'],
    correctIndex: 0,
    explanationFr: '« A jaaraama » (singulier) et « On njaaraama » (pluriel / politesse) expriment la gratitude.',
  },
  {
    id: 'q-pul-3',
    theme: 'pulaar',
    questionFr: 'Que désigne le terme « Pulaaku / Pulaagu » dans la culture Pullo / Puuloh / Fulɓe / Peulh ?',
    options: [
      'Un code moral de dignité, de retenue, de courage et de respect',
      'Un instrument de musique à cordes',
      'Une saison sèche',
      'Un fleuve d’Afrique centrale',
    ],
    correctIndex: 0,
    explanationFr: 'Le Pulaaku / Pulaagu rassemble les valeurs éthiques cardinales du peuple Pullo / Puuloh / Fulɓe / Peulh : munyal (patience), semteende (pudeur/retenue), ngoragu (courage) et hakkille (sagesse).',
  },
  {
    id: 'q-pul-4',
    theme: 'pulaar',
    questionFr: 'Quel alphabet propre au Pulaar / Pular / Fulfulde a été créé en 1989 en Guinée par les frères Barry ?',
    options: ['Adlam', 'Tifinagh', 'Hangeul', 'Devanagari'],
    correctIndex: 0,
    explanationFr: 'L’alphabet Adlam a été conçu par Ibrahima et Abdoulaye Barry et intégré dans le standard Unicode.',
  },
  {
    id: 'q-pul-5',
    theme: 'pulaar',
    questionFr: 'Dans la tradition orale pulaar, que sont les « Tiindi » ?',
    options: [
      'Des récits, contes et devinettes éducatives transmis à la veillée',
      'Des pièces de monnaie anciennes',
      'Des montagnes du Fouta-Djalon',
      'Des outils de forge',
    ],
    correctIndex: 0,
    explanationFr: 'Les Tiindi transmettent la mémoire, l’esprit d’observation, la morale et la poésie de la langue.',
  },
  {
    id: 'q-pul-6',
    theme: 'pulaar',
    questionFr: 'En pulaar, quelle saison désigne « Ndungu » ?',
    options: [
      'La saison des pluies (hivernage)',
      'La grande saison sèche et chaude',
      'La saison fraîche de décembre',
      'La récolte de fin d’hiver',
    ],
    correctIndex: 0,
    explanationFr: 'Ndungu est l’hivernage, la saison des pluies qui fait reverdir les pâturages et les champs.',
  },
  {
    id: 'q-pul-7',
    theme: 'pulaar',
    questionFr: 'En pulaar, que signifie « Ceedu » ?',
    options: [
      'La saison sèche et chaude',
      'La saison des pluies',
      'Le vent marin',
      'La pleine lune',
    ],
    correctIndex: 0,
    explanationFr: 'Ceedu correspond à la saison sèche et chaude qui précède les pluies.',
  },
  {
    id: 'q-pul-8',
    theme: 'pulaar',
    questionFr: 'Quelle lettre spéciale du pulaar représente une consonne implosive labiale ?',
    options: ['ɓ', 'ŋ', 'ñ', 'r'],
    correctIndex: 0,
    explanationFr: 'Le « ɓ » (b crosse) est une consonne implosive bilabiale, distincte du « b » ordinaire.',
  },

  // AFRIQUE & CAPITALES
  {
    id: 'q-afr-1',
    theme: 'afrique',
    questionFr: 'Quelle est la capitale du Sénégal ?',
    options: ['Dakar', 'Saint-Louis', 'Kaolack', 'Tambacounda'],
    correctIndex: 0,
    explanationFr: 'Dakar est la capitale du Sénégal, située sur la presqu’île du Cap-Vert.',
  },
  {
    id: 'q-afr-2',
    theme: 'afrique',
    questionFr: 'Dans quelle région du Sénégal se trouve la ville de Tambacounda ?',
    options: [
      'Le Sénégal oriental',
      'La presqu’île du Cap-Vert',
      'La Basse-Casamance',
      'Le delta du Sine',
    ],
    correctIndex: 0,
    explanationFr: 'Tambacounda est la grande capitale régionale du Sénégal oriental, carrefour vers le Mali, la Guinée et la Gambie.',
  },
  {
    id: 'q-afr-3',
    theme: 'afrique',
    questionFr: 'Quelle est la capitale de la Mauritanie ?',
    options: ['Nouakchott', 'Kaédi', 'Nouadhibou', 'Chinguetti'],
    correctIndex: 0,
    explanationFr: 'Nouakchott est la capitale de la Mauritanie, sur la côte atlantique.',
  },
  {
    id: 'q-afr-4',
    theme: 'afrique',
    questionFr: 'Quelle est la capitale de la Guinée ?',
    options: ['Conakry', 'Labé', 'Kankan', 'Kindia'],
    correctIndex: 0,
    explanationFr: 'Conakry est la capitale de la République de Guinée ; Labé est la grande ville du Fouta-Djalon.',
  },
  {
    id: 'q-afr-5',
    theme: 'afrique',
    questionFr: 'Quelle est la capitale du Mali ?',
    options: ['Bamako', 'Tombouctou', 'Mopti', 'Kayes'],
    correctIndex: 0,
    explanationFr: 'Bamako est la capitale du Mali, traversée par le fleuve Niger.',
  },
  {
    id: 'q-afr-6',
    theme: 'afrique',
    questionFr: 'Quelle est la capitale de l’Éthiopie, siège de l’Union africaine ?',
    options: ['Addis-Abeba', 'Nairobi', 'Khartoum', 'Asmara'],
    correctIndex: 0,
    explanationFr: 'Addis-Abeba accueille le siège de l’Union africaine.',
  },
  {
    id: 'q-afr-7',
    theme: 'afrique',
    questionFr: 'Combien d’États souverains africains sont membres de l’ONU (et combien compte l’Union africaine) ?',
    options: [
      '54 États membres de l’ONU (55 membres à l’Union africaine)',
      '42 États membres de l’ONU',
      '64 États membres de l’ONU',
      '48 États membres de l’ONU',
    ],
    correctIndex: 0,
    explanationFr: 'L’Afrique compte 54 États reconnus à l’ONU et 55 États membres au sein de l’Union africaine.',
  },
  {
    id: 'q-afr-8',
    theme: 'afrique',
    questionFr: 'Quel grand fleuve traverse Saint-Louis, Podor, Matam et Kaédi ?',
    options: ['Le fleuve Sénégal', 'Le fleuve Congo', 'Le fleuve Zambèze', 'Le Nil Bleu'],
    correctIndex: 0,
    explanationFr: 'Le fleuve Sénégal prend sa source en Guinée (Bafing) et borde le Fuuta Tooro entre le Sénégal et la Mauritanie.',
  },
  {
    id: 'q-afr-9',
    theme: 'afrique',
    questionFr: 'Quelle ville du Cameroun est un grand centre historique peul sur le plateau de l’Adamaoua ?',
    options: ['Ngaoundéré', 'Douala', 'Limbé', 'Bafoussam'],
    correctIndex: 0,
    explanationFr: 'Ngaoundéré est le chef-lieu de la région de l’Adamaoua, où le fulfulde est largement parlé.',
  },
  {
    id: 'q-afr-10',
    theme: 'afrique',
    questionFr: 'Quelle est la capitale du Maroc ?',
    options: ['Rabat', 'Casablanca', 'Marrakech', 'Fès'],
    correctIndex: 0,
    explanationFr: 'Rabat est la capitale politique du Maroc ; Casablanca est sa plus grande métropole économique.',
  },

  // MONDE & GÉOGRAPHIE
  {
    id: 'q-mon-1',
    theme: 'monde',
    questionFr: 'Combien d’États souverains sont généralement comptés selon la convention ONU (membres + observateurs) ?',
    options: ['195 États (193 membres + 2 observateurs)', '150 États', '240 États', '120 États'],
    correctIndex: 0,
    explanationFr: 'La convention onusienne recense 193 États membres de l’ONU et 2 États observateurs (Saint-Siège et Palestine), soit 195 États.',
  },
  {
    id: 'q-mon-2',
    theme: 'monde',
    questionFr: 'Quel est le plus grand océan de la Terre ?',
    options: ['L’océan Pacifique', 'L’océan Atlantique', 'L’océan Indien', 'L’océan Arctique'],
    correctIndex: 0,
    explanationFr: 'L’océan Pacifique couvre près d’un tiers de la surface de la planète.',
  },
  {
    id: 'q-mon-3',
    theme: 'monde',
    questionFr: 'Quelle est la capitale du Japon ?',
    options: ['Tokyo', 'Kyoto', 'Osaka', 'Sapporo'],
    correctIndex: 0,
    explanationFr: 'Tokyo est la capitale du Japon depuis 1868 ; Kyoto fut l’ancienne capitale impériale.',
  },
  {
    id: 'q-mon-4',
    theme: 'monde',
    questionFr: 'Quelle est la capitale du Brésil ?',
    options: ['Brasília', 'Rio de Janeiro', 'São Paulo', 'Salvador'],
    correctIndex: 0,
    explanationFr: 'Brasília, inaugurée en 1960, est la capitale fédérale du Brésil.',
  },
  {
    id: 'q-mon-5',
    theme: 'monde',
    questionFr: 'Quelle chaîne de montagnes s’étend tout le long de la côte ouest de l’Amérique du Sud ?',
    options: ['La cordillère des Andes', 'L’Himalaya', 'Les Alpes', 'L’Atlas'],
    correctIndex: 0,
    explanationFr: 'La cordillère des Andes est la plus longue chaîne de montagnes continentale de la Terre.',
  },
  {
    id: 'q-mon-6',
    theme: 'monde',
    questionFr: 'Quelle est la capitale du Canada ?',
    options: ['Ottawa', 'Toronto', 'Montréal', 'Vancouver'],
    correctIndex: 0,
    explanationFr: 'Ottawa, en Ontario, est la capitale fédérale du Canada.',
  },

  // HISTOIRE & CIVILISATIONS
  {
    id: 'q-his-1',
    theme: 'histoire',
    questionFr: 'Quelle cité du Mali fut célèbre dès le Moyen Âge pour son université de Sankoré et ses manuscrits ?',
    options: ['Tombouctou', 'Sikasso', 'Kidal', 'Nioro'],
    correctIndex: 0,
    explanationFr: 'Tombouctou a rayonné comme centre intellectuel, juridique et astronomique majeur d’Afrique de l’Ouest.',
  },
  {
    id: 'q-his-2',
    theme: 'histoire',
    questionFr: 'Qui a fondé l’Empire du Mali au XIIIe siècle ?',
    options: ['Soundiata Keïta', 'Askia Mohammed', 'El Hadj Oumar Tall', 'Behanzin'],
    correctIndex: 0,
    explanationFr: 'Soundiata Keïta a unifié les royaumes mandingues après la bataille de Kirina (vers 1235).',
  },
  {
    id: 'q-his-3',
    theme: 'histoire',
    questionFr: 'Quel souverain a établi l’Almamiyat du Fuuta Tooro en 1776 ?',
    options: ['Suleyman Baal et Abdoul Kader Kane', 'Kanka Moussa', 'Sonni Ali Ber', 'Chaka Zulu'],
    correctIndex: 0,
    explanationFr: 'La révolution tooroodo de 1776, menée par Suleyman Baal puis dirigée par l’Almamy Abdoul Kader Kane, a fondé l’Almamiyat du Fuuta Tooro.',
  },
  {
    id: 'q-his-4',
    theme: 'histoire',
    questionFr: 'De quel matériau emblématique la Grande Mosquée de Djenné est-elle construite ?',
    options: ['Banco (terre crue) et bois de rônier', 'Marbre blanc', 'Granit taillé', 'Briques vernissées'],
    correctIndex: 0,
    explanationFr: 'La Grande Mosquée de Djenné est le plus grand édifice en terre crue (banco) au monde, crépit chaque année par la communauté.',
  },
  {
    id: 'q-his-5',
    theme: 'histoire',
    questionFr: 'Quel grand site médiéval de pierre sèche en Afrique australe a donné son nom au Zimbabwe ?',
    options: ['Le Grand Zimbabwe', 'Lalibela', 'Méroé', 'Carthage'],
    correctIndex: 0,
    explanationFr: 'Les enceintes monumentales du Grand Zimbabwe, bâties sans mortier entre le XIe et le XVe siècle, sont classées par l’UNESCO.',
  },
  {
    id: 'q-his-6',
    theme: 'histoire',
    questionFr: 'Quelle île proche de Dakar est un lieu de mémoire mondial inscrit au patrimoine de l’UNESCO ?',
    options: ['L’île de Gorée', 'L’île de Zanzibar', 'L’île de Djerba', 'L’île de Lamu'],
    correctIndex: 0,
    explanationFr: 'L’île de Gorée et la Maison des Esclaves constituent un haut lieu mondial de mémoire.',
  },

  // MÉTIERS, ARTS & SCULPTURE
  {
    id: 'q-art-1',
    theme: 'metiers_arts',
    questionFr: 'Dans quelle ville du Sénégal vit et travaille l’artiste pluridisciplinaire Papa Malick Dieng ?',
    options: ['Tambacounda', 'Saint-Louis', 'Ziguinchor', 'Louga'],
    correctIndex: 0,
    explanationFr: 'Né le 5 juillet 1955 à Kaolack, Papa Malick Dieng vit et crée à Tambacounda, au Sénégal oriental.',
  },
  {
    id: 'q-art-2',
    theme: 'metiers_arts',
    questionFr: 'Quel outil manuel permet traditionnellement au sculpteur sur bois de creuser et modeler les volumes ?',
    options: ['La gouge et l’herminette', 'Le stéthoscope', 'Le sextant', 'Le métier à tisser'],
    correctIndex: 0,
    explanationFr: 'L’herminette (pour dégrossir) et les gouges ou ciseaux (pour affiner) sont des outils fondamentaux du sculpteur sur bois.',
  },
  {
    id: 'q-art-3',
    theme: 'metiers_arts',
    questionFr: 'Quelle transformation subit l’argile façonnée lorsqu’elle est cuite à haute température par un céramiste ?',
    options: [
      'Elle durcit durablement et devient céramique',
      'Elle redevient liquide',
      'Elle se transforme en bois',
      'Elle perd définitivement sa forme',
    ],
    correctIndex: 0,
    explanationFr: 'La cuisson transforme irréversiblement l’argile séchée en terre cuite ou céramique solide.',
  },
  {
    id: 'q-art-4',
    theme: 'metiers_arts',
    questionFr: 'Qu’est-ce qui caractérise un artiste plasticien pluridisciplinaire ?',
    options: [
      'Il crée en explorant plusieurs matières et techniques (peinture, sculpture, volume, assemblage)',
      'Il ne travaille que le plastique industriel',
      'Il ne réalise que des plans électriques',
      'Il travaille uniquement à l’encre noire',
    ],
    correctIndex: 0,
    explanationFr: 'Le terme « plasticien » vient du grec plastikos (« modeler, donner forme ») et désigne les arts de la forme et de la matière.',
  },
  {
    id: 'q-art-5',
    theme: 'metiers_arts',
    questionFr: 'Dans l’artisanat ouest-africain, comment appelle-t-on le travail artistique du fer chauffé et martelé ?',
    options: ['La forge artistique', 'La calligraphie', 'La reliure', 'La vannerie'],
    correctIndex: 0,
    explanationFr: 'Les forgerons (wayluɓe en pulaar) jouent un rôle majeur dans l’artisanat, l’outillage et la sculpture sur métal.',
  },
  {
    id: 'q-art-6',
    theme: 'metiers_arts',
    questionFr: 'Que permet la sculpture écologique par récupération ?',
    options: [
      'Donner une seconde vie artistique à des matériaux simples ou délaissés',
      'Détruire les forêts locales',
      'Remplacer la main de l’artiste par une usine',
      'Éviter toute créativité',
    ],
    correctIndex: 0,
    explanationFr: 'L’art de la récupération transforme des matières modestes ou recyclées en œuvres porteuses de sens.',
  },

  // ANIMAUX, NATURE & UNIVERS
  {
    id: 'q-nat-1',
    theme: 'nature_sciences',
    questionFr: 'Quel arbre emblématique des savanes africaines est surnommé « l’arbre à palabres » et produit le fruit « buy » ?',
    options: ['Le baobab', 'Le cèdre', 'Le bouleau', 'Le séquoia'],
    correctIndex: 0,
    explanationFr: 'Le baobab (Adansonia digitata) peut vivre plus d’un millénaire ; son fruit riche en vitamine C est appelé pain de singe (buy).',
  },
  {
    id: 'q-nat-2',
    theme: 'nature_sciences',
    questionFr: 'Quel est le plus grand mammifère terrestre vivant aujourd’hui ?',
    options: ['L’éléphant de savane d’Afrique', 'La girafe', 'L’hippopotame', 'Le rhinocéros blanc'],
    correctIndex: 0,
    explanationFr: 'L’éléphant de savane d’Afrique (Loxodonta africana) peut dépasser 3 mètres au garrot et 6 tonnes.',
  },
  {
    id: 'q-nat-3',
    theme: 'nature_sciences',
    questionFr: 'Quel vent sec et poussiéreux souffle du Sahara vers l’Afrique de l’Ouest durant la saison fraîche ?',
    options: ['L’harmattan', 'Le mistral', 'La mousson', 'Le blizzard'],
    correctIndex: 0,
    explanationFr: 'L’harmattan souffle généralement entre novembre et mars, apportant fraîcheur matinale et brume sèche.',
  },
  {
    id: 'q-nat-4',
    theme: 'nature_sciences',
    questionFr: 'Quelle céréale ancienne d’Afrique de l’Ouest, très digeste et adaptée aux sols secs, pousse notamment au Fouta-Djalon et au Sénégal oriental ?',
    options: ['Le fonio', 'Le seigle boréal', 'L’épeautre alpin', 'Le riz arctique'],
    correctIndex: 0,
    explanationFr: 'Le fonio (Digitaria exilis) est cultivé depuis des millénaires en Afrique de l’Ouest et reconnu pour sa résilience.',
  },
  {
    id: 'q-nat-5',
    theme: 'nature_sciences',
    questionFr: 'Combien de planètes principales gravitent autour du Soleil dans notre système solaire ?',
    options: ['8 planètes', '6 planètes', '11 planètes', '4 planètes'],
    correctIndex: 0,
    explanationFr: 'Les 8 planètes sont Mercure, Vénus, Terre, Mars, Jupiter, Saturne, Uranus et Neptune.',
  },
  {
    id: 'q-nat-6',
    theme: 'nature_sciences',
    questionFr: 'Comment s’appelle notre galaxie ?',
    options: ['La Voie lactée', 'Andromède', 'Orion', 'Alpha du Centaure'],
    correctIndex: 0,
    explanationFr: 'La Voie lactée est une galaxie spirale qui abrite des centaines de milliards d’étoiles, dont notre Soleil.',
  },
  {
    id: 'q-nat-7',
    theme: 'nature_sciences',
    questionFr: 'Pourquoi la Terre connaît-elle des saisons ?',
    options: [
      'À cause de l’inclinaison de son axe de rotation (environ 23,4°) autour du Soleil',
      'Parce que la Lune bloque le Soleil chaque hiver',
      'Parce que les océans s’arrêtent de couler',
      'Parce que le Soleil change de taille chaque mois',
    ],
    correctIndex: 0,
    explanationFr: 'L’inclinaison de l’axe terrestre fait varier l’ensoleillement des hémisphères au fil de l’orbite annuelle.',
  },

  // LANGUES & ÉCRITURES DU MONDE (§67)
  {
    id: 'q-lng-1',
    theme: 'langues',
    questionFr: 'Quel système d’écriture traditionnel est utilisé pour écrire le tamazight (langues amazighes) ?',
    options: ['Le Tifinagh', 'Le Cyrillique', 'Le Hangeul', 'Le Katakana'],
    correctIndex: 0,
    explanationFr: 'Le Tifinagh (ex. ⵜⴰⵎⴰⵣⵉⵖⵜ) est l’écriture historique des peuples amazighs d’Afrique du Nord et du Sahara.',
  },
  {
    id: 'q-lng-2',
    theme: 'langues',
    questionFr: 'Dans quel sens se lisent les écritures arabe, hébraïque et adlam ?',
    options: ['De droite à gauche', 'De gauche à droite', 'De bas en haut uniquement', 'En spirale'],
    correctIndex: 0,
    explanationFr: 'L’arabe, l’hébreu et l’adlam sont des écritures dites RTL (de droite à gauche).',
  },
  {
    id: 'q-lng-3',
    theme: 'langues',
    questionFr: 'Quelle écriture africaine millénaire sert à écrire l’amharique et le tigrigna en Éthiopie ?',
    options: ['L’écriture éthiopienne (Ge’ez / Fidel)', 'Le Devanagari', 'L’alphabet grec', 'Le Runique'],
    correctIndex: 0,
    explanationFr: 'Le syllabaire Ge’ez (Fidel) est l’une des plus anciennes écritures vivantes d’Afrique.',
  },
  {
    id: 'q-lng-4',
    theme: 'langues',
    questionFr: 'Vrai ou faux : toutes les langues des signes dans le monde sont identiques.',
    options: [
      'Faux : chaque communauté possède sa propre langue des signes (LSF, LSS, ASL, etc.)',
      'Vrai : il existe une seule langue des signes universelle',
      'Vrai : les signes sont de simples mimes du français',
      'Faux : il n’existe des langues des signes qu’en Europe',
    ],
    correctIndex: 0,
    explanationFr: 'Il existe plusieurs centaines de langues des signes distinctes dans le monde, chacune avec sa propre grammaire et son histoire.',
  },
  {
    id: 'q-lng-5',
    theme: 'langues',
    questionFr: 'Quel alphabet a été inventé au XVe siècle en Corée pour permettre à tous d’apprendre à lire ?',
    options: ['Le Hangeul', 'Le Grec', 'Le Cyrillique', 'Le Tifinagh'],
    correctIndex: 0,
    explanationFr: 'Créé sous le roi Sejong le Grand en 1443, le Hangeul est un alphabet phonétique réputé pour sa clarté.',
  },
];
