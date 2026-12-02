import { createFileRoute, Link } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { listAdminAccounts, grantAccessDays, banAccount } from '@/lib/admin.functions';

export const Route = createFileRoute('/admin')({
  head: () => ({ meta: [{ title: 'Administration — Pulaagu' }, { name: 'robots', content: 'noindex' }] }),
  component: AdminPage,
});

type Account = { user_id: string; email: string | null; first_name: string | null; last_name: string | null; created_at: string; trial_ends_at: string | null; paid_until: string | null; subscription_status: string | null; banned_at: string | null; ban_reason: string | null };
const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');

function status(a: Account) {
  if (a.banned_at) return 'Banni';
  if (a.paid_until && new Date(a.paid_until) > new Date()) return 'Abonné';
  if (a.trial_ends_at && new Date(a.trial_ends_at) > new Date()) return 'Essai';
  return 'Inactif';
}

function AdminPage() {
  const list = useServerFn(listAdminAccounts);
  const grant = useServerFn(grantAccessDays);
  const ban = useServerFn(banAccount);
  const [state, setState] = useState<'loading' | 'denied' | 'ready'>('loading');
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [filter, setFilter] = useState<'Tous' | 'Abonné' | 'Essai' | 'Banni' | 'Inactif'>('Tous');
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    try { const r = await list(); if (!r.isAdmin) return setState('denied'); setAccounts(r.accounts as Account[]); setState('ready'); }
    catch { setState('denied'); }
  };
  useEffect(() => { void load(); }, []);

  const shown = useMemo(() => accounts.filter(a => (filter === 'Tous' || status(a) === filter) && `${a.email} ${a.first_name} ${a.last_name}`.toLowerCase().includes(query.toLowerCase())), [accounts, filter, query]);
  const counts = useMemo(() => ({ Abonné: accounts.filter(a => status(a) === 'Abonné').length, Essai: accounts.filter(a => status(a) === 'Essai').length, Banni: accounts.filter(a => status(a) === 'Banni').length }), [accounts]);

  if (state === 'loading') return <main className="account-entry min-h-dvh p-6"><p>Chargement…</p></main>;
  if (state === 'denied') return <main className="account-entry min-h-dvh p-6 space-y-4"><Link to="/">← Pulaagu</Link><h1 className="font-display founder-gold text-3xl">Accès réservé</h1><p>Cette page est réservée à l’administration de Pulaagu. Connectez-vous avec le compte administrateur.</p><Button asChild className="sadel-action"><Link to="/auth">Se connecter</Link></Button></main>;

  return (
    <main className="account-entry min-h-dvh p-4 sm:p-6">
      <section className="max-w-4xl mx-auto space-y-6">
        <Link to="/">← Pulaagu</Link>
        <h1 className="font-display founder-gold text-3xl">Administration</h1>
        <div className="grid grid-cols-3 gap-3">
          {(['Abonné', 'Essai', 'Banni'] as const).map(k => <button key={k} onClick={() => setFilter(filter === k ? 'Tous' : k)} className={`rounded-xl border border-[#D4AF37]/50 p-3 text-left ${filter === k ? 'bg-[#D4AF37]/20' : ''}`}><span className="block text-2xl font-bold">{counts[k]}</span><span className="text-sm">{k === 'Abonné' ? 'Abonnés' : k === 'Essai' ? 'En essai' : 'Bannis'}</span></button>)}
        </div>
        <Input placeholder="Rechercher un nom ou un e-mail" value={query} onChange={e => setQuery(e.target.value)} />
        <p role="status">{message}</p>
        <ul className="space-y-3">
          {shown.map(a => <AccountRow key={a.user_id} a={a} onGrant={async days => { try { await grant({ data: { userId: a.user_id, days } }); setMessage(`${days} jours offerts à ${a.email}.`); await load(); } catch { setMessage('Action refusée.'); } }} onBan={async reason => { try { await ban({ data: { userId: a.user_id, reason } }); setMessage(`${a.email} est banni définitivement.`); await load(); } catch { setMessage('Action refusée.'); } }} />)}
          {shown.length === 0 && <li>Aucun compte.</li>}
        </ul>
      </section>
    </main>
  );
}

function AccountRow({ a, onGrant, onBan }: { a: Account; onGrant: (d: number) => Promise<void>; onBan: (r: string) => Promise<void> }) {
  const [days, setDays] = useState(30);
  const s = status(a);
  return (
    <li className="rounded-xl border border-[#D4AF37]/40 p-4 space-y-3">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <div className="min-w-0"><p className="font-semibold break-words">{[a.first_name, a.last_name].filter(Boolean).join(' ') || 'Sans profil'}</p><p className="text-sm break-all opacity-80">{a.email}</p></div>
        <span className="shrink-0 rounded-full border border-[#D4AF37] px-3 py-1 text-sm">{s}</span>
      </div>
      <p className="text-sm opacity-80">Inscrit le {fmt(a.created_at)} · Fin d’essai {fmt(a.trial_ends_at)} · Accès payé jusqu’au {fmt(a.paid_until)}</p>
      {a.banned_at ? <p className="text-sm">Banni le {fmt(a.banned_at)} — {a.ban_reason}</p> : (
        <div className="flex flex-wrap items-center gap-2">
          <Input type="number" min={1} max={366} value={days} onChange={e => setDays(Number(e.target.value))} className="w-24" aria-label="Nombre de jours" />
          <Button className="sadel-action" onClick={() => void onGrant(days)}>Offrir {days} jours</Button>
          <Button variant="destructive" onClick={() => { const r = window.prompt('Motif du bannissement définitif (irréversible) :'); if (r && r.trim().length >= 3) void onBan(r.trim()); }}>Bannir</Button>
        </div>
      )}
    </li>
  );
}
