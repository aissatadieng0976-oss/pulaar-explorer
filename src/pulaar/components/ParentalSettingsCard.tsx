import { useEffect, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  readParentalSettings,
  readScreenTime,
  saveParentalPin,
} from '@/lib/parental.functions';
import { formatScreenDuration } from '../lib/screenTime';

/** Lets the account owner create or change the 4-digit parental PIN and the daily screen-time limit. */
export function ParentalSettingsCard() {
  const readSettings = useServerFn(readParentalSettings);
  const readTime = useServerFn(readScreenTime);
  const save = useServerFn(saveParentalPin);
  const [hasPin, setHasPin] = useState(false);
  const [minutes, setMinutes] = useState(60);
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [time, setTime] = useState<{ usedSeconds: number; limitMinutes: number | null } | null>(
    null,
  );

  const load = async () => {
    try {
      const settings = await readSettings();
      setHasPin(settings.hasPin);
      if (settings.minutes) setMinutes(settings.minutes);
      const state = await readTime();
      setTime({ usedSeconds: state.usedSeconds, limitMinutes: state.limitMinutes });
      setMessage('');
    } catch {
      setMessage('Réglages parentaux indisponibles pour le moment.');
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^\d{4}$/.test(newPin)) {
      setMessage('Le code PIN doit contenir exactement 4 chiffres.');
      return;
    }
    if (newPin !== confirm) {
      setMessage('Les deux codes PIN ne correspondent pas.');
      return;
    }
    setBusy(true);
    try {
      await save({
        data: {
          ...(hasPin && oldPin ? { oldPin } : {}),
          newPin,
          minutes: Math.min(1440, Math.max(1, Math.round(minutes))),
        },
      });
      setOldPin('');
      setNewPin('');
      setConfirm('');
      setHasPin(true);
      setMessage('Code PIN et temps d’écran enregistrés.');
      await load();
    } catch {
      setMessage('Vérifiez votre code PIN parental actuel.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-4 border-b border-border pb-5">
      <h2 className="font-display text-2xl text-foreground">Code PIN parental &amp; temps d’écran</h2>
      <p className="text-sm text-muted-foreground">
        {hasPin
          ? 'Un code PIN protège déjà ce compte. Saisissez-le pour le changer ou régler la limite.'
          : 'Créez un code PIN à 4 chiffres pour protéger les réglages de temps d’écran.'}
      </p>
      {time && (
        <p className="text-sm">
          Temps d’écran aujourd’hui : {formatScreenDuration(time.usedSeconds)}
          {time.limitMinutes ? ` / ${time.limitMinutes} min autorisées` : ' (aucune limite fixée)'}
        </p>
      )}
      <form className="space-y-4" onSubmit={(event) => void submit(event)}>
        {hasPin && (
          <label className="block space-y-2">
            Code PIN actuel
            <Input
              type="password"
              inputMode="numeric"
              pattern="[0-9]{4}"
              minLength={4}
              maxLength={4}
              autoComplete="off"
              required
              value={oldPin}
              onChange={(event) => setOldPin(event.target.value)}
            />
          </label>
        )}
        <label className="block space-y-2">
          {hasPin ? 'Nouveau code PIN (4 chiffres)' : 'Code PIN (4 chiffres)'}
          <Input
            type="password"
            inputMode="numeric"
            pattern="[0-9]{4}"
            minLength={4}
            maxLength={4}
            autoComplete="off"
            required
            value={newPin}
            onChange={(event) => setNewPin(event.target.value)}
          />
        </label>
        <label className="block space-y-2">
          Confirmer le code PIN
          <Input
            type="password"
            inputMode="numeric"
            pattern="[0-9]{4}"
            minLength={4}
            maxLength={4}
            autoComplete="off"
            required
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
          />
        </label>
        <label className="block space-y-2">
          Temps d’écran quotidien (minutes)
          <Input
            type="number"
            min={1}
            max={1440}
            value={minutes}
            onChange={(event) => setMinutes(Number(event.target.value))}
          />
        </label>
        <Button disabled={busy} className="sadel-action" type="submit">
          {hasPin ? 'Enregistrer le PIN et la limite' : 'Créer le PIN et la limite'}
        </Button>
      </form>
      <p role="status" className="text-sm text-muted-foreground">
        {message}
      </p>
    </section>
  );
}
