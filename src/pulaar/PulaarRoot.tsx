import { MotionConfig } from 'framer-motion';
import App from './App';
import { AppHelpAssistant } from './components/AppHelpAssistant';
import { FavoritesProvider } from './context/FavoritesContext';
import { ThemeProvider } from './context/ThemeContext';
import { UniversalLanguageProvider } from './context/UniversalLanguageContext';
import { VoiceProfileProvider } from './context/VoiceProfileContext';
import { APP_TRANSITION } from './lib/motion';
import { AccountProvider } from './context/AccountContext';
import { ScreenTimeProvider } from './context/ScreenTimeContext';
import { AccountEntryGate } from './components/AccountEntryGate';

export default function PulaarRoot() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user" transition={APP_TRANSITION}>
        <UniversalLanguageProvider>
          <VoiceProfileProvider>
            <FavoritesProvider>
              <AccountProvider><ScreenTimeProvider><AccountEntryGate><App /><AppHelpAssistant /></AccountEntryGate></ScreenTimeProvider></AccountProvider>
            </FavoritesProvider>
          </VoiceProfileProvider>
        </UniversalLanguageProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
