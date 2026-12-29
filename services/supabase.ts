const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const SESSION_KEY = 'ecopulse_supabase_session';

export interface SupabaseUser { id: string; email: string; user_metadata?: { full_name?: string }; }
export interface SupabaseSession { access_token: string; refresh_token: string; expires_at?: number; user: SupabaseUser; }

function config() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('EcoPulse backend is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to Netlify environment variables, then redeploy.');
  }
  return { url: SUPABASE_URL, key: SUPABASE_ANON_KEY };
}
function readSession(): SupabaseSession | null {
  try {
    const value = localStorage.getItem(SESSION_KEY);
    return value ? JSON.parse(value) as SupabaseSession : null;
  } catch { return null; }
}
function writeSession(value: SupabaseSession | null) {
  try { if (value) localStorage.setItem(SESSION_KEY, JSON.stringify(value)); else localStorage.removeItem(SESSION_KEY); }
  catch { throw new Error('Browser storage is unavailable. Enable site storage to keep your sign-in active.'); }
}
async function request(path: string, options: RequestInit = {}, authenticated = true): Promise<any> {
  const { url, key } = config();
  let session = readSession();
  const headers = new Headers(options.headers || {});
  headers.set('apikey', key);
  headers.set('Content-Type', 'application/json');
  if (authenticated && session?.access_token) headers.set('Authorization', 'Bearer ' + session.access_token);
  else headers.set('Authorization', 'Bearer ' + key);
  let response = await fetch(url + path, { ...options, headers });
  if (response.status === 401 && authenticated && session?.refresh_token) {
    const refreshed = await fetch(url + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: session.refresh_token })
    });
    if (refreshed.ok) {
      const next = await refreshed.json();
      const refreshedSession: SupabaseSession = { ...next, expires_at: Math.floor(Date.now()/1000) + (next.expires_in || 3600) };
      session = refreshedSession;
      writeSession(refreshedSession);
      headers.set('Authorization', 'Bearer ' + refreshedSession.access_token);
      response = await fetch(url + path, { ...options, headers });
    } else { writeSession(null); }
  }
  const raw = await response.text();
  let data: any = null;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
  if (!response.ok) throw new Error(data?.msg || data?.message || data?.error_description || data?.hint || data?.details || 'Supabase request failed (' + response.status + ')');
  return data;
}

export const supabase = {
  configured: () => Boolean(SUPABASE_URL && SUPABASE_ANON_KEY),
  session: readSession,
  currentUser: () => readSession()?.user || null,
  signUp: async (email: string, password: string, fullName: string) => {
    const data = await request('/auth/v1/signup', { method: 'POST', body: JSON.stringify({ email, password, data: { full_name: fullName } }) }, false);
    if (data?.access_token && data?.refresh_token && data?.user) writeSession({ ...data, expires_at: Math.floor(Date.now()/1000) + (data.expires_in || 3600) });
    return data;
  },
  signIn: async (email: string, password: string) => {
    const data = await request('/auth/v1/token?grant_type=password', { method: 'POST', body: JSON.stringify({ email, password }) }, false);
    writeSession({ ...data, expires_at: Math.floor(Date.now()/1000) + (data.expires_in || 3600) });
    return data;
  },
  signOut: async () => {
    try { if (readSession()?.access_token) await request('/auth/v1/logout', { method: 'POST' }); }
    finally { writeSession(null); }
  },
  get: (table: string, query: string) => request('/rest/v1/' + table + '?' + query),
  insert: (table: string, body: unknown, returning = 'representation') =>
    request('/rest/v1/' + table, { method: 'POST', headers: { Prefer: 'return=' + returning }, body: JSON.stringify(body) }),
  patch: (table: string, query: string, body: unknown) =>
    request('/rest/v1/' + table + '?' + query, { method: 'PATCH', headers: { Prefer: 'return=representation' }, body: JSON.stringify(body) }),
  remove: (table: string, query: string) => request('/rest/v1/' + table + '?' + query, { method: 'DELETE' }),
  rpc: (name: string, body: unknown) => request('/rest/v1/rpc/' + name, { method: 'POST', body: JSON.stringify(body) }),
  uploadTo: async (bucket: string, path: string, file: File) => {
    const { url, key } = config();
    const session = readSession();
    if (!session?.access_token) throw new Error('Please sign in again before uploading.');
    const response = await fetch(url + '/storage/v1/object/' + bucket + '/' + path, {
      method: 'POST',
      headers: { apikey: key, Authorization: 'Bearer ' + session.access_token, 'Content-Type': file.type, 'x-upsert': 'false' },
      body: file
    });
    if (!response.ok) { const message = await response.text(); throw new Error(message || 'Image upload failed'); }
    return url + '/storage/v1/object/public/' + bucket + '/' + path;
  },
  upload: (path: string, file: File) => supabase.uploadTo('treasure-images', path, file),
  imageUrl: (path: string) => SUPABASE_URL + '/storage/v1/object/public/treasure-images/' + path
};
