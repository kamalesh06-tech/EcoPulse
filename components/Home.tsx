import { tr } from '../i18n';
import React, { useEffect, useState } from 'react';
import { LanguageCode, ViewState, PickupRequest } from '../types';
import Hero from './Hero';
import { dbService } from '../services/dbService';
import { translations } from '../translations';

interface HomeProps { onStartRequest: () => void; lang: LanguageCode; onNavigate: (view: ViewState) => void; }
const Home: React.FC<HomeProps> = ({ onStartRequest, lang, onNavigate }) => {
  const [requests, setRequests] = useState<PickupRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const t = translations[lang] || translations.en;
  useEffect(() => {
    let active = true;
    dbService.getRequests().then(rows => { if(active) setRequests(rows); })
      .catch(err => { if(active) setError(err instanceof Error ? err.message : 'Could not load your requests.'); })
      .finally(() => { if(active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const latestRequest = requests[0] || null;
  return (
    <div className="ecopulse-dashboard space-y-8 pb-8">
      <Hero latestRequest={latestRequest} onStartRequest={onStartRequest} lang={lang} />
      <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5"><div><p className="text-xs font-extrabold uppercase tracking-widest text-slate-400">Your private activity</p><h2 className="mt-1 text-xl font-black">{t.recentPickups}</h2></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800">{requests.length} {t.total}</span></div>
          {error && <p role="alert" className="p-4 text-sm text-red-700 bg-red-50">{error}</p>}
          {loading ? <div className="p-12 text-center text-sm text-slate-500"><i className="fas fa-spinner animate-spin mr-2" />Loading your requests…</div> :
            requests.length ? <div className="divide-y divide-slate-100">{requests.slice(0,6).map(req => <article key={req.id} className="flex items-center justify-between gap-4 px-6 py-5 hover:bg-emerald-50/30"><div className="min-w-0"><h3 className="truncate text-sm font-extrabold text-slate-900">{req.objectName || req.category}</h3><p className="mt-1 text-xs text-slate-500">{req.id} · {new Date(req.submittedAt).toLocaleDateString()}</p></div><span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">{req.status}</span></article>)}</div> :
            <div className="px-6 py-14 text-center"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"><i className="fas fa-inbox text-xl" /></span><p className="mt-4 text-sm font-bold text-slate-700">{tr(lang,'No active requests found.')}</p><button onClick={onStartRequest} className="mt-4 rounded-xl bg-emerald-700 px-5 py-3 text-xs font-extrabold text-white">{t.newRequest}</button></div>}
        </section>
        <section className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-[#f0f7ec] p-7"><div><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-emerald-700"><i className="fas fa-hands-helping text-xl" /></span><p className="mt-6 text-xs font-extrabold uppercase tracking-widest text-emerald-800">Give items a second life</p><h2 className="mt-2 text-2xl font-black">{t.community}</h2><p className="mt-3 text-sm leading-6 text-slate-600">Discover reusable goods shared by community members, or list something you no longer need.</p></div><button onClick={() => onNavigate('community')} className="mt-8 min-h-12 w-full rounded-xl bg-emerald-800 px-5 py-3 text-sm font-extrabold text-white hover:bg-emerald-900">{t.exploreTreasures}<i className="fas fa-arrow-right ml-2 text-xs" /></button></section>
      </div>
    </div>
  );
};
export default Home;