import { supabase } from '@/integrations/supabase/client';

/**
 * Header carrying the signed-in session so server routes can identify the
 * account (and apply the permanent ban). It is a dedicated header because the
 * Authorization header is already used for the billing token.
 */
export async function sessionHeader(): Promise<Record<string, string>> {
  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    return token ? { 'X-Pulaar-Session': token } : {};
  } catch {
    return {};
  }
}

/** Asks the account context to re-read the access state right away. */
export function announceAccessChange(): void {
  try {
    window.dispatchEvent(new Event('pulaar:access-changed'));
  } catch {
    // Ignore storage/window errors.
  }
}
