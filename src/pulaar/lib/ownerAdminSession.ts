/**
 * Strictly in-memory Owner/Administrator session token holder.
 * NEVER persisted to localStorage, sessionStorage, or cookies.
 */
let activeOwnerAdminToken: string | null = null;

export function setOwnerAdminTokenMemory(token: string | null): void {
  activeOwnerAdminToken = token && token.trim() ? token.trim() : null;
}

export function getOwnerAdminTokenMemory(): string | null {
  return activeOwnerAdminToken;
}

export function getOwnerAdminHeaders(
  explicitToken?: string | null
): Record<string, string> {
  const token = explicitToken ?? activeOwnerAdminToken;
  return token ? { 'X-Pulaar-Admin': token } : {};
}
