import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

export const listAdminAccounts = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
    if (!isAdmin) return { isAdmin: false, accounts: [] };
    const { data, error } = await context.supabase.rpc('admin_list_accounts');
    if (error) throw new Error('Impossible de charger les comptes.');
    return { isAdmin: true, accounts: data ?? [] };
  });

export const grantAccessDays = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid(), days: z.number().int().min(1).max(366) }))
  .handler(async ({ data, context }) => {
    const { data: until, error } = await context.supabase.rpc('admin_grant_days', { target: data.userId, days: data.days });
    if (error) throw new Error('Action refusée.');
    return { paidUntil: until as string };
  });

export const banAccount = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid(), reason: z.string().trim().min(3).max(300) }))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc('admin_ban_account', { target: data.userId, reason: data.reason });
    if (error) throw new Error('Action refusée.');
    return { ok: true };
  });
