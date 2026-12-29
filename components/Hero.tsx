import { tr } from '../i18n';
import React, { useState, useEffect } from 'react';
import { PickupRequest, LanguageCode } from '../types';
import { translations } from '../translations';

interface HeroProps {
  latestRequest: PickupRequest | null;
  onStartRequest: () => void;
  lang: LanguageCode;
}

const Hero: React.FC<HeroProps> = ({ latestRequest, onStartRequest, lang }) => {
  const t = translations[lang] || translations.en;
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="ecopulse-dashboard-hero grid items-stretch gap-5 lg:grid-cols-[1.55fr_0.85fr]">
      <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#073f31] via-[#087653] to-[#169765] px-7 py-9 text-white shadow-xl shadow-emerald-950/10 sm:px-10 sm:py-11">
        <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border-[45px] border-white/[0.06]" />
        <div className="pointer-events-none absolute -bottom-28 right-20 h-72 w-72 rounded-full bg-lime-300/10 blur-3xl" />
        <div className="relative z-10 flex h-full flex-col items-start">
          <div className="mb-7 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.17em] text-emerald-50 backdrop-blur">
              <i className="fas fa-sparkles mr-2 text-lime-300" /> Resident dashboard
            </span>
            <span className="rounded-full bg-black/10 px-3 py-1.5 text-[10px] font-bold text-white/75">
              {new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })} · {currentTime}
            </span>
          </div>

          <h1 className="max-w-2xl text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl">
            {t.welcome}
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-7 text-emerald-50/90 sm:text-base">
            {tr(lang, "Request a municipal pickup for bulky items, e-waste or household trash in seconds.")}
          </p>

          <div className="mt-8 flex w-full flex-col gap-4 sm:w-auto sm:flex-row sm:items-center">
            <button
              onClick={onStartRequest}
              className="inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-white px-6 py-3.5 text-sm font-extrabold text-emerald-800 shadow-lg transition duration-200 hover:-translate-y-0.5 hover:bg-lime-50 focus:outline-none focus:ring-4 focus:ring-white/30"
            >
              <i className="fas fa-plus" />
              {t.newRequest}
              <i className="fas fa-arrow-right text-xs" />
            </button>
            <span className="text-xs font-semibold text-emerald-100/75"><i className="fas fa-shield-heart mr-2" /> Cleaner streets start here</span>
          </div>

          <div className="mt-auto hidden pt-10 sm:flex items-center gap-5 text-xs font-semibold text-white/70">
            <span><i className="fas fa-camera mr-2 text-lime-300" /> Identify</span>
            <span className="h-1 w-1 rounded-full bg-white/40" />
            <span><i className="fas fa-truck mr-2 text-lime-300" /> Collect</span>
            <span className="h-1 w-1 rounded-full bg-white/40" />
            <span><i className="fas fa-recycle mr-2 text-lime-300" /> Reuse</span>
          </div>
        </div>
        <div className="pointer-events-none absolute bottom-5 right-8 hidden text-[8rem] text-white/[0.07] lg:block"><i className="fas fa-leaf" /></div>
      </div>

      <aside className="flex flex-col rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-400">{t.latestStatus}</p>
            <p className="mt-1 text-sm font-bold text-slate-800">Your latest activity</p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700"><i className="fas fa-clipboard-check" /></span>
        </div>

        {latestRequest ? (
          <div className="mt-7 flex flex-1 flex-col">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 overflow-hidden rounded-xl bg-emerald-50 text-emerald-700">
                {latestRequest.imageUrl ? <img src={latestRequest.imageUrl} alt="Latest waste request" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center"><i className="fas fa-receipt text-lg" /></span>}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold text-slate-900">{latestRequest.objectName || latestRequest.category}</p>
                <p className="mt-1 truncate text-[10px] font-bold uppercase tracking-wider text-slate-400">Request ID: {latestRequest.id}</p>
              </div>
            </div>
            <div className="mt-6 rounded-2xl bg-slate-50 p-4">
              <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">{tr(lang, "Current Window")}</p>
              <p className="mt-2 text-lg font-black text-slate-900">{latestRequest.estimatedTime}</p>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-200"><div className="h-full w-2/3 rounded-full bg-gradient-to-r from-emerald-600 to-lime-500" /></div>
              <p className="mt-3 flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700"><i className="fas fa-circle-check" /> {tr(lang, "Accepted (demo)")}</p>
            </div>
            {latestRequest.address && <p className="mt-5 flex items-center gap-2 truncate text-xs font-medium text-slate-500"><i className="fas fa-location-dot text-emerald-600" /> {latestRequest.address}</p>}
          </div>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-50 text-slate-300"><i className="fas fa-calendar-check text-xl" /></span>
            <p className="mt-4 text-sm font-bold text-slate-700">{tr(lang, "No active tickets found.")}</p>
            <p className="mt-1 text-xs text-slate-400">Your requests will appear here.</p>
          </div>
        )}
      </aside>
    </section>
  );
};

export default Hero;