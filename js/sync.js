// Free cross-device sync using a private GitHub Gist (needs a token with "gist" scope).
const API = 'https://api.github.com';
export const FILE = 'taskflow-data.json';

async function gh(path, token, opts = {}) {
  const res = await fetch(API + path, {
    ...opts,
    cache: 'no-store',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: 'Bearer ' + token,
      ...(opts.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
  if (!res.ok) {
    let msg = '';
    try { msg = (await res.json()).message || ''; } catch {}
    const err = new Error(res.status === 401 ? 'Token không hợp lệ hoặc đã hết hạn' : `GitHub ${res.status} ${msg}`);
    err.status = res.status;
    throw err;
  }
  return res.status === 204 ? null : res.json();
}

export async function findOrCreateGist(token) {
  for (let page = 1; page <= 10; page++) {
    const list = await gh(`/gists?per_page=100&page=${page}`, token);
    const g = list.find(g => g.files && g.files[FILE]);
    if (g) return g.id;
    if (list.length < 100) break;
  }
  const g = await gh('/gists', token, {
    method: 'POST',
    body: JSON.stringify({
      description: 'TaskFlow sync data (tự động, không sửa tay)',
      public: false,
      files: { [FILE]: { content: '{}' } },
    }),
  });
  return g.id;
}

export async function pull(token, gistId) {
  const g = await gh(`/gists/${gistId}`, token);
  const f = g.files && g.files[FILE];
  if (!f) return null;
  let content = f.content;
  if (f.truncated && f.raw_url) content = await (await fetch(f.raw_url, { cache: 'no-store' })).text();
  try { return JSON.parse(content || '{}'); } catch { return null; }
}

export async function push(token, gistId, data) {
  await gh(`/gists/${gistId}`, token, {
    method: 'PATCH',
    body: JSON.stringify({ files: { [FILE]: { content: JSON.stringify(data) } } }),
  });
}
