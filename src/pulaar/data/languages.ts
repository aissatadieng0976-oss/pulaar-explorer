// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import type {
  ResponseLanguage,
  TranslationLanguage,
  UILanguage,
} from '../types/pulaar';

export interface LanguageMeta {
  code: UILanguage;
  shortCode: string;
  nativeName: string;
  frenchName: string;
  dir: 'ltr' | 'rtl';
  bcp47: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {
    code: 'ff',
    shortCode: 'FF',
    nativeName: 'Pulaar',
    frenchName: 'Pulaar',
    dir: 'ltr',
    bcp47: 'ff-SN',
  },
  {
    code: 'fr',
    shortCode: 'FR',
    nativeName: 'Français',
    frenchName: 'Français',
    dir: 'ltr',
    bcp47: 'fr-FR',
  },
  {
    code: 'en',
    shortCode: 'EN',
    nativeName: 'English',
    frenchName: 'Anglais',
    dir: 'ltr',
    bcp47: 'en-US',
  },
  {
    code: 'ar',
    shortCode: 'AR',
    nativeName: 'العربية',
    frenchName: 'Arabe',
    dir: 'rtl',
    bcp47: 'ar-SA',
  },
  {
    code: 'zh',
    shortCode: 'ZH',
    nativeName: '中文',
    frenchName: 'Chinois',
    dir: 'ltr',
    bcp47: 'zh-CN',
  },
  {
    code: 'ru',
    shortCode: 'RU',
    nativeName: 'Русский',
    frenchName: 'Russe',
    dir: 'ltr',
    bcp47: 'ru-RU',
  },
];

export const VALID_UI_LANGUAGES = new Set<UILanguage>([
  'ff',
  'fr',
  'en',
  'ar',
  'zh',
  'ru',
]);

export function isValidUILanguage(value: unknown): value is UILanguage {
  return typeof value === 'string' && VALID_UI_LANGUAGES.has(value as UILanguage);
}

export function isValidResponseLanguage(value: unknown): value is ResponseLanguage {
  return isValidUILanguage(value);
}

export function isRtlLanguage(lang: UILanguage | ResponseLanguage | TranslationLanguage): boolean {
  return lang === 'ar';
}

export function getLanguageMeta(code: UILanguage): LanguageMeta {
  return (
    SUPPORTED_LANGUAGES.find((l) => l.code === code) || SUPPORTED_LANGUAGES[1]
  );
}

export function getTranslationLangLabel(
  lang: TranslationLanguage,
  uiLanguage: UILanguage
): string {
  const map: Record<TranslationLanguage, Record<UILanguage, string>> = {
    pulaar: {
      ff: 'Pulaar / Fulfulde',
      fr: 'Pulaar / Fulfulde',
      en: 'Pulaar / Fulfulde',
      ar: 'البولارية (Pulaar / Fulfulde)',
      zh: '普拉尔语 (Pulaar / Fulfulde)',
      ru: 'Пулаар (Pulaar / Fulfulde)',
    },
    fr: {
      ff: 'Farayse (Français)',
      fr: 'Français',
      en: 'French (Français)',
      ar: 'الفرنسية (Français)',
      zh: '法语 (Français)',
      ru: 'Французский (Français)',
    },
    en: {
      ff: 'Engele (English)',
      fr: 'Anglais (English)',
      en: 'English',
      ar: 'الإنجليزية (English)',
      zh: '英语 (English)',
      ru: 'Английский (English)',
    },
    ar: {
      ff: 'Arab (العربية)',
      fr: 'Arabe (العربية)',
      en: 'Arabic (العربية)',
      ar: 'العربية',
      zh: '阿拉伯语 (العربية)',
      ru: 'Арабский (العربية)',
    },
    zh: {
      ff: 'Sinuwaa (中文)',
      fr: 'Chinois (中文)',
      en: 'Chinese (中文)',
      ar: 'الصينية (中文)',
      zh: '中文',
      ru: 'Китайский (中文)',
    },
    ru: {
      ff: 'Ruusi (Русский)',
      fr: 'Russe (Русский)',
      en: 'Russian (Русский)',
      ar: 'الروسية (Русский)',
      zh: '俄语 (Русский)',
      ru: 'Русский',
    },
  };
  return map[lang][uiLanguage];
}

export interface CoreNavLabels {
  home: string;
  chat: string;
  translate: string;
  converter: string;
  vision: string;
  learn: string;
  culture: string;
  open_letter: string;
  encyclopedia: string;
  museum: string;
  tools: string;
  corpus: string;
  favorites: string;
  accessibility: string;
  subscriptions: string;
  settings: string;
  mainSpaces: string;
  comfortAccount: string;
  themeLight: string;
  themeDark: string;
  switchToLight: string;
  switchToDark: string;
  openMenu: string;
  closeMenu: string;
  voiceLabel: string;
  voiceFaq: string;
  voiceFaqHint: string;
}

export const CORE_NAV_LABELS: Record<UILanguage, CoreNavLabels> = {
  fr: {
    home: 'Accueil',
    chat: 'Discuter',
    translate: 'Traduire',
    converter: 'Convertisseur',
    vision: 'Explorer les images',
    learn: 'Apprendre',
    culture: 'Patrimoine',
    open_letter: 'Lettre Ouverte — EEH',
    encyclopedia: 'Savoirs & Monde',
    museum: 'Musée Papa Malick Dieng',
    tools: 'Calcul & Quiz',
    corpus: 'Corpus natif',
    favorites: 'Favoris',
    accessibility: 'Accessibilité & Paramètres',
    subscriptions: 'Abonnements',
    settings: 'Paramètres',
    mainSpaces: 'Navigation',
    comfortAccount: 'Confort & Compte',
    themeLight: 'Mode clair',
    themeDark: 'Mode sombre',
    switchToLight: 'Passer en mode clair',
    switchToDark: 'Passer en mode sombre',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
    voiceLabel: 'Voix',
    voiceFaq: 'FAQ Vocale',
    voiceFaqHint: 'Micro, débit & bruit ambiant',
  },
  ff: {
    home: 'Jaɓɓorgo',
    chat: 'Yeewtidde',
    translate: 'Firo',
    converter: 'Waylirde binndol',
    vision: 'Yiytude nate',
    learn: 'Janngude',
    culture: 'Pinal',
    open_letter: 'Ɓataake Udditiiɗo — EEH',
    encyclopedia: 'Gannde & Aduna',
    museum: 'Musee Papa Malick Dieng',
    tools: 'Hiisa & Ƴeewndo',
    corpus: 'Finnde jibinɓe',
    favorites: 'Cuɓaaɗi',
    accessibility: 'Newaare & Teelte',
    subscriptions: 'Winnditaare',
    settings: 'Teelte',
    mainSpaces: 'Nokkuuji Pulaagu',
    comfortAccount: 'Newaare & Konte',
    themeLight: 'Mbaadi laaɓndi',
    themeDark: 'Mbaadi niɓɓiri',
    switchToLight: 'Naat e mbaadi laaɓndi',
    switchToDark: 'Naat e mbaadi niɓɓiri',
    openMenu: 'Uddit doggol',
    closeMenu: 'Uddu doggol',
    voiceLabel: 'Daande',
    voiceFaq: 'FAQ Daande',
    voiceFaqHint: 'Wasiyaaji mikroo e Pulaar',
  },
  en: {
    home: 'Home',
    chat: 'Chat',
    translate: 'Translate',
    converter: 'Converter',
    vision: 'Explore Images',
    learn: 'Learn',
    culture: 'Heritage',
    open_letter: 'Open Letter — EEH',
    encyclopedia: 'World & Knowledge',
    museum: 'Papa Malick Dieng Museum',
    tools: 'Calculator & Quiz',
    corpus: 'Native Corpus',
    favorites: 'Favorites',
    accessibility: 'Accessibility & Settings',
    subscriptions: 'Subscriptions',
    settings: 'Settings',
    mainSpaces: 'Spaces',
    comfortAccount: 'Comfort & Account',
    themeLight: 'Light mode',
    themeDark: 'Dark mode',
    switchToLight: 'Switch to light mode',
    switchToDark: 'Switch to dark mode',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    voiceLabel: 'Voice',
    voiceFaq: 'Voice FAQ',
    voiceFaqHint: 'Microphone, pace & background noise',
  },
  ar: {
    home: 'الرئيسية',
    chat: 'المحادثة',
    translate: 'الترجمة',
    converter: 'محوّل الكتابة',
    vision: 'استكشاف الصور',
    learn: 'التعلّم',
    culture: 'التراث',
    open_letter: 'رسالة مفتوحة — EEH',
    encyclopedia: 'المعارف والعالم',
    museum: 'متحف بابا ماليك ديينغ',
    tools: 'الحاسبة والاختبارات',
    corpus: 'المدوّنة الأصلية',
    favorites: 'المفضلة',
    accessibility: 'إمكانية الوصول والإعدادات',
    subscriptions: 'الاشتراكات',
    settings: 'الإعدادات',
    mainSpaces: 'الأقسام',
    comfortAccount: 'الراحة والحساب',
    themeLight: 'الوضع الفاتح',
    themeDark: 'الوضع الداكن',
    switchToLight: 'التبديل إلى الوضع الفاتح',
    switchToDark: 'التبديل إلى الوضع الداكن',
    openMenu: 'فتح القائمة',
    closeMenu: 'إغلاق القائمة',
    voiceLabel: 'الصوت',
    voiceFaq: 'الأسئلة الصوتية',
    voiceFaqHint: 'الميكروفون والنطق والضوضاء',
  },
  zh: {
    home: '首页',
    chat: '对话',
    translate: '翻译',
    converter: '拼写转换器',
    vision: '探索图像',
    learn: '学习',
    culture: '文化遗产',
    open_letter: '公开信 — EEH',
    encyclopedia: '世界百科',
    museum: '帕帕·马利克·迪昂博物馆',
    tools: '计算与问答',
    corpus: '母语语料库',
    favorites: '收藏',
    accessibility: '无障碍与设置',
    subscriptions: '订阅',
    settings: '设置',
    mainSpaces: '应用空间',
    comfortAccount: '体验与账户',
    themeLight: '浅色模式',
    themeDark: '深色模式',
    switchToLight: '切换为浅色模式',
    switchToDark: '切换为深色模式',
    openMenu: '打开菜单',
    closeMenu: '关闭菜单',
    voiceLabel: '语音',
    voiceFaq: '语音指南',
    voiceFaqHint: '麦克风、语速与环境降噪',
  },
  ru: {
    home: 'Главная',
    chat: 'Беседа',
    translate: 'Перевод',
    converter: 'Конвертер',
    vision: 'Обзор изображений',
    learn: 'Обучение',
    culture: 'Наследие',
    open_letter: 'Открытое письмо — EEH',
    encyclopedia: 'Знания и Мир',
    museum: 'Музей Папа Малика Дьенга',
    tools: 'Калькулятор и Викторины',
    corpus: 'Нативный корпус',
    favorites: 'Избранное',
    accessibility: 'Доступность и настройки',
    subscriptions: 'Подписки',
    settings: 'Настройки',
    mainSpaces: 'Разделы',
    comfortAccount: 'Комфорт и аккаунт',
    themeLight: 'Светлая тема',
    themeDark: 'Тёмная тема',
    switchToLight: 'Переключить на светлую тему',
    switchToDark: 'Переключить на тёмную тему',
    openMenu: 'Открыть меню',
    closeMenu: 'Закрыть меню',
    voiceLabel: 'Голос',
    voiceFaq: 'Справка по голосу',
    voiceFaqHint: 'Микрофон, темп и шум',
  },
};
