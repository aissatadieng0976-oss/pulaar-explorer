// @ts-nocheck — ported from the original PULAAR repo; typed under its looser config.
import { useCallback, useEffect, useState } from 'react';
import type { UILanguage } from '../types/pulaar';

export interface NotificationPrefs {
  aiReplies: boolean;
  corpusUpdates: boolean;
}

const PREFS_STORAGE_KEY = 'pulaar_gpt_push_prefs_v1';
const ENDPOINT_STORAGE_KEY = 'pulaar_gpt_push_endpoint_v1';

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function loadSavedPrefs(): NotificationPrefs {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<NotificationPrefs>;
      return {
        aiReplies: typeof parsed.aiReplies === 'boolean' ? parsed.aiReplies : true,
        corpusUpdates: typeof parsed.corpusUpdates === 'boolean' ? parsed.corpusUpdates : true,
      };
    }
  } catch {
    // Default preferences
  }
  return { aiReplies: true, corpusUpdates: true };
}

export function usePushNotifications(uiLanguage: UILanguage) {
  const [supported, setSupported] = useState(false);
  const [pushSupported, setPushSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [enabled, setEnabled] = useState(false);
  const [pushEndpoint, setPushEndpoint] = useState<string | null>(null);
  const [prefs, setPrefs] = useState<NotificationPrefs>(loadSavedPrefs);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const hasNotification = typeof window !== 'undefined' && 'Notification' in window;
    const hasSw = typeof navigator !== 'undefined' && 'serviceWorker' in navigator;
    const hasPush = typeof window !== 'undefined' && 'PushManager' in window;
    setSupported(hasNotification);
    setPushSupported(hasNotification && hasSw && hasPush);

    if (!hasNotification) return;
    setPermission(Notification.permission);

    if (hasSw && hasPush) {
      navigator.serviceWorker.ready
        .then((reg) => reg.pushManager.getSubscription())
        .then((sub) => {
          if (sub && Notification.permission === 'granted') {
            setEnabled(true);
            setPushEndpoint(sub.endpoint);
            try {
              localStorage.setItem(ENDPOINT_STORAGE_KEY, sub.endpoint);
            } catch {
              // Ignore storage error
            }
          } else if (Notification.permission === 'granted') {
            const hadLocal = Boolean(localStorage.getItem(ENDPOINT_STORAGE_KEY));
            if (hadLocal) setEnabled(true);
          }
        })
        .catch(() => undefined);
    }
  }, []);

  const syncWithServer = useCallback(
    async (sub: PushSubscription, nextPrefs: NotificationPrefs, lang: UILanguage) => {
      const json = sub.toJSON();
      if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) return;
      await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subscription: {
            endpoint: json.endpoint,
            keys: {
              p256dh: json.keys.p256dh,
              auth: json.keys.auth,
            },
          },
          preferences: {
            aiReplies: nextPrefs.aiReplies,
            corpusUpdates: nextPrefs.corpusUpdates,
            language: lang,
          },
        }),
      });
    },
    []
  );

  // Keep server language preference synced when user switches FR <-> Pulaar
  useEffect(() => {
    if (!enabled || !pushSupported) return;
    navigator.serviceWorker.ready
      .then((reg) => reg.pushManager.getSubscription())
      .then((sub) => {
        if (sub) {
          return syncWithServer(sub, prefs, uiLanguage);
        }
        return undefined;
      })
      .catch(() => undefined);
  }, [enabled, prefs, pushSupported, syncWithServer, uiLanguage]);

  const enableNotifications = useCallback(async () => {
    setError('');
    setFeedback('');
    if (!supported) {
      setError(
        uiLanguage === 'ff'
          ? 'Ngal jaynirgal jaɓaani tintine. Aaf Pulaagu e yaynirde jaɓɓorgo e iOS walla huutoro Chrome.'
          : 'Les notifications ne sont pas prises en charge sur ce navigateur (sur iOS, installez d’abord l’app sur l’écran d’accueil).'
      );
      return false;
    }

    setBusy(true);
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result !== 'granted') {
        setEnabled(false);
        setError(
          uiLanguage === 'ff'
            ? 'Yamiroore tintine salii e jaynirgal ngal. Yamir ɗum e teelte jaynirgal maa.'
            : 'Autorisation refusée. Activez les notifications dans les réglages du navigateur pour ce site.'
        );
        return false;
      }

      if (pushSupported) {
        try {
          const keyResp = await fetch('/api/push/public-key');
          const keyData = await keyResp.json();
          if (keyResp.ok && typeof keyData.publicKey === 'string' && keyData.publicKey) {
            const reg = await navigator.serviceWorker.ready;
            let sub = await reg.pushManager.getSubscription();
            if (!sub) {
              sub = await reg.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(keyData.publicKey),
              });
            }
            await syncWithServer(sub, prefs, uiLanguage);
            setPushEndpoint(sub.endpoint);
            try {
              localStorage.setItem(ENDPOINT_STORAGE_KEY, sub.endpoint);
            } catch {
              // Ignore storage error
            }
          }
        } catch {
          // Graceful fallback: local Service Worker / Notification API alerts still work
          try {
            localStorage.setItem(ENDPOINT_STORAGE_KEY, 'local');
          } catch {
            // Ignore
          }
        }
      }

      setEnabled(true);
      setFeedback(
        uiLanguage === 'ff'
          ? 'Tintine kuɓɓaama no haanirta.'
          : 'Notifications activées avec succès.'
      );
      return true;
    } catch {
      setError(
        uiLanguage === 'ff'
          ? 'Waawaano huɓɓude tintine jooni.'
          : 'Impossible d’activer les notifications pour le moment.'
      );
      return false;
    } finally {
      setBusy(false);
    }
  }, [prefs, pushSupported, supported, syncWithServer, uiLanguage]);

  const disableNotifications = useCallback(async () => {
    setError('');
    setFeedback('');
    setBusy(true);
    try {
      if (pushSupported) {
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        if (sub) {
          const endpoint = sub.endpoint;
          await sub.unsubscribe();
          await fetch('/api/push/unsubscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ endpoint }),
          }).catch(() => undefined);
        }
      }
      setEnabled(false);
      setPushEndpoint(null);
      try {
        localStorage.removeItem(ENDPOINT_STORAGE_KEY);
      } catch {
        // Ignore
      }
    } finally {
      setBusy(false);
    }
  }, [pushSupported]);

  const updatePreferences = useCallback(
    async (partial: Partial<NotificationPrefs>) => {
      const next = { ...prefs, ...partial };
      setPrefs(next);
      try {
        localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      if (enabled && pushSupported) {
        try {
          const reg = await navigator.serviceWorker.ready;
          const sub = await reg.pushManager.getSubscription();
          if (sub) {
            await syncWithServer(sub, next, uiLanguage);
          }
        } catch {
          // Ignore sync glitch
        }
      }
    },
    [enabled, prefs, pushSupported, syncWithServer, uiLanguage]
  );

  const showLocalNotification = useCallback(
    async (title: string, body: string, url = '/', tag = 'pulaar-local') => {
      if (!enabled || !supported || Notification.permission !== 'granted') return;
      try {
        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.ready;
          await reg.showNotification(title, {
            body,
            icon: '/pwa-192x192.png',
            badge: '/pwa-192x192.png',
            tag,
            data: { url },
          });
          return;
        }
        new Notification(title, { body, icon: '/pwa-192x192.png', tag });
      } catch {
        // Ignore if notification display is blocked by OS focus mode
      }
    },
    [enabled, supported]
  );

  const sendTestNotification = useCallback(async () => {
    setError('');
    setFeedback('');
    setBusy(true);
    try {
      if (pushEndpoint && pushEndpoint.startsWith('https://')) {
        const resp = await fetch('/api/push/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: pushEndpoint }),
        });
        if (resp.ok) {
          setFeedback(
            uiLanguage === 'ff'
              ? 'Tintinol ƴeewndo neldaama !'
              : 'Notification de test envoyée !'
          );
          return;
        }
      }
      // Fallback to immediate Service Worker notification
      await showLocalNotification(
        uiLanguage === 'ff'
          ? 'Pulaagu — Tintine ina golloo'
          : 'Pulaagu — Notifications actives',
        uiLanguage === 'ff'
          ? 'Maa a heɓ tintine so korpus oo hesɗitinaama walla so jaabawol IA arii.'
          : 'Vous serez alerté lors des mises à jour du corpus et des réponses de l’IA.',
        '/',
        'pulaar-test'
      );
      setFeedback(
        uiLanguage === 'ff'
          ? 'Tintinol ƴeewndo hollitaama !'
          : 'Notification de test affichée !'
      );
    } finally {
      setBusy(false);
    }
  }, [pushEndpoint, showLocalNotification, uiLanguage]);

  return {
    supported,
    pushSupported,
    permission,
    enabled,
    pushEndpoint,
    prefs,
    busy,
    error,
    feedback,
    enableNotifications,
    disableNotifications,
    updatePreferences,
    showLocalNotification,
    sendTestNotification,
    clearMessages: () => {
      setError('');
      setFeedback('');
    },
  };
}
