import { tr } from '../i18n';
import React from 'react';
import { LanguageCode } from '../types';
import { translations } from '../translations';

interface LandingProps {
  onGetStarted: () => void;
  lang: LanguageCode;
  setLang: (l: LanguageCode) => void;
}

const Landing: React.FC<LandingProps> = ({ onGetStarted, lang, setLang }) => {
  const t = translations[lang] || translations.en;

  return (
    <main className="ecopulse-landing min-h-screen overflow-hidden bg-[#f7faf7] text-slate-900">
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="landing-orb landing-orb-one" />
        <div className="landing-orb landing-orb-two" />
        <div className="absolute inset-0 opacity-[0.035] landing-grid" />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-6 sm:px-8 lg:px-10">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-900/15">
            <i className="fas fa-leaf text-lg" />
          </div>
          <div>
            <p className="text-xl font-extrabold tracking-tight text-slate-900">EcoPulse</p>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-700">Cleaner communities</p>
          </div>
        </div>

        <label className="flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/80 px-3 py-2 shadow-sm backdrop-blur">
          <i className="fas fa-globe text-emerald-700" aria-hidden="true" />
          <span className="sr-only">Choose language</span>
          <select
            aria-label="Choose language"
            value={lang}
            onChange={(e) => setLang(e.target.value as LanguageCode)}
            className="max-w-[118px] cursor-pointer bg-transparent text-xs font-bold text-slate-700 outline-none"
          >
            <option value="en">English</option>
            <option value="ta">தமிழ்</option>
            <option value="hi">हिन्दी</option>
            <option value="te">తెలుగు</option>
            <option value="kn">ಕನ್ನಡ</option>
            <option value="ml">മലയാളം</option>
            <option value="mr">मराठी</option>
          </select>
        </label>
      </header>

      <section className="relative z-10 mx-auto grid min-h-[calc(100vh-104px)] w-full max-w-7xl items-center gap-12 px-5 pb-16 pt-8 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16 lg:px-10 lg:pb-24">
        <div className="max-w-2xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-4 py-2 text-xs font-bold text-emerald-800 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,0.12)]" />
            A smarter way to manage waste
          </div>

          <h1 className="max-w-2xl text-5xl font-black leading-[1.04] tracking-[-0.055em] text-slate-950 sm:text-6xl lg:text-[4.5rem]">
            {t.welcome}
            <span className="mt-2 block bg-gradient-to-r from-emerald-700 via-emerald-500 to-lime-500 bg-clip-text text-transparent">
              A cleaner tomorrow starts here.
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
            {tr(lang, "The all-in-one portal for AI-powered waste identification and pickup requests.")}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              onClick={onGetStarted}
              className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-2xl bg-emerald-700 px-7 py-4 text-base font-extrabold text-white shadow-xl shadow-emerald-900/20 transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-2xl focus:outline-none focus:ring-4 focus:ring-emerald-300"
            >
              {t.getStarted}
              <i className="fas fa-arrow-right transition-transform group-hover:translate-x-1" />
            </button>
            <span className="inline-flex items-center justify-center gap-2 px-3 py-3 text-sm font-semibold text-slate-500">
              <i className="fas fa-leaf text-emerald-600" />
              Small actions. Lasting impact.
            </span>
          </div>

          <div className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-emerald-900/10 pt-7">
            <div><p className="text-2xl font-black text-slate-900">01</p><p className="mt-1 text-xs font-semibold text-slate-500">Identify waste</p></div>
            <div><p className="text-2xl font-black text-slate-900">02</p><p className="mt-1 text-xs font-semibold text-slate-500">Request pickup</p></div>
            <div><p className="text-2xl font-black text-slate-900">03</p><p className="mt-1 text-xs font-semibold text-slate-500">Reuse more</p></div>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <div className="absolute -inset-5 rounded-[3rem] bg-gradient-to-br from-emerald-200/60 via-lime-100/40 to-transparent blur-2xl" />
          <div className="relative rounded-[2.25rem] border border-white/80 bg-white/85 p-4 shadow-[0_30px_90px_rgba(15,70,45,0.14)] backdrop-blur-xl sm:p-6">
            <div className="flex items-center justify-between px-2 pb-5">
              <div><p className="text-sm font-extrabold text-slate-900">Your community, greener</p><p className="mt-1 text-xs text-slate-500">A simple circular journey</p></div>
              <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700"><i className="fas fa-circle-check mr-1" /> Eco living</span>
            </div>

            <div className="relative overflow-hidden rounded-[1.7rem] bg-gradient-to-br from-[#0b4937] via-[#087653] to-[#8dbd43] p-7 text-white sm:p-9">
              <div className="absolute -right-12 -top-12 h-52 w-52 rounded-full border-[28px] border-white/10" />
              <div className="absolute -bottom-20 right-16 h-56 w-56 rounded-full bg-lime-300/15 blur-2xl" />
              <div className="relative z-10">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-2xl backdrop-blur"><i className="fas fa-recycle" /></div>
                <p className="mt-9 text-xs font-bold uppercase tracking-[0.22em] text-emerald-100">Waste less. Live more.</p>
                <p className="mt-2 max-w-xs text-3xl font-black leading-tight tracking-tight sm:text-4xl">Give every item a better next step.</p>
                <div className="mt-8 flex items-center gap-2 text-sm font-bold text-white/90"><span className="h-px w-8 bg-lime-300" /> Smart waste solutions</div>
              </div>
              <div className="absolute bottom-5 right-6 text-[7rem] text-white/10"><i className="fas fa-seedling" /></div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4">
              <div className="rounded-2xl border border-emerald-900/5 bg-[#f5faf6] p-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700"><i className="fas fa-camera" /></div>
                <p className="mt-3 text-sm font-extrabold text-slate-800">AI waste scan</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">Identify items and find the right disposal path.</p>
              </div>
              <div className="rounded-2xl border border-lime-900/5 bg-[#fafbf2] p-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-100 text-lime-800"><i className="fas fa-truck-fast" /></div>
                <p className="mt-3 text-sm font-extrabold text-slate-800">Easy pickup</p>
                <p className="mt-1 text-xs leading-5 text-slate-500">Send a collection request in a few steps.</p>
              </div>
            </div>
          </div>
          <div className="absolute -left-5 top-1/3 hidden items-center gap-3 rounded-2xl border border-white bg-white px-4 py-3 shadow-xl sm:flex">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-100 text-lime-700"><i className="fas fa-recycle" /></span>
            <span><strong className="block text-xs text-slate-800">Reuse first</strong><small className="text-[10px] text-slate-500">Keep useful things in use</small></span>
          </div>
        </div>
      </section>

      <footer className="relative z-10 border-t border-emerald-900/10 px-5 py-7 text-center text-xs font-medium text-slate-500">
        <p>EcoPulse <span className="mx-2 text-emerald-500">•</span> A cleaner community begins with you</p>
        <p className="mt-2 text-slate-400">© {new Date().getFullYear()} EcoPulse. All rights reserved.</p>
        <p className="mt-3 text-slate-500">
          Built with <span className="text-rose-500" aria-label="love">♥</span> by <span className="font-semibold text-slate-700">Kamalesh N</span>
          <span className="mx-2 text-slate-300">·</span>
          <a href="https://github.com/kamalesh06-tech" target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-700 underline decoration-emerald-300 underline-offset-4 transition hover:text-emerald-900">GitHub</a>
        </p>
      </footer>
    </main>
  );
};

export default Landing;
