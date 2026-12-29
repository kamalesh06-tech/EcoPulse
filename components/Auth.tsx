import { tr } from '../i18n';
import React, { useState } from 'react';
import { dbService } from '../services/dbService';
import { LanguageCode } from '../types';
import { translations } from '../translations';

interface AuthProps { onSuccess: (user: { id: string; email: string; name: string }) => void; lang: LanguageCode; }
const Auth: React.FC<AuthProps> = ({ onSuccess, lang }) => {
  const t = translations[lang] || translations.en;
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(null); setNotice(null);
    if (!dbService.isConfigured()) { setError('Supabase is not configured. Add the required Netlify environment variables and redeploy.'); return; }
    if (!isLogin && password !== confirmPassword) { setError('Passwords do not match.'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    setBusy(true);
    try {
      if (isLogin) {
        const user = await dbService.login(email, password);
        onSuccess(user);
      } else {
        const result = await dbService.register(email, password, name || email.split('@')[0]);
        if (result.needsEmailConfirmation) setNotice('Account created. Check your email to confirm your address, then return here to sign in.');
        else if (result.user) onSuccess(result.user);
        else setNotice('Account created. Please sign in.');
      }
    } catch (err) { setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FDFDFD] p-4 font-['Inter']">
      <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-xl p-6 sm:p-10 border border-gray-100">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center text-white text-2xl mx-auto mb-4"><i className="fas fa-leaf" /></div>
          <h2 className="text-3xl font-black text-gray-900">EcoPulse</h2>
          <p className="text-gray-500 mt-2">{tr(lang, 'Secure community waste management')}</p>
        </div>
        {!dbService.isConfigured() && <p className="mb-5 p-3 rounded-xl bg-amber-50 text-amber-800 text-sm">Backend setup required: configure Supabase URL and publishable/anon key in Netlify before using accounts.</p>}
        {error && <p role="alert" className="mb-4 p-3 rounded-xl bg-red-50 text-red-700 text-sm">{tr(lang,error)}</p>}
        {notice && <p role="status" className="mb-4 p-3 rounded-xl bg-emerald-50 text-emerald-800 text-sm">{notice}</p>}
        <div className="flex bg-gray-50 p-1 rounded-xl mb-7">
          <button type="button" onClick={() => {setIsLogin(true);setError(null);setNotice(null);}} className={`flex-1 py-3 rounded-lg text-sm font-bold ${isLogin?'bg-white text-emerald-700 shadow':'text-gray-500'}`}>{t.login}</button>
          <button type="button" onClick={() => {setIsLogin(false);setError(null);setNotice(null);}} className={`flex-1 py-3 rounded-lg text-sm font-bold ${!isLogin?'bg-white text-emerald-700 shadow':'text-gray-500'}`}>{t.signUp}</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && <div><label className="block text-xs font-bold text-gray-500 mb-2">{t.fullName}</label><input required minLength={2} maxLength={80} value={name} onChange={e=>setName(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 outline-none" placeholder="Your name" /></div>}
          <div><label className="block text-xs font-bold text-gray-500 mb-2">{t.emailAddress}</label><input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 outline-none" placeholder="name@example.com" /></div>
          <div><label className="block text-xs font-bold text-gray-500 mb-2">{t.password}</label><input type="password" required minLength={8} autoComplete={isLogin?'current-password':'new-password'} value={password} onChange={e=>setPassword(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 outline-none" placeholder="At least 8 characters" /></div>
          {!isLogin && <div><label className="block text-xs font-bold text-gray-500 mb-2">{t.confirmPass}</label><input type="password" required minLength={8} autoComplete="new-password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-emerald-500 outline-none" placeholder="Repeat password" /></div>}
          <button disabled={busy || !dbService.isConfigured()} type="submit" className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-extrabold py-4 rounded-xl transition">{busy?'Please wait…':isLogin?t.signIn:t.createAccount}</button>
        </form>
      </div>
    </div>
  );
};
export default Auth;
