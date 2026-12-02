import React from 'react';
import { HelpCircle, PlusCircle } from 'lucide-react';
import type { UILanguage } from '../types/pulaar';

interface UnverifiedInfoNoticeProps {
  uiLanguage: UILanguage;
  /** Optional queried term/word to display warmly in the notice */
  term?: string;
  /** Optional custom explanation message overriding the default body */
  customMessage?: string;
  /** Optional callback to propose a verified native-speaker contribution */
  onProposeVerification?: () => void;
  /** Compact inline layout for popovers and dropdown panels */
  compact?: boolean;
  className?: string;
}

const UNVERIFIED_COPY: Record<
  UILanguage,
  {
    titleWithTerm: (term: string) => string;
    titleDefault: string;
    bodyDefault: string;
    ctaLabel: string;
  }
> = {
  fr: {
    titleWithTerm: (term) => `« ${term} » est en cours de vérification`,
    titleDefault: 'Information en cours de vérification',
    bodyDefault:
      'Ce terme ou cette information n’est pas encore vérifié dans le corpus Pulaagu. Par respect pour la langue, nous n’inventons aucune traduction : vous pouvez la confirmer auprès d’un locuteur natif ou proposer une contribution vérifiée.',
    ctaLabel: 'Proposer une vérification au corpus',
  },
  ff: {
    titleWithTerm: (term) => `« ${term} » nana e ƴeewto`,
    titleDefault: 'Kabaaru oo nana e ƴeewto',
    bodyDefault:
      'Ndii helmere walla kabaaru tabitinaaka tawo e nder finnde Pulaagu. Min cosataa firo : eɗen mbaawi ƴeewtindaade ɗum e haaloowo ɗemngal jibinannde walla ɓeydude ɗum so tabitinaama.',
    ctaLabel: 'Ɓeydu walla tabitin e finnde',
  },
  en: {
    titleWithTerm: (term) => `“${term}” is currently under verification`,
    titleDefault: 'Information under verification',
    bodyDefault:
      'This term or cultural detail has not yet been verified in the Pulaagu corpus. Out of respect for the language, we never invent translations — you may confirm it with a native speaker or suggest a verified contribution.',
    ctaLabel: 'Suggest a corpus verification',
  },
  ar: {
    titleWithTerm: (term) => `« ${term} » قيد التحقق حالياً`,
    titleDefault: 'هذه المعلومة قيد التحقق',
    bodyDefault:
      'لم يتم التحقق بعد من هذا المصطلح أو هذه المعلومة في مدوّنة Pulaagu. احتراماً للغة البولارية، لا نخترع أي ترجمة غير مؤكدة؛ يمكنك التأكد من متحدث أصلي أو اقتراح إضافة موثّقة.',
    ctaLabel: 'اقتراح تحقق في المدوّنة',
  },
  zh: {
    titleWithTerm: (term) => `“${term}”正在核实中`,
    titleDefault: '信息正在核实中',
    bodyDefault:
      '该词语或文化信息尚未在 Pulaagu 语料库中得到核实。出于对普拉尔语的尊重，我们绝不编造翻译；欢迎向母语者求证，或提交经核实的补充内容。',
    ctaLabel: '向语料库提交核实建议',
  },
  ru: {
    titleWithTerm: (term) => `«${term}» находится на проверке`,
    titleDefault: 'Информация на проверке',
    bodyDefault:
      'Этот термин или сведение ещё не подтверждены в корпусе Pulaagu. Из уважения к языку мы никогда не выдумываем переводы — вы можете уточнить его у носителя языка или предложить проверенную запись.',
    ctaLabel: 'Предложить проверку в корпус',
  },
};

/**
 * Règle fondamentale PULAAR (6 langues) :
 * Ne jamais afficher « Inconnu » seul. Toujours expliquer chaleureusement et honnêtement
 * dans la langue choisie que l'information n'est pas encore vérifiée.
 */
export const UnverifiedInfoNotice: React.FC<UnverifiedInfoNoticeProps> = ({
  uiLanguage,
  term,
  customMessage,
  onProposeVerification,
  compact = false,
  className = '',
}) => {
  const copy = UNVERIFIED_COPY[uiLanguage] || UNVERIFIED_COPY.fr;
  const cleanTerm = term?.trim();
  const title = cleanTerm ? copy.titleWithTerm(cleanTerm) : copy.titleDefault;
  const body = customMessage?.trim() || copy.bodyDefault;

  return (
    <div
      role="status"
      className={`rounded-xl border border-[#B8923A]/35 dark:border-[#D4B059]/30 bg-[#F6EFE0]/85 dark:bg-[#182821] text-[#182420] dark:text-[#F3EFE6] ${
        compact ? 'p-3 text-xs space-y-1.5' : 'p-4 text-xs sm:text-sm space-y-2'
      } ${className}`}
    >
      <div className="flex items-start gap-2.5">
        <HelpCircle
          className={`${
            compact ? 'w-4 h-4' : 'w-4 h-4 sm:w-5 sm:h-5'
          } text-[#9A7426] dark:text-[#D4B059] shrink-0 mt-0.5`}
          aria-hidden="true"
        />
        <div className="space-y-1 min-w-0">
          <p className="font-semibold text-[#0D3B2E] dark:text-[#F3EFE6]">{title}</p>
          <p className="leading-relaxed text-[#3D4C46] dark:text-[#C5D4CC]">{body}</p>
        </div>
      </div>

      {onProposeVerification && (
        <div className="ps-6 sm:ps-7 pt-0.5">
          <button
            type="button"
            onClick={onProposeVerification}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-lg bg-[#0D3B2E] dark:bg-[#1D6852] text-[#FAF7F0] text-xs font-medium hover:bg-[#165341] dark:hover:bg-[#237B61] transition-colors"
          >
            <PlusCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{copy.ctaLabel}</span>
          </button>
        </div>
      )}
    </div>
  );
};
