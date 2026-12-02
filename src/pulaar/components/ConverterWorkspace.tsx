// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRightLeft,
  Check,
  Copy,
  Eraser,
  Globe2,
  Info,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  convertPulaarToAsciiShortcuts,
  convertToPulaarOrthography,
  PULAAR_SPECIAL_LETTERS,
  VERIFIED_CONVERTER_SAMPLES,
  VERIFIED_REGIONAL_EQUIVALENCES,
} from '../data/pulaarConverter';
import { PULAAR_VARIANTS } from '../data/variants';
import { SUPPORTED_LANGUAGES } from '../data/languages';
import { MicRecorderButton, SpeakButton } from './VoiceControls';
import { VariantSelector } from './VariantSelector';
import { UnverifiedInfoNotice } from './UnverifiedInfoNotice';
import { insertTextAtCursor } from './PulaarVirtualKeyboard';
import type {
  CorpusEntry,
  PulaarVariantId,
  ResponseLanguage,
  UILanguage,
} from '../types/pulaar';

interface ConverterWorkspaceProps {
  uiLanguage: UILanguage;
  variantId: PulaarVariantId;
  onChangeVariant: (id: PulaarVariantId) => void;
  corpusEntries: CorpusEntry[];
  onOpenCorrectionModal: (sourceText: string, pulaarText: string) => void;
  billingToken?: string | null;
}

type ConverterSection = 'orthography' | 'variants' | 'audio';

const CONVERTER_COPY: Record<
  UILanguage,
  {
    title: string;
    subtitle: string;
    tabOrtho: string;
    tabVariants: string;
    tabAudio: string;
    honestyBanner: string;
    inputLabel: string;
    inputPlaceholder: string;
    outputLabel: string;
    outputPlaceholder: string;
    copyBtn: string;
    copiedBtn: string;
    clearBtn: string;
    reverseBtn: string;
    digraphToggle: string;
    palatalLabel: string;
    charsApplied: (n: number) => string;
    noChangeYet: string;
    specialLettersTitle: string;
    samplesTitle: string;
    variantsSearchPlaceholder: string;
    variantsHonestyNote: string;
    variantsNotAttested: string;
    audioTitle: string;
    audioSubtitle: string;
    audioLangLabel: string;
    audioInputPlaceholder: string;
    audioDictateHint: string;
  }
> = {
  fr: {
    title: 'Convertisseur Pulaar authentique',
    subtitle:
      'Écrivez le Pulaar avec ses véritables caractères (ɓ, ɗ, ŋ, ñ, ƴ), comparez les variantes régionales vérifiées et passez du texte à la voix.',
    tabOrtho: 'Écriture Pulaar',
    tabVariants: 'Variantes vérifiées',
    tabAudio: 'Texte & Audio',
    honestyBanner:
      'Outil 100 % fidèle : aucune orthographe ni équivalence régionale n’est inventée. Seules les conversions de caractères exactes et les formes attestées sont affichées.',
    inputLabel: 'Texte saisi (raccourcis b’, d’, y’, ny, bh, dh…)',
    inputPlaceholder: "Exemple : Mid'o yid'i janngude d'emngal pulaar…",
    outputLabel: 'Écriture Pulaar officielle (Unicode)',
    outputPlaceholder: 'Le texte converti avec ɓ, ɗ, ŋ, ñ, ƴ apparaît ici en direct.',
    copyBtn: 'Copier',
    copiedBtn: 'Copié',
    clearBtn: 'Effacer',
    reverseBtn: 'Vers raccourcis ASCII',
    digraphToggle: 'Convertir aussi bh, dh, yh, nh, ny',
    palatalLabel: 'Notation palatale :',
    charsApplied: (n) => `${n} caractère${n > 1 ? 's' : ''} converti${n > 1 ? 's' : ''}`,
    noChangeYet: 'Tapez des raccourcis ou cliquez sur une lettre spéciale ci-dessous.',
    specialLettersTitle: 'Insertion directe des lettres spéciales',
    samplesTitle: 'Exemples vérifiés à tester',
    variantsSearchPlaceholder: 'Rechercher une expression vérifiée (ex. merci, eau, jam, patience)…',
    variantsHonestyNote:
      'Seules les équivalences attestées par des locuteurs sont affichées. Les variantes non confirmées restent volontairement indiquées comme en cours de vérification.',
    variantsNotAttested: 'En cours de vérification',
    audioTitle: 'Passerelle Texte ↔ Audio (6 langues)',
    audioSubtitle:
      'Saisissez ou dictez un texte, puis écoutez sa prononciation dans la langue choisie (les voix natives Pulaar du corpus restent prioritaires).',
    audioLangLabel: 'Langue de lecture vocale',
    audioInputPlaceholder: 'Saisissez ou dictez ici une phrase à écouter…',
    audioDictateHint: 'Astuce : la dictée vocale remplit automatiquement la zone de texte.',
  },
  ff: {
    title: 'Waylirde binndol Pulaar goonga',
    subtitle:
      'Winndu Pulaar e harfeere mum goongaaje (ɓ, ɗ, ŋ, ñ, ƴ), ƴeewto calɗi tabitinaaɗi, kadi heɗo e daande.',
    tabOrtho: 'Binndol Pulaar',
    tabVariants: 'Calɗi tabitinaaɗi',
    tabAudio: 'Binndol & Daande',
    honestyBanner:
      'Kuutorgal goonga : hay helmere wootere sosetaake. Harfeere goongaaje e calɗi tabitinaaɗi tan kollitetee.',
    inputLabel: 'Binndol naatnaangol (b’, d’, y’, ny, bh, dh…)',
    inputPlaceholder: "Yeru : Mid'o yid'i janngude d'emngal pulaar…",
    outputLabel: 'Binndol Pulaar laaɓtungol (Unicode)',
    outputPlaceholder: 'Binndol waylaangol e ɓ, ɗ, ŋ, ñ, ƴ yaltata ɗoo.',
    copyBtn: 'Natto',
    copiedBtn: 'Nattaama',
    clearBtn: 'Momtu',
    reverseBtn: 'Rutto e ASCII',
    digraphToggle: 'Waylu kadi bh, dh, yh, nh, ny',
    palatalLabel: 'Mbaadi ñ / ɲ :',
    charsApplied: (n) => `Harfeere ${n} waylaama`,
    noChangeYet: 'Winndu walla ɗoɓɓu harfeere keeroriinde les ɗoo.',
    specialLettersTitle: 'Naatnugol harfeere Pulaar keeroriiɗe',
    samplesTitle: 'Jeri tabitinaaɗi ngam ƴeewtaade',
    variantsSearchPlaceholder: 'Yiylo konngol tabitinaangol (yeru : jam, ndiyam, munyal)…',
    variantsHonestyNote:
      'Calɗi tabitinaaɗi tan kollitetee. Ko tabitinaaka tawo, hollitetee ko nana e ƴeewto.',
    variantsNotAttested: 'Nana e ƴeewto',
    audioTitle: 'Binndol ↔ Daande (ɗemɗe 6)',
    audioSubtitle:
      'Winndu walla haal konngol ngam heɗaade no ngol janngirtee e ɗemngal cuɓaaɗo.',
    audioLangLabel: 'Ɗemngal janngugol',
    audioInputPlaceholder: 'Winndu walla haal konngol ngam heɗaade…',
    audioDictateHint: 'Wasiya : so a haalii e mikroo, binndol ngol naatata ɗoo e koye mum.',
  },
  en: {
    title: 'Authentic Pulaar Converter',
    subtitle:
      'Write Pulaar with its authentic Unicode characters (ɓ, ɗ, ŋ, ñ, ƴ), compare verified regional variants, and switch between text and audio.',
    tabOrtho: 'Pulaar Script',
    tabVariants: 'Verified Variants',
    tabAudio: 'Text & Audio',
    honestyBanner:
      '100% faithful tool: no words or regional equivalences are ever invented. Only exact character conversions and attested forms are shown.',
    inputLabel: 'Source input (shortcuts b’, d’, y’, ny, bh, dh…)',
    inputPlaceholder: "Example: Mid'o yid'i janngude d'emngal pulaar…",
    outputLabel: 'Official Pulaar Orthography (Unicode)',
    outputPlaceholder: 'Converted text with ɓ, ɗ, ŋ, ñ, ƴ appears live here.',
    copyBtn: 'Copy',
    copiedBtn: 'Copied',
    clearBtn: 'Clear',
    reverseBtn: 'To ASCII shortcuts',
    digraphToggle: 'Also convert bh, dh, yh, nh, ny',
    palatalLabel: 'Palatal style:',
    charsApplied: (n) => `${n} character${n > 1 ? 's' : ''} converted`,
    noChangeYet: 'Type keyboard shortcuts or click any special letter below.',
    specialLettersTitle: 'Direct insert of special Pulaar letters',
    samplesTitle: 'Verified examples to try',
    variantsSearchPlaceholder: 'Search a verified expression (e.g. thank you, water, peace)…',
    variantsHonestyNote:
      'Only speaker-verified regional equivalences are shown. Unconfirmed slots remain transparently marked as under verification.',
    variantsNotAttested: 'Under verification',
    audioTitle: 'Text ↔ Audio Bridge (6 languages)',
    audioSubtitle:
      'Type or dictate text and hear it spoken in your chosen language (verified native Pulaar voices from the corpus always take priority).',
    audioLangLabel: 'Voice playback language',
    audioInputPlaceholder: 'Type or dictate a sentence to listen to…',
    audioDictateHint: 'Tip: voice dictation inserts directly into the text box.',
  },
  ar: {
    title: 'محوّل الكتابة البولارية الأصيلة',
    subtitle:
      'اكتب البولارية بأحرفها الصحيحة (ɓ, ɗ, ŋ, ñ, ƴ)، وقارن بين اللهجات الإقليمية الموثّقة، واستمع إلى النطق.',
    tabOrtho: 'الكتابة البولارية',
    tabVariants: 'اللهجات الموثّقة',
    tabAudio: 'النص والصوت',
    honestyBanner:
      'أداة أمينة 100٪: لا نخترع أي كلمة أو مقابل إقليمي غير مؤكّد. نعرض فقط التحويل الحرفي الدقيق والصيغ الموثّقة.',
    inputLabel: 'النص المُدخل (اختصارات b’, d’, y’, ny, bh, dh…)',
    inputPlaceholder: "مثال: Mid'o yid'i janngude d'emngal pulaar…",
    outputLabel: 'الكتابة البولارية الرسمية (Unicode)',
    outputPlaceholder: 'يظهر النص المحوّل بأحرف ɓ, ɗ, ŋ, ñ, ƴ هنا مباشرة.',
    copyBtn: 'نسخ',
    copiedBtn: 'تم النسخ',
    clearBtn: 'مسح',
    reverseBtn: 'إلى اختصارات ASCII',
    digraphToggle: 'تحويل bh, dh, yh, nh, ny أيضاً',
    palatalLabel: 'رسم الحرف:',
    charsApplied: (n) => `تم تحويل ${n} حرف`,
    noChangeYet: 'اكتب الاختصارات أو اضغط على الأحرف الخاصة أدناه.',
    specialLettersTitle: 'إدراج مباشر للأحرف البولارية الخاصة',
    samplesTitle: 'أمثلة موثّقة للتجربة',
    variantsSearchPlaceholder: 'ابحث عن عبارة موثّقة (مثل: ماء، سلام، شكراً)…',
    variantsHonestyNote:
      'تُعرض فقط الصيغ الإقليمية الموثّقة من متحدثين أصليين. اللهجات غير المؤكدة تبقى قيد التحقق بوضوح.',
    variantsNotAttested: 'قيد التحقق',
    audioTitle: 'جسر النص ↔ الصوت (6 لغات)',
    audioSubtitle: 'اكتب أو أملِ جملة واستمع إليها باللغة التي تختارها.',
    audioLangLabel: 'لغة القراءة الصوتية',
    audioInputPlaceholder: 'اكتب أو أملِ جملة للاستماع إليها…',
    audioDictateHint: 'نصيحة: الإملاء الصوتي يملأ مربع النص تلقائياً.',
  },
  zh: {
    title: '纯正普拉尔语转换器',
    subtitle: '轻松输入标准普拉尔语字母（ɓ, ɗ, ŋ, ñ, ƴ），对比经核实的地区变体，并支持文本语音互转。',
    tabOrtho: '标准拼写',
    tabVariants: '已核实变体',
    tabAudio: '文本与语音',
    honestyBanner: '100% 忠实于语言：绝不编造任何词汇或未经核实的地区对应词，仅展示精确字符转换与已核实形式。',
    inputLabel: '输入文本（快捷输入 b’, d’, y’, ny, bh, dh…）',
    inputPlaceholder: "示例：Mid'o yid'i janngude d'emngal pulaar…",
    outputLabel: '官方普拉尔语 Unicode 拼写',
    outputPlaceholder: '包含 ɓ, ɗ, ŋ, ñ, ƴ 的标准文本将实时显示在此处。',
    copyBtn: '复制',
    copiedBtn: '已复制',
    clearBtn: '清空',
    reverseBtn: '转为 ASCII 快捷形式',
    digraphToggle: '同时转换 bh, dh, yh, nh, ny',
    palatalLabel: '腭音写法：',
    charsApplied: (n) => `已转换 ${n} 个字符`,
    noChangeYet: '输入快捷组合或点击下方特殊字母按钮。',
    specialLettersTitle: '一键插入普拉尔语特殊字母',
    samplesTitle: '已核实示例',
    variantsSearchPlaceholder: '搜索已核实表达（如：水、谢谢、和平）…',
    variantsHonestyNote: '仅展示母语者核实的地区表达。尚未核实的变体均明确标注为核实中。',
    variantsNotAttested: '核实中',
    audioTitle: '文本 ↔ 语音工具（6 种语言）',
    audioSubtitle: '输入或听写句子，并以您选择的语言朗读收听。',
    audioLangLabel: '语音朗读语言',
    audioInputPlaceholder: '在此输入或听写需要朗读的句子…',
    audioDictateHint: '提示：语音听写会自动填入文本框。',
  },
  ru: {
    title: 'Подлинный конвертер пулаар',
    subtitle:
      'Пишите на пулаар правильными буквами (ɓ, ɗ, ŋ, ñ, ƴ), сравнивайте проверенные региональные варианты и озвучивайте текст.',
    tabOrtho: 'Письменность пулаар',
    tabVariants: 'Проверенные варианты',
    tabAudio: 'Текст и аудио',
    honestyBanner:
      '100% точность: мы не выдумываем слова и непроверенные диалектные соответствия — только точное преобразование букв и подтверждённые формы.',
    inputLabel: 'Исходный текст (сокращения b’, d’, y’, ny, bh, dh…)',
    inputPlaceholder: "Пример: Mid'o yid'i janngude d'emngal pulaar…",
    outputLabel: 'Официальная орфография пулаар (Unicode)',
    outputPlaceholder: 'Текст с буквами ɓ, ɗ, ŋ, ñ, ƴ появится здесь мгновенно.',
    copyBtn: 'Копировать',
    copiedBtn: 'Скопировано',
    clearBtn: 'Очистить',
    reverseBtn: 'В ASCII-сокращения',
    digraphToggle: 'Также преобразовывать bh, dh, yh, nh, ny',
    palatalLabel: 'Запись нёбного:',
    charsApplied: (n) => `Преобразовано символов: ${n}`,
    noChangeYet: 'Введите сокращения или нажмите на особую букву ниже.',
    specialLettersTitle: 'Быстрая вставка особых букв пулаар',
    samplesTitle: 'Проверенные примеры',
    variantsSearchPlaceholder: 'Поиск проверенного выражения (напр. вода, спасибо, мир)…',
    variantsHonestyNote:
      'Показаны только подтверждённые носителями формы. Непроверенные варианты честно отмечены как находящиеся на проверке.',
    variantsNotAttested: 'На проверке',
    audioTitle: 'Текст ↔ Аудио (6 языков)',
    audioSubtitle: 'Введите или продиктуйте фразу и прослушайте её на выбранном языке.',
    audioLangLabel: 'Язык озвучивания',
    audioInputPlaceholder: 'Введите или продиктуйте текст для озвучивания…',
    audioDictateHint: 'Подсказка: голосовая диктовка автоматически заполняет текстовое поле.',
  },
};

const COMPARE_VARIANTS: PulaarVariantId[] = [
  'fuuta_tooro',
  'fouta_djalon',
  'mali',
  'cameroun',
  'niger',
];

export const ConverterWorkspace: React.FC<ConverterWorkspaceProps> = ({
  uiLanguage,
  variantId,
  onChangeVariant,
  corpusEntries,
  onOpenCorrectionModal,
  billingToken,
}) => {
  const c = CONVERTER_COPY[uiLanguage] || CONVERTER_COPY.fr;
  const isFf = uiLanguage === 'ff';

  const [section, setSection] = useState<ConverterSection>('orthography');
  const [rawInput, setRawInput] = useState(VERIFIED_CONVERTER_SAMPLES[0].asciiInput);
  const [useDigraphs, setUseDigraphs] = useState(true);
  const [palatalStyle, setPalatalStyle] = useState<'ñ' | 'ɲ'>('ñ');
  const [copied, setCopied] = useState(false);

  const [variantQuery, setVariantQuery] = useState('');

  const [audioText, setAudioText] = useState('A jaaraama sanne, jam tan !');
  const [audioLang, setAudioLang] = useState<ResponseLanguage>('ff');
  const [audioError, setAudioError] = useState('');

  const inputRef = useRef<HTMLTextAreaElement>(null);

  const conversion = useMemo(
    () => convertToPulaarOrthography(rawInput, { useDigraphs, palatalStyle }),
    [rawInput, useDigraphs, palatalStyle]
  );

  const handleInsertChar = (char: string) => {
    insertTextAtCursor(inputRef.current, rawInput, char, setRawInput);
  };

  const handleCopyOutput = async () => {
    if (!conversion.output.trim()) return;
    try {
      await navigator.clipboard.writeText(conversion.output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleReverseToAscii = () => {
    setRawInput(convertPulaarToAsciiShortcuts(conversion.output));
  };

  const filteredEquivalences = useMemo(() => {
    const q = variantQuery.trim().toLowerCase();
    if (!q) return VERIFIED_REGIONAL_EQUIVALENCES;
    return VERIFIED_REGIONAL_EQUIVALENCES.filter((entry) => {
      const formsText = Object.values(entry.forms).join(' ');
      return `${entry.conceptFr} ${entry.conceptEn} ${formsText} ${entry.noteFr}`
        .toLowerCase()
        .includes(q);
    });
  }, [variantQuery]);

  // Also surface validated community corpus entries matching the regional search
  const matchingValidatedCorpus = useMemo(() => {
    const q = variantQuery.trim().toLowerCase();
    if (!q) return [];
    return corpusEntries
      .filter(
        (e) =>
          e.status === 'validated' &&
          `${e.sourceText} ${e.pulaarText} ${e.notes || ''}`.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [corpusEntries, variantQuery]);

  const variantName = (id: PulaarVariantId) => {
    const v = PULAAR_VARIANTS.find((item) => item.id === id);
    if (!v) return id;
    return isFf ? v.nameFf : v.nameFr;
  };

  return (
    <div className="max-w-5xl mx-auto w-full p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
            {c.title}
          </h1>
          <p className="text-sm text-[#56655F] dark:text-[#9EB3A9] mt-1 max-w-2xl">
            {c.subtitle}
          </p>
        </div>
        <div className="w-full md:w-72">
          <VariantSelector
            value={variantId}
            onChange={onChangeVariant}
            uiLanguage={uiLanguage}
            compact
          />
        </div>
      </div>

      {/* Honesty notice */}
      <div className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#3D4C46] dark:text-[#C5D4CC] bg-[#F6EFE0]/80 dark:bg-[#182821] border border-[#B8923A]/30 dark:border-[#D4B059]/25 rounded-xl px-4 py-3">
        <Info className="w-4 h-4 text-[#9A7426] dark:text-[#D4B059] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="leading-relaxed">{c.honestyBanner}</p>
      </div>

      {/* Internal Section Switcher */}
      <div
        role="tablist"
        aria-label={c.title}
        className="flex items-center gap-1 p-1 bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] rounded-xl overflow-x-auto"
      >
        {(
          [
            { id: 'orthography', label: c.tabOrtho, icon: Sparkles },
            { id: 'variants', label: c.tabVariants, icon: Globe2 },
            { id: 'audio', label: c.tabAudio, icon: Volume2 },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSection(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                isActive
                  ? 'bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0] font-semibold'
                  : 'text-[#56655F] dark:text-[#9EB3A9] hover:text-[#0D3B2E] dark:hover:text-[#F3EFE6] hover:bg-[#FAF7F0] dark:hover:bg-[#182C25]'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-[#D4B059]' : 'text-[#9A7426] dark:text-[#D4B059]'
                }`}
              />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. ORTHOGRAPHY CONVERTER */}
      {section === 'orthography' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] rounded-2xl p-4 sm:p-6 space-y-5">
            {/* Options row */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E7E1D4] dark:border-[#21362D]">
              <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm text-[#182420] dark:text-[#F3EFE6] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={useDigraphs}
                  onChange={(e) => setUseDigraphs(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#0D3B2E] dark:accent-[#D4B059]"
                />
                <span>{c.digraphToggle}</span>
              </label>

              <div className="flex items-center gap-2 text-xs">
                <span className="text-[#56655F] dark:text-[#9EB3A9]">{c.palatalLabel}</span>
                <div className="inline-flex p-0.5 rounded-lg bg-[#FAF7F0] dark:bg-[#182C25] border border-[#E7E1D4] dark:border-[#21362D]">
                  {(['ñ', 'ɲ'] as const).map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => setPalatalStyle(style)}
                      className={`px-2.5 py-1 rounded-md font-semibold transition-colors min-h-[28px] ${
                        palatalStyle === style
                          ? 'bg-[#0D3B2E] dark:bg-[#D4B059] text-[#FAF7F0] dark:text-[#0B1713]'
                          : 'text-[#56655F] dark:text-[#9EB3A9]'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Dual Input / Output Panes */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Source */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="pulaar-converter-input"
                    className="text-xs font-semibold text-[#56655F] dark:text-[#9EB3A9]"
                  >
                    {c.inputLabel}
                  </label>
                  <button
                    type="button"
                    onClick={() => setRawInput('')}
                    disabled={!rawInput}
                    className="inline-flex items-center gap-1 text-xs text-[#56655F] dark:text-[#9EB3A9] hover:text-[#0D3B2E] dark:hover:text-[#F3EFE6] disabled:opacity-40"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    <span>{c.clearBtn}</span>
                  </button>
                </div>
                <textarea
                  id="pulaar-converter-input"
                  ref={inputRef}
                  rows={5}
                  dir="ltr"
                  value={rawInput}
                  onChange={(e) => setRawInput(e.target.value)}
                  placeholder={c.inputPlaceholder}
                  className="w-full rounded-xl border border-[#E7E1D4] dark:border-[#284237] bg-[#FAF7F0] dark:bg-[#182C25] p-4 text-sm sm:text-base text-[#182420] dark:text-[#F3EFE6] placeholder:text-[#56655F] dark:placeholder:text-[#9EB3A9] focus:bg-white dark:focus:bg-[#11221C] focus:outline-none focus:ring-2 focus:ring-[#0D3B2E] dark:focus:ring-[#D4B059]"
                />
                <div className="flex items-center justify-between gap-2">
                  <MicRecorderButton
                    variantId={variantId}
                    dictationLanguage="ff"
                    uiLanguage={uiLanguage}
                    onTranscript={(txt) =>
                      setRawInput((prev) => (prev ? `${prev.trim()} ${txt}` : txt))
                    }
                    onError={setAudioError}
                    billingToken={billingToken}
                  />
                  <button
                    type="button"
                    onClick={handleReverseToAscii}
                    disabled={!conversion.output.trim()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] rounded-xl border border-[#E7E1D4] dark:border-[#284237] bg-[#FAF7F0] dark:bg-[#182C25] hover:bg-[#F3EDE0] dark:hover:bg-[#20382F] text-xs font-medium text-[#0D3B2E] dark:text-[#F3EFE6] disabled:opacity-40 transition-colors"
                  >
                    <ArrowRightLeft className="w-3.5 h-3.5 text-[#9A7426] dark:text-[#D4B059]" />
                    <span>{c.reverseBtn}</span>
                  </button>
                </div>
              </div>

              {/* Converted Output */}
              <div className="space-y-2 flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#0D3B2E] dark:text-[#D4B059]">
                    {c.outputLabel}
                  </span>
                  <span className="text-xs font-mono tabular-nums text-[#56655F] dark:text-[#9EB3A9]">
                    {conversion.replacementsCount > 0
                      ? c.charsApplied(conversion.replacementsCount)
                      : ''}
                  </span>
                </div>

                <div
                  dir="ltr"
                  className="flex-1 min-h-[146px] rounded-xl border border-[#B8923A]/40 dark:border-[#D4B059]/35 bg-[#FAF7F0] dark:bg-[#182C25] p-4 flex flex-col justify-between gap-3"
                >
                  {conversion.output.trim() ? (
                    <p className="font-display text-lg sm:text-xl text-[#0D3B2E] dark:text-[#F3EFE6] leading-relaxed whitespace-pre-wrap break-words">
                      {conversion.output}
                    </p>
                  ) : (
                    <p className="text-sm text-[#56655F] dark:text-[#9EB3A9] italic">
                      {c.outputPlaceholder}
                    </p>
                  )}

                  {conversion.appliedRules.length > 0 && (
                    <div className="pt-2 border-t border-[#E7E1D4] dark:border-[#21362D] flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-[#56655F] dark:text-[#9EB3A9]">
                      {conversion.appliedRules.map((r) => (
                        <span key={`${r.from}-${r.to}`}>
                          {r.from} → <strong className="text-[#0D3B2E] dark:text-[#D4B059]">{r.to}</strong> ({r.count})
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <SpeakButton
                    text={conversion.output}
                    uiLanguage={uiLanguage}
                    variantId={variantId}
                    textLanguage="ff"
                    compact
                    onError={setAudioError}
                    billingToken={billingToken}
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopyOutput()}
                    disabled={!conversion.output.trim()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] rounded-xl bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0] text-xs font-semibold hover:bg-[#165341] dark:hover:bg-[#237B61] disabled:opacity-40 transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#D4B059]" />
                        <span>{c.copiedBtn}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{c.copyBtn}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {audioError && (
              <p className="text-xs text-red-700 dark:text-red-300">{audioError}</p>
            )}

            {/* Direct special letter reference & insertion bar */}
            <div className="pt-4 border-t border-[#E7E1D4] dark:border-[#21362D] space-y-3">
              <div className="text-xs font-semibold text-[#56655F] dark:text-[#9EB3A9]">
                {c.specialLettersTitle}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {PULAAR_SPECIAL_LETTERS.map((item) => (
                  <div
                    key={item.lower}
                    className="rounded-xl border border-[#E7E1D4] dark:border-[#21362D] bg-[#FAF7F0]/70 dark:bg-[#182C25]/70 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleInsertChar(item.lower)}
                          className="w-9 h-9 rounded-lg bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#284237] hover:border-[#B8923A] font-display text-lg font-semibold text-[#0D3B2E] dark:text-[#F3EFE6] transition-colors"
                          title={item.nameFr}
                        >
                          {item.lower}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleInsertChar(item.upper)}
                          className="w-9 h-9 rounded-lg bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#284237] hover:border-[#B8923A] font-display text-base font-semibold text-[#0D3B2E] dark:text-[#F3EFE6] transition-colors"
                          title={item.nameFr}
                        >
                          {item.upper}
                        </button>
                      </div>
                    </div>
                    <div className="text-[11px] text-[#56655F] dark:text-[#9EB3A9] space-y-0.5">
                      <div className="font-mono text-[#9A7426] dark:text-[#D4B059]">
                        {item.shortcuts.join(' · ')}
                      </div>
                      <div className="truncate">
                        <span className="font-medium text-[#182420] dark:text-[#F3EFE6]">
                          {item.examplePulaar}
                        </span>{' '}
                        ({item.exampleFr})
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Verified samples */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold text-[#56655F] dark:text-[#9EB3A9]">
              {c.samplesTitle}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {VERIFIED_CONVERTER_SAMPLES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => setRawInput(sample.asciiInput)}
                  className="text-left rounded-xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] hover:border-[#B8923A] dark:hover:border-[#D4B059] p-3.5 transition-colors space-y-1"
                >
                  <div className="text-xs font-semibold text-[#9A7426] dark:text-[#D4B059]">
                    {sample.label}
                  </div>
                  <div className="text-xs font-mono text-[#182420] dark:text-[#F3EFE6]" dir="ltr">
                    {sample.asciiInput}
                  </div>
                  <div className="text-[11px] text-[#56655F] dark:text-[#9EB3A9]">
                    {sample.glossFr}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. VERIFIED REGIONAL VARIANTS COMPARATOR */}
      {section === 'variants' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#56655F] dark:text-[#9EB3A9] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={variantQuery}
                onChange={(e) => setVariantQuery(e.target.value)}
                placeholder={c.variantsSearchPlaceholder}
                className="w-full min-h-[42px] ps-9 pe-3 py-2 rounded-xl border border-[#E7E1D4] dark:border-[#284237] bg-white dark:bg-[#11221C] text-sm text-[#182420] dark:text-[#F3EFE6] placeholder:text-[#56655F] dark:placeholder:text-[#9EB3A9] focus:outline-none focus:ring-2 focus:ring-[#0D3B2E] dark:focus:ring-[#D4B059]"
              />
            </div>
            <p className="text-xs text-[#56655F] dark:text-[#9EB3A9] max-w-md">
              {c.variantsHonestyNote}
            </p>
          </div>

          {filteredEquivalences.length > 0 ? (
            <div className="space-y-4">
              {filteredEquivalences.map((eq) => (
                <article
                  key={eq.id}
                  className="rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E7E1D4] dark:border-[#21362D] pb-3">
                    <h2 className="font-display text-lg font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
                      {uiLanguage === 'en' ? eq.conceptEn : eq.conceptFr}
                    </h2>
                    <span className="text-xs text-[#56655F] dark:text-[#9EB3A9]">
                      {uiLanguage === 'en' ? eq.conceptFr : eq.conceptEn}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {COMPARE_VARIANTS.map((vId) => {
                      const attested = eq.forms[vId];
                      return (
                        <div
                          key={vId}
                          className="rounded-xl border border-[#E7E1D4] dark:border-[#21362D] bg-[#FAF7F0]/75 dark:bg-[#182C25]/70 p-3.5 flex flex-col justify-between gap-2"
                        >
                          <div className="text-[11px] font-semibold text-[#9A7426] dark:text-[#D4B059]">
                            {variantName(vId)}
                          </div>
                          {attested ? (
                            <div className="flex items-center justify-between gap-2">
                              <span
                                dir="ltr"
                                className="font-display text-sm sm:text-base font-medium text-[#182420] dark:text-[#F3EFE6]"
                              >
                                {attested}
                              </span>
                              <SpeakButton
                                text={attested}
                                uiLanguage={uiLanguage}
                                variantId={vId}
                                textLanguage="ff"
                                compact
                                billingToken={billingToken}
                              />
                            </div>
                          ) : (
                            <span className="text-xs italic text-[#56655F] dark:text-[#9EB3A9]">
                              {c.variantsNotAttested}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-xs text-[#56655F] dark:text-[#9EB3A9] leading-relaxed">
                    {uiLanguage === 'en' ? eq.noteEn : eq.noteFr}
                  </p>
                </article>
              ))}
            </div>
          ) : matchingValidatedCorpus.length > 0 ? (
            <div className="space-y-3">
              {matchingValidatedCorpus.map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-2xl bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] p-4 flex items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="text-xs font-semibold text-[#9A7426] dark:text-[#D4B059]">
                      {variantName(entry.variantId)}
                    </div>
                    <div className="font-display text-base font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
                      {entry.pulaarText}
                    </div>
                    <div className="text-xs text-[#56655F] dark:text-[#9EB3A9]">
                      {entry.sourceText}
                    </div>
                  </div>
                  <SpeakButton
                    text={entry.pulaarText}
                    uiLanguage={uiLanguage}
                    variantId={entry.variantId}
                    textLanguage="ff"
                    compact
                    billingToken={billingToken}
                  />
                </div>
              ))}
            </div>
          ) : (
            <UnverifiedInfoNotice
              uiLanguage={uiLanguage}
              term={variantQuery}
              onProposeVerification={() => onOpenCorrectionModal(variantQuery, '')}
            />
          )}
        </div>
      )}

      {/* 3. MULTILINGUAL TEXT <-> AUDIO BRIDGE */}
      {section === 'audio' && (
        <div className="bg-white dark:bg-[#11221C] border border-[#E7E1D4] dark:border-[#21362D] rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-xl font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">
              {c.audioTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#56655F] dark:text-[#9EB3A9]">
              {c.audioSubtitle}
            </p>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#56655F] dark:text-[#9EB3A9]">
              {c.audioLangLabel}
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {SUPPORTED_LANGUAGES.map((lang) => {
                const isSelected = audioLang === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setAudioLang(lang.code)}
                    className={`px-3 py-1.5 min-h-[36px] rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0] border-transparent'
                        : 'bg-[#FAF7F0] dark:bg-[#182C25] text-[#182420] dark:text-[#F3EFE6] border-[#E7E1D4] dark:border-[#21362D] hover:border-[#B8923A]'
                    }`}
                  >
                    {lang.nativeName}
                  </button>
                );
              })}
            </div>
          </div>

          <textarea
            rows={4}
            dir={audioLang === 'ar' ? 'rtl' : 'ltr'}
            value={audioText}
            onChange={(e) => setAudioText(e.target.value)}
            placeholder={c.audioInputPlaceholder}
            className="w-full rounded-xl border border-[#E7E1D4] dark:border-[#284237] bg-[#FAF7F0] dark:bg-[#182C25] p-4 text-sm sm:text-base text-[#182420] dark:text-[#F3EFE6] placeholder:text-[#56655F] dark:placeholder:text-[#9EB3A9] focus:bg-white dark:focus:bg-[#11221C] focus:outline-none focus:ring-2 focus:ring-[#0D3B2E] dark:focus:ring-[#D4B059]"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <MicRecorderButton
                variantId={variantId}
                dictationLanguage={audioLang === 'fr' ? 'fr' : 'ff'}
                uiLanguage={uiLanguage}
                onTranscript={(txt) =>
                  setAudioText((prev) => (prev ? `${prev.trim()} ${txt}` : txt))
                }
                onError={setAudioError}
                billingToken={billingToken}
              />
              <SpeakButton
                text={audioText}
                uiLanguage={uiLanguage}
                variantId={variantId}
                textLanguage={audioLang}
                showReplay
                onError={setAudioError}
                billingToken={billingToken}
              />
            </div>

            <span className="text-xs text-[#56655F] dark:text-[#9EB3A9]">
              {c.audioDictateHint}
            </span>
          </div>

          {audioError && (
            <p className="text-xs text-red-700 dark:text-red-300">{audioError}</p>
          )}
        </div>
      )}
    </div>
  );
};
