import React from 'react';
import { ViewState, LanguageCode } from '../types';
import { translations } from '../translations';

interface NavbarProps {
  currentView: ViewState;
  onNavigate: (view: ViewState) => void;
  onLogout: () => void;
  userName: string;
  lang: LanguageCode;
  setLang: (l: LanguageCode) => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate, onLogout, userName, lang, setLang }) => {
  const t = translations[lang] || translations.en;
  const navItems = [
    { view: 'home' as ViewState, label: t.home, icon: 'fa-house' },
    { view: 'community' as ViewState, label: t.community, icon: 'fa-gift' },
    { view: 'services' as ViewState, label: t.services, icon: 'fa-truck' },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 shadow-[0_4px_24px_rgba(15,23,42,0.035)] backdrop-blur-xl">
      <nav className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <button onClick={() => onNavigate('home')} className="group flex shrink-0 items-center gap-3 rounded-xl text-left focus:outline-none focus:ring-4 focus:ring-emerald-100">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-800 text-white shadow-lg shadow-emerald-900/15 transition-transform group-hover:-rotate-6"><i className="fas fa-leaf" /></span>
          <span><span className="block text-lg font-black tracking-tight text-slate-900">EcoPulse</span><span className="hidden text-[9px] font-extrabold uppercase tracking-[0.18em] text-emerald-700 sm:block">Cleaner communities</span></span>
        </button>

        <div className="hidden items-center gap-1 rounded-2xl bg-slate-50 p-1 md:flex">
          {navItems.map((item) => (
            <button key={item.view} onClick={() => onNavigate(item.view)} aria-current={currentView === item.view ? 'page' : undefined} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all ${currentView === item.view ? 'bg-white text-emerald-800 shadow-sm ring-1 ring-slate-200/70' : 'text-slate-500 hover:bg-white/70 hover:text-slate-900'}`}>
              <i className={`fas ${item.icon}`} />{item.label}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-2">
            <i className="fas fa-globe text-xs text-emerald-700" aria-hidden="true" />
            <span className="sr-only">Choose language</span>
            <select aria-label="Choose language" value={lang} onChange={(e) => setLang(e.target.value as LanguageCode)} className="max-w-[70px] cursor-pointer bg-transparent text-[10px] font-extrabold uppercase tracking-wider text-slate-700 outline-none sm:max-w-[88px]">
              <option value="en">EN</option><option value="ta">TA</option><option value="hi">HI</option><option value="te">TE</option><option value="kn">KN</option><option value="ml">ML</option><option value="mr">MR</option>
            </select>
          </label>

          <button onClick={() => onNavigate('profile')} title={userName} aria-label="Open profile" className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-emerald-800 transition hover:border-emerald-200 hover:bg-emerald-50 focus:outline-none focus:ring-4 focus:ring-emerald-100">
            <i className="fas fa-user" />
          </button>
          <button onClick={onLogout} title={t.logout} aria-label={t.logout} className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-100 bg-rose-50 text-rose-600 transition hover:bg-rose-100 focus:outline-none focus:ring-4 focus:ring-rose-100">
            <i className="fas fa-right-from-bracket" />
          </button>
        </div>
      </nav>

      <div className="grid grid-cols-3 gap-2 px-4 pb-3 md:hidden">
        {navItems.map((item) => (
          <button key={item.view} onClick={() => onNavigate(item.view)} aria-current={currentView === item.view ? 'page' : undefined} className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-2 text-[11px] font-extrabold transition-colors ${currentView === item.view ? 'bg-emerald-50 text-emerald-800' : 'text-slate-500 hover:bg-slate-50'}`}>
            <i className={`fas ${item.icon}`} />{item.label}
          </button>
        ))}
      </div>
    </header>
  );
};

export default Navbar;
