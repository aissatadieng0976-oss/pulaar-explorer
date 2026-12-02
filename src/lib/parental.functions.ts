import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

const pin = z.string().regex(/^\d{4}$/, 'PIN must be exactly 4 digits');
const minutes = z.number().int().min(1).max(1440);

export const linkChild = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ email: z.string().trim().email().max(255), pin }))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc('claim_pulaar_child', {
      child_email: data.email,
      parental_pin: data.pin,
    });
    if (error) throw new Error('Compte enfant introuvable ou autorisation parentale manquante.');
    return { ok: true };
  });

export const changeChildTime = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ childId: z.string().uuid(), pin, minutes }))
  .handler(async ({ data, context }) => {
    const { data: ok, error } = await context.supabase.rpc('check_parental_pin', {
      child_id: data.childId,
      parental_pin: data.pin,
      new_screen_minutes: data.minutes,
    });
    if (error || !ok) throw new Error('PIN incorrect ou compte non autorisé.');
    return { ok: true };
  });

/** Own parental settings: is a PIN already set, and the daily screen-time limit. */
export const readParentalSettings = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from('parental_settings')
      .select('screen_minutes')
      .eq('user_id', context.userId)
      .maybeSingle();
    if (error) throw new Error('Réglages parentaux indisponibles.');
    return { hasPin: Boolean(data), minutes: data?.screen_minutes ?? null };
  });

/** Creates the PIN on first use, or replaces it after the current one is confirmed. */
export const saveParentalPin = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ oldPin: pin.optional(), newPin: pin, minutes: minutes.optional() }))
  .handler(async ({ data, context }) => {
    const { data: ok, error } = await context.supabase.rpc('change_parental_pin', {
      old_pin: data.oldPin ?? '',
      new_pin: data.newPin,
      ...(data.minutes !== undefined ? { daily_minutes: data.minutes } : {}),
    });
    if (error || !ok) throw new Error('Vérifiez votre code PIN parental actuel.');
    return { ok: true };
  });

export const checkParentalPin = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ pin }))
  .handler(async ({ data, context }) => {
    const { data: ok, error } = await context.supabase.rpc('verify_parental_pin', { pin: data.pin });
    if (error) throw new Error('Vérification impossible.');
    return { ok: Boolean(ok) };
  });

export const readScreenTime = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc('get_screen_time_state');
    const row = data?.[0];
    if (error || !row) throw new Error('Temps d’écran indisponible.');
    return {
      usedSeconds: Number(row.used_seconds ?? 0),
      limitMinutes: row.limit_minutes === null ? null : Number(row.limit_minutes),
      blocked: Boolean(row.blocked),
    };
  });

export const logScreenSeconds = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ seconds: z.number().int().min(0).max(300) }))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc('add_screen_seconds', { added: data.seconds });
    if (error) throw new Error('Temps d’écran non enregistré.');
    return { ok: true };
  });
