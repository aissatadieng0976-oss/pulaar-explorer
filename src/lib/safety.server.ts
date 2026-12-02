import { streamResponse } from '@lovable.dev/ai-gateway';
import { textViolationReason } from './textModeration';

/** Message shown on the permanent lock screen. */
export const BAN_LOCK_MESSAGE =
  "Accès définitivement banni — Violation grave des règles de dignité et de respect de l'application Pulaagu.";

function backend() {
  const url = process.env['SUPABASE_URL'];
  const key = process.env['SUPABASE_PUBLISHABLE_KEY'];
  return url && key ? { url, key } : null;
}

/** Session token sent by the app (dedicated header, or the classic bearer). */
export function sessionTokenOf(request: Request): string {
  const custom = request.headers.get('x-pulaar-session');
  if (custom && custom.trim()) return custom.trim();
  const auth = request.headers.get('authorization') ?? '';
  return auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
}

/** Confirms the caller's session and returns its user id, or null. */
export async function readSessionUserId(request: Request): Promise<string | null> {
  const token = sessionTokenOf(request);
  const env = backend();
  if (!token || !env) return null;
  try {
    const res = await fetch(`${env.url}/auth/v1/user`, {
      headers: { apikey: env.key, Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const user = (await res.json()) as { id?: unknown };
    return typeof user.id === 'string' ? user.id : null;
  } catch {
    return null;
  }
}

/** Writes the irreversible ban for the account that owns this session token. */
export async function banAccount(token: string, reason: string): Promise<boolean> {
  const env = backend();
  if (!token || !env) return false;
  try {
    const res = await fetch(`${env.url}/rest/v1/rpc/permanently_ban_account`, {
      method: 'POST',
      headers: {
        apikey: env.key,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ reason: reason.slice(0, 200) }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

const VERDICT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['violation', 'reason'],
  properties: {
    violation: { type: 'boolean' },
    reason: { type: 'string' },
  },
} as const;

/**
 * Decides whether a message must be blocked: the keyword pre-filter first, then
 * a short AI check so every language and Pulaar variant is covered.
 * Returns the reason of the violation, or null when the message is acceptable.
 */
export async function classifyTextViolation(text: string): Promise<string | null> {
  const quick = textViolationReason(text);
  if (quick) return quick;
  if (!text.trim()) return null;
  try {
    const stream = await streamResponse({
      model: 'openai/gpt-6-astra',
      instructions:
        "Tu es le modérateur de sécurité de Pulaagu. Tu reçois un message écrit dans n'importe quelle langue. " +
        'Réponds violation=true si le message contient : nudité ou parties intimes du corps, contenu sexuel ou sexuellement explicite, ' +
        'propos pervers ou pornographiques, insultes, propos racistes ou discriminatoires, menaces, harcèlement ou intention de nuire. ' +
        "Sinon violation=false. reason = trois mots maximum, en français, ou une chaîne vide. N'ajoute rien d'autre.",
      input: [{ role: 'user', content: text.slice(0, 4000) }],
      text: {
        format: { type: 'json_schema', name: 'safety_verdict', schema: VERDICT_SCHEMA, strict: true },
      },
    });
    let raw = '';
    for await (const ev of stream) {
      if (ev.type === 'response.output_text.delta') raw += ev.delta;
    }
    const verdict = JSON.parse(raw) as { violation?: unknown; reason?: unknown };
    if (verdict.violation === true) {
      const reason = typeof verdict.reason === 'string' && verdict.reason.trim()
        ? verdict.reason.trim()
        : 'contenu interdit';
      return reason.slice(0, 120);
    }
    return null;
  } catch {
    // The classifier being unreachable must not lock the whole app; the
    // keyword pre-filter above already caught the obvious violations.
    return null;
  }
}

/** Blocks the request and bans the account that sent it. */
export async function blockAndBan(
  request: Request,
  reason: string,
): Promise<Response> {
  const token = sessionTokenOf(request);
  await banAccount(token, reason);
  return Response.json(
    { error: BAN_LOCK_MESSAGE, banned: true, reason },
    { status: 403 },
  );
}
