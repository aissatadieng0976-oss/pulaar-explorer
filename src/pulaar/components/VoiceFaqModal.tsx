// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Globe2,
  HelpCircle,
  Mic,
  ShieldCheck,
  Sparkles,
  VolumeX,
  Waves,
  X,
} from 'lucide-react';
import type { UILanguage } from '../types/pulaar';

interface VoiceFaqModalProps {
  isOpen: boolean;
  onClose: () => void;
  uiLanguage: UILanguage;
}

interface VoiceFaqItem {
  id: string;
  icon: React.ReactNode;
  questionFr: string;
  questionFf: string;
  answerFr: string;
  answerFf: string;
  tipFr: string;
  tipFf: string;
}

const VOICE_FAQ_ITEMS: VoiceFaqItem[] = [
  {
    id: 'mic-distance',
    icon: <Mic className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7] shrink-0" />,
    questionFr: 'Quelle distance idéale garder avec le microphone ?',
    questionFf: 'Hol no mikroo oo foti woɗɗude hunuko ?',
    answerFr:
      'Maintenez votre téléphone ou votre micro à environ 15 à 20 cm de votre bouche, légèrement incliné sur le côté plutôt que directement dans l’axe du souffle. Évitez de poser votre doigt sur la grille du micro en bas du téléphone.',
    answerFf:
      'Jog telefon walla mikroo maa ko ina tolnoo e 15 haa 20 cm e hunuko maa, tawa wonaa e foofaango maa tigi-rigi. Woto uddit walla suuɗ nokku mikroo telefon oo e honndu maa.',
    tipFr: 'Repère simple : la largeur d’une main ouverte entre la bouche et le téléphone.',
    tipFf: 'Maandorɗo : yaajeende newre udditiinde hakkunde hunuko e telefon.',
  },
  {
    id: 'speech-pace',
    icon: <Waves className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7] shrink-0" />,
    questionFr: 'Quel débit de parole adopter pour les sons spécifiques du Pulaar ?',
    questionFf: 'Hol yaawre haala ɓurnde moƴƴude ngam harfeeje Pulaar ?',
    answerFr:
      'Parlez à un rythme naturel, posé et régulier — sans chuchoter ni crier. Prenez une brève pause entre les phrases et marquez clairement les voyelles longues doublées (aa, ee, ii, oo, uu) ainsi que les consonnes propres au Pulaar (ɓ, ɗ, ƴ, ŋ, ñ).',
    answerFf:
      'Haal e deeƴre e yaawre fotnde — woto guuma, woto wullu. Fooftu seeɗa hakkunde konnguɗi, kadi laaɓtin harfeeje juutɗe (aa, ee, ii, oo, uu) e harfeeje Pulaar keertiiɗe (ɓ, ɗ, ƴ, ŋ, ñ).',
    tipFr: 'Exemple : bien distinguer « bale » (court) et « baale » (long) améliore nettement la précision.',
    tipFf: 'Yeru : ceerndude no feewi daaɗe juutɗe e daaɗe raɓɓiɗe ina ɓeyda laaɓal winndugol ngol.',
  },
  {
    id: 'ambient-noise',
    icon: <VolumeX className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7] shrink-0" />,
    questionFr: 'Comment réduire l’impact du bruit ambiant ?',
    questionFf: 'Hol no dille nokku ɗee ustirtee ngam mikroo oo nana no feewi ?',
    answerFr:
      'Privilégiez un endroit calme, à l’abri du vent, de la télévision, de la radio ou de la circulation. En extérieur ou dans un lieu animé, l’utilisation d’écouteurs avec micro intégré (kit mains libres) rapproche le capteur de votre voix et filtre nettement mieux les sons parasites.',
    answerFf:
      'Suɓo nokku deeƴɗo, woɗɗii henndu, tele, rajo walla dille laawol. So a woni ko yaasi walla e nokku mo dille keewi, huutoraade heɗorɗe jogiiɗe mikroo ina ɓadtina daande maa, ina usta dille goɗɗe ɗee.',
    tipFr: 'Évitez de marcher face au vent pendant la dictée vocale.',
    tipFf: 'Woto haal tawa aɗa hucciti e henndu tiiɗndu.',
  },
  {
    id: 'regional-variant',
    icon: <Globe2 className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7] shrink-0" />,
    questionFr: 'Pourquoi sélectionner ma variante régionale avant de parler ?',
    questionFf: 'Ko waɗi ina haani suɓaade calɗi Pulaar ko adii haalde ?',
    answerFr:
      'Le choix de votre variante (Fuuta Tooro, Fuuta Jallon, Maasina, Niger, Cameroun, Nigeria, Tchad…) oriente le contexte orthographique et les salutations attendues (ex. « No mbadda / Jam tan » vs « No marsuɗaa / Jam tun ») lors de la transcription.',
    answerFf:
      'Suɓaade calɗi maa (Fuuta Tooro, Fuuta Jaloo, Maasina, Niiseer, Kameruun…) ina wallita njuɓɓudi ndii anndude kelme e calminaali nokku maa (yeru : « No mbadda » walla « No marsuɗaa »).',
    tipFr: 'Vérifiez le sélecteur de variante en haut de la discussion avant d’activer le mode vocal.',
    tipFf: 'Ƴeewto cuɓirgal calɗi to dow yeewtere ndee ko adii huɓɓude mikroo.',
  },
  {
    id: 'permissions-https',
    icon: <ShieldCheck className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7] shrink-0" />,
    questionFr: 'Que faire si le microphone ne capte rien ou est bloqué ?',
    questionFf: 'Hol ko waɗetee so mikroo oo nanngaani walla uddaama ?',
    answerFr:
      'Assurez-vous d’ouvrir Pulaagu via une connexion sécurisée HTTPS et d’avoir autorisé le microphone dans les paramètres du navigateur (icône cadenas ou réglages à gauche de la barre d’adresse). Utilisez le bouton « Tester le micro » dans la discussion pour vérifier la capture audio.',
    answerFf:
      'Ƴeewto so a udditii Pulaagu e jokkondiral kisnal HTTPS kadi a yamirii mikroo e jaynirgal ngal. Huutoro butoŋ « Ƴeewto mikroo » e nder yeewtere ndee ngam tabitinde.',
    tipFr: 'Coupez les autres applications qui utilisent déjà le micro (appels, enregistreurs).',
    tipFf: 'Dartin jaaɓnirɗe goɗɗe kuutortooɗe mikroo oo (noddaali, nanngirɗe daande).',
  },
  {
    id: 'verify-corpus',
    icon: <Sparkles className="w-4 h-4 text-[#064E3B] dark:text-[#6EE7B7] shrink-0" />,
    questionFr: 'Comment corriger une erreur de transcription en Pulaar ?',
    questionFf: 'Hol no juumre winndugol Pulaar feewnirtee ?',
    answerFr:
      'La reconnaissance vocale du Pulaar assistée par IA reste expérimentale. Après chaque dictée, vous pouvez ajuster rapidement les lettres spéciales grâce à la barre (ɓ, ɗ, ŋ, ɲ, ñ, ƴ) sous la zone de saisie, puis contribuer au Corpus natif ou enregistrer votre voix authentique.',
    answerFf:
      'Winndugol daande Pulaar e IA ko eɓɓoore tawo. Caggal kala haala, aɗa waawi feewnude harfeeje keertiiɗe e baar (ɓ, ɗ, ŋ, ɲ, ñ, ƴ) les nokku binndol oo, kadi mbaawaa ɓeydude e deftere konnguɗi.',
    tipFr: 'Chaque phrase validée par un locuteur natif améliore durablement Pulaagu.',
    tipFf: 'Kala konngol ngol haaloowo Pulaar tabitini ina ɓeyda ganndal Pulaagu.',
  },
];

export const VoiceFaqModal: React.FC<VoiceFaqModalProps> = ({
  isOpen,
  onClose,
  uiLanguage,
}) => {
  const [openItemId, setOpenItemId] = useState<string>(VOICE_FAQ_ITEMS[0].id);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="voice-faq-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-[1px]"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-2xl max-h-[88dvh] flex flex-col rounded-2xl bg-white dark:bg-[#10201B] border border-[#D4E3DC] dark:border-[#223B32] shadow-2xl overflow-hidden text-[#0F1F1A] dark:text-[#ECFDF5]"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-[#064E3B] dark:bg-[#0D2E24] text-white flex items-start justify-between gap-3 shrink-0 border-b border-transparent dark:border-[#223B32]">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white/10 text-[#FDE047] flex items-center justify-center shrink-0 mt-0.5">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h2
                    id="voice-faq-title"
                    className="font-display font-bold text-base sm:text-lg leading-snug"
                  >
                    {uiLanguage === 'ff'
                      ? 'FAQ Vocale · Wasiyaaji haalde Pulaar'
                      : 'FAQ Vocale · Reconnaissance optimale en Pulaar'}
                  </h2>
                  <p className="text-xs text-white/80 mt-0.5">
                    {uiLanguage === 'ff'
                      ? '15–20 cm e mikroo · Haala deeƴka · Nokku deeƴɗo'
                      : 'Distance 15–20 cm · Débit posé · Réduction du bruit ambiant'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={uiLanguage === 'ff' ? 'Uddu' : 'Fermer la FAQ Vocale'}
                className="p-2 rounded-xl text-white/80 hover:text-white hover:bg-white/10 min-h-[40px] min-w-[40px] flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick 3-rule summary strip */}
            <div className="px-5 py-3 bg-[#F3F8F5] dark:bg-[#0D1A16] border-b border-[#E2EBE6] dark:border-[#223B32] shrink-0">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <div className="rounded-xl bg-white dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] px-3 py-2">
                  <div className="font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
                    {uiLanguage === 'ff' ? '1. Woɗɗude mikroo' : '1. Distance micro'}
                  </div>
                  <div className="text-[#475569] dark:text-[#9AB2A7]">
                    {uiLanguage === 'ff' ? '15–20 cm e hunuko' : '15 à 20 cm, hors souffle'}
                  </div>
                </div>
                <div className="rounded-xl bg-white dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] px-3 py-2">
                  <div className="font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
                    {uiLanguage === 'ff' ? '2. Yaawre haala' : '2. Débit de parole'}
                  </div>
                  <div className="text-[#475569] dark:text-[#9AB2A7]">
                    {uiLanguage === 'ff' ? 'Deeƴre · aa, ɓ, ɗ, ƴ, ŋ, ñ' : 'Posé · marquer les sons Pulaar'}
                  </div>
                </div>
                <div className="rounded-xl bg-white dark:bg-[#152923] border border-[#E2EBE6] dark:border-[#223B32] px-3 py-2">
                  <div className="font-semibold text-[#064E3B] dark:text-[#6EE7B7]">
                    {uiLanguage === 'ff' ? '3. Nokku deeƴɗo' : '3. Bruit ambiant'}
                  </div>
                  <div className="text-[#475569] dark:text-[#9AB2A7]">
                    {uiLanguage === 'ff' ? 'Woɗɗo henndu e dille' : 'Calme ou écouteurs-micro'}
                  </div>
                </div>
              </div>
            </div>

            {/* Scrollable FAQ Accordion */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5">
              {VOICE_FAQ_ITEMS.map((item) => {
                const isExpanded = openItemId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border transition-colors ${
                      isExpanded
                        ? 'bg-[#FAFCFB] dark:bg-[#152923] border-[#064E3B]/30 dark:border-[#34D399]/35'
                        : 'bg-white dark:bg-[#10201B] border-[#E2EBE6] dark:border-[#223B32] hover:border-[#CBDAD2] dark:hover:border-[#2C4D41]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenItemId(isExpanded ? '' : item.id)}
                      aria-expanded={isExpanded}
                      className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left min-h-[48px]"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        {item.icon}
                        <span className="font-semibold text-sm text-[#0F1F1A] dark:text-[#ECFDF5]">
                          {uiLanguage === 'ff' ? item.questionFf : item.questionFr}
                        </span>
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#475569] dark:text-[#9AB2A7] shrink-0 transition-transform duration-150 ${
                          isExpanded ? 'rotate-180 text-[#064E3B] dark:text-[#6EE7B7]' : ''
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 pt-0.5 space-y-2 text-xs sm:text-sm text-[#334155] dark:text-[#B4C8BF] leading-relaxed border-t border-[#EEF4F1] dark:border-[#223B32]">
                            <p className="pt-2.5">
                              {uiLanguage === 'ff' ? item.answerFf : item.answerFr}
                            </p>
                            <p className="text-xs font-medium text-[#064E3B] dark:text-[#6EE7B7] bg-[#EEF4F1] dark:bg-[#0D1A16] border border-transparent dark:border-[#223B32] rounded-lg px-3 py-2">
                              {uiLanguage === 'ff' ? item.tipFf : item.tipFr}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 bg-[#F8FAF9] dark:bg-[#0D1A16] border-t border-[#E2EBE6] dark:border-[#223B32] flex items-center justify-end shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-[#064E3B] dark:bg-[#059669] text-white font-semibold text-sm hover:bg-[#053D2E] dark:hover:bg-[#10B981] transition-colors min-h-[44px]"
              >
                {uiLanguage === 'ff' ? 'Mi faami' : 'Compris'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
