export function ageAt(birthDate: string, now = new Date()): number {
  const birth = new Date(`${birthDate}T00:00:00Z`);
  if (!Number.isFinite(birth.getTime()) || birth > now) return -1;
  return now.getUTCFullYear() - birth.getUTCFullYear() - (now.getUTCMonth() < birth.getUTCMonth() || (now.getUTCMonth() === birth.getUTCMonth() && now.getUTCDate() < birth.getUTCDate()) ? 1 : 0);
}
export function validParentalPin(pin: string) { return /^\d{4}$/.test(pin); }
export function remainingAccountTrial(end: string, now = Date.now()) { return Math.max(0, Math.floor((Date.parse(end) - now) / 1000)); }
export function paidAccessActive(status: string, end: string | null, now = Date.now()) { return status === 'active' && end !== null && Date.parse(end) > now; }
