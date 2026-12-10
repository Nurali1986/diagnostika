async function req(method, url, body, opts = {}) {
  const res = await fetch('/api' + url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    keepalive: opts.keepalive,
    credentials: 'same-origin',
  });
  if (res.status === 204) return null;
  let data = null;
  try { data = await res.json(); } catch { /* bo'sh javob */ }
  if (!res.ok) {
    // Sessiya tugagan — login sahifasiga qaytaramiz
    if (res.status === 401 && !opts.quiet) window.dispatchEvent(new Event('auth-lost'));
    const err = new Error(data?.error || `Server xatosi (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  // Kirish
  me: () => req('GET', '/auth/me', null, { quiet: true }),
  register: b => req('POST', '/auth/register', b, { quiet: true }),
  setTier: (id, tier) => req('PUT', `/diagnostics/${id}/tier`, { tier }),
  tierRequest: (id, tier) => req('POST', `/diagnostics/${id}/tier-request`, { tier }),
  sendRequest: (id, body) => req('POST', `/diagnostics/${id}/requests`, body),
  requests: () => req('GET', '/requests'),
  publicConsult: body => req('POST', '/public/consult', body),
  publicOverrides: () => req('GET', '/public/overrides', undefined, { quiet: true }),
  setRequestStatus: (rid, status) => req('PATCH', `/requests/${rid}`, { status }),
  setup: b => req('POST', '/auth/setup', b, { quiet: true }),
  login: b => req('POST', '/auth/login', b, { quiet: true }),
  logout: () => req('POST', '/auth/logout'),
  password: b => req('POST', '/auth/password', b, { quiet: true }),
  // Foydalanuvchilar
  users: () => req('GET', '/users'),
  usersBrief: () => req('GET', '/users/brief'),
  createUser: b => req('POST', '/users', b),
  patchUser: (id, b) => req('PATCH', `/users/${id}`, b),
  directions: () => req('GET', '/directions'),
  addDirection: name => req('POST', '/directions', { name }),
  // Bizneslar
  list: () => req('GET', '/diagnostics'),
  create: name => req('POST', '/diagnostics', { name }),
  get: id => req('GET', `/diagnostics/${id}`),
  patch: (id, patch, opts) => req('PATCH', `/diagnostics/${id}`, patch, opts),
  remove: id => req('DELETE', `/diagnostics/${id}`),
  // Jamoa
  team: id => req('GET', `/diagnostics/${id}/team`),
  setMember: (id, uid, b) => req('PUT', `/diagnostics/${id}/members/${uid}`, b),
  removeMember: (id, uid) => req('DELETE', `/diagnostics/${id}/members/${uid}`),
  // Pul
  payouts: id => req('GET', `/diagnostics/${id}/payouts`),
  addPayout: (id, b) => req('POST', `/diagnostics/${id}/payouts`, b),
  patchPayout: (id, pid, b) => req('PATCH', `/diagnostics/${id}/payouts/${pid}`, b),
  removePayout: (id, pid) => req('DELETE', `/diagnostics/${id}/payouts/${pid}`),
  myPayouts: () => req('GET', '/me/payouts'),
  people: () => req('GET', '/overview/people'),
  // SSP jadvali va loyiha boshqaruvi
  sspFacts: id => req('GET', `/diagnostics/${id}/ssp/facts`),
  putSspFact: (id, b) => req('PUT', `/diagnostics/${id}/ssp/facts`, b),
  tasks: id => req('GET', `/diagnostics/${id}/tasks`),
  addTasks: (id, b) => req('POST', `/diagnostics/${id}/tasks`, b),
  patchTask: (id, tid, b) => req('PATCH', `/diagnostics/${id}/tasks/${tid}`, b),
  removeTask: (id, tid) => req('DELETE', `/diagnostics/${id}/tasks/${tid}`),
  myTasks: () => req('GET', '/me/tasks'),
  // Kontent reja
  content: id => req('GET', `/diagnostics/${id}/content`),
  addContent: (id, b) => req('POST', `/diagnostics/${id}/content`, b),
  patchContent: (id, cid, b) => req('PATCH', `/diagnostics/${id}/content/${cid}`, b),
  removeContent: (id, cid) => req('DELETE', `/diagnostics/${id}/content/${cid}`),
  // Progress va egaga havola
  snapshot: (id, data) => req('POST', `/diagnostics/${id}/snapshot`, { data }),
  snapshots: id => req('GET', `/diagnostics/${id}/snapshots`),
  setShare: (id, on) => req('POST', `/diagnostics/${id}/share`, { on }),
  shared: token => req('GET', `/share/${encodeURIComponent(token)}`, null, { quiet: true }),
  // Savollar muharriri
  overrides: () => req('GET', '/overrides', null, { quiet: true }),
  addOverride: b => req('POST', '/overrides', b),
  patchOverride: (id, data) => req('PATCH', `/overrides/${id}`, { data }),
  removeOverride: id => req('DELETE', `/overrides/${id}`),
  // Voronka bosqichlari (admin)
  funnelStages: () => req('GET', '/settings/funnel-stages', null, { quiet: true }),
  saveFunnelStages: stages => req('PUT', '/settings/funnel-stages', { stages }),
  // Xizmatlarning standart narxi
  servicePrices: () => req('GET', '/service-prices', null, { quiet: true }),
  setServicePrice: (key, price) => req('PUT', '/service-prices', { key, price }),
  // Soha konversiya jadvali
  benchmarks: () => req('GET', '/benchmarks'),
  saveBenchmarks: (industry, body) => req('PUT', `/benchmarks/${industry}`, body),
  suggestBenchmarks: industry => req('GET', `/benchmarks/${industry}/suggest`),
};
