const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const store = {
  get user() { try { return JSON.parse(localStorage.getItem('mb_user')); } catch { return null; } },
  save(d) { localStorage.setItem('mb_access', d.accessToken); localStorage.setItem('mb_refresh', d.refreshToken); localStorage.setItem('mb_user', JSON.stringify(d.user)); },
  clear() { ['mb_access', 'mb_refresh', 'mb_user'].forEach(k => localStorage.removeItem(k)); },
};
const raw = (path, method, body, token) => fetch(BASE + path, {
  method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
  body: body ? JSON.stringify(body) : undefined,
});
export async function api(path, method = 'GET', body) {
  let res = await raw(path, method, body, localStorage.getItem('mb_access'));
  if (res.status === 401 && localStorage.getItem('mb_refresh') && !path.startsWith('/auth')) {
    const r = await raw('/auth/refresh', 'POST', { refreshToken: localStorage.getItem('mb_refresh') });
    if (r.ok) { store.save(await r.json()); res = await raw(path, method, body, localStorage.getItem('mb_access')); }
    else { store.clear(); window.location.href = '/login'; }
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}
