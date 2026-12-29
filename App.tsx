import React, { useEffect, useState } from 'react';
import Landing from './components/Landing';
import Auth from './components/Auth';
import Navbar from './components/Navbar';
import Home from './components/Home';
import Services from './components/Services';
import CommunityTreasures from './components/CommunityTreasures';
import RequestForm from './components/RequestForm';
import type { User, ViewState, PickupRequest, LanguageCode } from './types';
import { dbService } from './services/dbService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => dbService.getCurrentUser());
  const [view, setView] = useState<ViewState>(() => dbService.getCurrentUser() ? 'home' : 'landing');
  const [lang, setLang] = useState<LanguageCode>(() => {
    try { const saved = localStorage.getItem('ecopulse_lang') as LanguageCode; return ['en','hi','ta','te','kn','mr','ml'].includes(saved) ? saved : 'en'; }
    catch { return 'en'; }
  });
  useEffect(() => { document.documentElement.lang = lang; try { localStorage.setItem('ecopulse_lang', lang); } catch { /* storage blocked */ } }, [lang]);

  const handleLogin = (nextUser: User) => { setUser(nextUser); setView('home'); };
  const handleLogout = async () => {
    try { await dbService.logout(); } finally { setUser(null); setView('landing'); }
  };
  const handleRequestSubmit = async (request: PickupRequest): Promise<boolean> => dbService.saveRequest(request);

  if (view === 'landing') return <Landing onGetStarted={() => setView('auth')} lang={lang} setLang={setLang} />;
  if (!user && view === 'auth') return <Auth onSuccess={handleLogin} lang={lang} />;
  if (!user) return <Landing onGetStarted={() => setView('auth')} lang={lang} setLang={setLang} />;

  return (
    <div className="min-h-screen bg-[#F8FAF9]">
      <Navbar currentView={view} onNavigate={setView} onLogout={handleLogout} userName={user.name} lang={lang} setLang={setLang} />
      <main className="ecopulse-dashboard-main max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {view === 'home' && <Home onStartRequest={() => setView('new-request')} lang={lang} onNavigate={setView} />}
        {view === 'new-request' && <RequestForm onSubmit={handleRequestSubmit} onCancel={() => setView('home')} lang={lang} />}
        {view === 'services' && <Services lang={lang} />}
        {view === 'community' && <CommunityTreasures lang={lang} currentUser={user} />}
        {view === 'profile' && <div className="max-w-xl mx-auto bg-white rounded-3xl border border-gray-100 p-10 text-center"><div className="w-20 h-20 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto"><i className="fas fa-user text-2xl" /></div><h2 className="mt-5 text-2xl font-black">{user.name}</h2><p className="mt-2 text-gray-500">{user.email}</p><p className="mt-4 text-xs text-gray-400">Authenticated account • {user.id.slice(0,8)}…</p></div>}
      </main>
      <footer className="mt-10 border-t border-gray-100 bg-white px-5 py-7 text-center">
        <p className="text-sm font-semibold text-gray-700">EcoPulse <span className="mx-2 text-emerald-500">•</span> Cleaner communities, brighter future</p>
        <p className="mt-2 text-xs text-gray-400">© {new Date().getFullYear()} EcoPulse. All rights reserved.</p>
        <p className="mt-3 text-xs text-gray-500">
          Built with <span className="text-rose-500" aria-label="love">♥</span> by <span className="font-semibold text-gray-700">Kamalesh N</span>
          <span className="mx-2 text-gray-300">·</span>
          <a href="https://github.com/kamalesh06-tech" target="_blank" rel="noopener noreferrer" className="font-semibold text-emerald-700 underline decoration-emerald-300 underline-offset-4 transition hover:text-emerald-900">GitHub</a>
        </p>
      </footer>
    </div>
  );
};
export default App;
