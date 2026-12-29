import * as store from './store.js';
import * as sync from './sync.js';

const APP_VERSION = '1.0.0';

// ================= utils =================
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => ymd(new Date());
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
const nowHM = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const VI_DOW = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
const fmtLong = s => { const t = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' }).format(parseYmd(s)); return t.charAt(0).toUpperCase() + t.slice(1); };
const mondayOf = s => { const d = parseYmd(s); return addDays(s, -((d.getDay() + 6) % 7)); };
const nextMonday = () => addDays(mondayOf(today()), 7);

function relDay(s) {
  const t = today();
  if (s === t) return 'Hôm nay';
  if (s === addDays(t, 1)) return 'Ngày mai';
  if (s === addDays(t, -1)) return 'Hôm qua';
  const d = parseYmd(s);
  const base = `${VI_DOW[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}`;
  return d.getFullYear() !== new Date().getFullYear() ? `${base}/${d.getFullYear()}` : base;
}
const relDayLower = s => { const r = relDay(s); return /^(Hôm|Ngày)/.test(r) ? r.toLowerCase() : r; };
function timeAgo(ts) {
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 60) return 'vừa xong';
  if (s < 3600) return `${Math.floor(s / 60)} phút trước`;
  if (s < 86400) return `${Math.floor(s / 3600)} giờ trước`;
  const d = new Date(ts);
  return `${relDay(ymd(d))} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const I = {
  today: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.5 12h-2M21.5 12h-2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  inbox: '<path d="M3 13l3-8h12l3 8v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
  list: '<path d="M10 6h10M10 12h10M10 18h10"/><path d="m3.5 6 1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/>',
  settings: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  bell: '<path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  note: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 11h7M9 15h7"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  right: '<path d="m9 6 6 6-6 6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  sync: '<path d="M20 11a8 8 0 0 0-14.9-3M4 13a8 8 0 0 0 14.9 3"/><path d="M4 4v4h4M20 20v-4h-4"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  upload: '<path d="M12 16V5M7 10l5-5 5 5M5 20h14"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  move: '<path d="M4 12h12M12 6l6 6-6 6"/><path d="M20 4v16"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
};
const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

// ================= task logic =================
const PRI = { high: 0, med: 1, low: 2 };
const PRI_LABEL = { high: 'Cao', med: 'Trung bình', low: 'Thấp' };
const STATUS_LABEL = { todo: 'Chưa làm', doing: 'Đang làm', done: 'Hoàn thành' };
const isDone = t => t.status === 'done';
const anchor = t => [t.date, t.dueDate].filter(Boolean).sort()[0] || null;
const completedDay = t => (t.completedAt ? ymd(new Date(t.completedAt)) : null);

function classify(t, T = today()) {
  if (isDone(t)) return 'done';
  if (t.dueDate && t.dueDate < T) return 'overdue';
  if (!t.dueDate && t.date && t.date < T) return 'overdue';
  if (t.date === T || t.dueDate === T) return 'today';
  if (t.date && t.date < T) return 'today'; // carried over, deadline still ahead
  return 'later';
}
function byPriority(a, b) {
  return (isDone(a) - isDone(b))
    || ((a.status === 'doing' ? 0 : 1) - (b.status === 'doing' ? 0 : 1))
    || (PRI[a.priority] ?? 1) - (PRI[b.priority] ?? 1)
    || (a.dueTime || '99').localeCompare(b.dueTime || '99')
    || (a.createdAt || 0) - (b.createdAt || 0);
}
const byAnchor = (a, b) => (anchor(a) || '9999').localeCompare(anchor(b) || '9999') || byPriority(a, b);

// ================= UI state =================
const ui = {
  cal: { mode: 'month', date: today() },
  calFilter: { cat: '', pri: '' },
  all: { tab: 'open', q: '', cat: '', pri: '' },
  showTodayDone: false,
};
let deferredInstall = null;
let swReg = null;

// ================= rendering =================
const ROUTES = ['today', 'calendar', 'inbox', 'all', 'settings'];
const NAV = [
  ['today', 'today', 'Today'],
  ['calendar', 'calendar', 'Calendar'],
  ['inbox', 'inbox', 'Inbox'],
  ['all', 'list', 'All Tasks'],
  ['settings', 'settings', 'Settings'],
];
function route() {
  const r = (location.hash.replace(/^#\/?/, '').split(/[/?]/)[0]) || 'today';
  return ROUTES.includes(r) ? r : 'today';
}

function renderNav() {
  const r = route();
  const inboxN = store.all('inbox').length;
  $('#nav').innerHTML = `
    <div class="brand"><img src="icons/icon-192.png" alt=""><span>TaskFlow</span></div>
    <button class="add-btn" data-act="new">${icon('plus')}<span>Thêm công việc</span><kbd>N</kbd></button>
    ${NAV.map(([id, ic, label]) => `
      <a href="#/${id}" class="${r === id ? 'active' : ''}" ${r === id ? 'aria-current="page"' : ''}>
        <span class="nav-ic">${icon(ic)}${id === 'inbox' && inboxN ? `<b class="dot-count">${inboxN > 99 ? '99+' : inboxN}</b>` : ''}</span>
        <span>${label}</span>
      </a>`).join('')}`;
}

function render() {
  renderNav();
  const r = route();
  const main = $('#main');
  const views = { today: viewToday, calendar: viewCalendar, inbox: viewInbox, all: viewAll, settings: viewSettings };
  main.innerHTML = views[r]();
  main.dataset.route = r;
  document.body.dataset.route = r;
  if (r === 'all') renderAllList();
}

function taskRow(t, o = {}) {
  const cat = store.category(t.categoryId);
  const T = today();
  const done = isDone(t);
  const meta = [];
  if (cat) meta.push(`<span class="m cat"><i style="background:${esc(cat.color)}"></i>${esc(cat.name)}</span>`);
  if (t.status === 'doing') meta.push(`<span class="badge doing">Đang làm</span>`);
  if (o.showDate && t.date && !(o.hideDate === t.date)) meta.push(`<span class="m ${!done && t.date < T && !t.dueDate ? 'red' : ''}">${icon('calendar')}${relDay(t.date)}</span>`);
  if (t.dueDate) {
    const late = !done && (t.dueDate < T || (t.dueDate === T && t.dueTime && nowHM() > t.dueTime));
    const soon = !done && !late && t.dueDate === T;
    meta.push(`<span class="m ${late ? 'red' : soon ? 'amber' : ''}">${icon('flag')}${'Hạn ' + relDayLower(t.dueDate)}${t.dueTime ? ' ' + t.dueTime : ''}</span>`);
  }
  if (t.remindAt && !done) meta.push(`<span class="m">${icon('bell')}${t.remindAt.slice(0, 10) === T ? '' : relDay(t.remindAt.slice(0, 10)) + ' '}${t.remindAt.slice(11, 16)}</span>`);
  if (t.notes) meta.push(`<span class="m" title="Có ghi chú">${icon('note')}</span>`);
  return `<div class="task ${done ? 'is-done' : ''} pri-${t.priority || 'med'}" data-act="edit" data-id="${t.id}" role="button" tabindex="0">
    <button class="check" data-act="toggle" data-id="${t.id}" aria-label="${done ? 'Bỏ hoàn thành' : 'Đánh dấu hoàn thành'}">${icon('check')}</button>
    <div class="task-body">
      <div class="task-title">${esc(t.title)}</div>
      ${meta.length ? `<div class="task-meta">${meta.join('')}</div>` : ''}
    </div>
  </div>`;
}

const section = (title, items, o = {}) => !items.length && !o.always ? '' : `
  <section class="sec ${o.cls || ''}">
    <div class="sec-head"><h2>${title}<span class="count">${items.length}</span></h2>${o.action || ''}</div>
    ${items.length ? items.map(t => taskRow(t, o)).join('') : `<div class="empty-sm">${o.empty || ''}</div>`}
  </section>`;

// ---------- Today ----------
function viewToday() {
  const T = today();
  const overdue = [], open = [], done = [], upcoming = [];
  for (const t of store.tasks()) {
    const c = classify(t, T);
    if (c === 'overdue') overdue.push(t);
    else if (c === 'today') open.push(t);
    else if (c === 'done') { if (t.date === T || t.dueDate === T || completedDay(t) === T) done.push(t); }
    else { const a = anchor(t); if (a && a <= addDays(T, 7)) upcoming.push(t); }
  }
  overdue.sort(byAnchor); open.sort(byPriority); upcoming.sort(byAnchor);
  done.sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));
  const total = open.length + done.length;
  const pct = total ? Math.round((done.length / total) * 100) : 0;
  const inboxN = store.all('inbox').length;
  const s = store.getSettings();
  const h = new Date().getHours();
  const greet = h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';

  return `
  <header class="page-head">
    <div><div class="eyebrow">${greet}</div><h1>${fmtLong(T)}</h1></div>
  </header>

  <div class="progress-card">
    <div class="pc-top">
      <div><b>${done.length}</b><span>/${total} việc hôm nay</span></div>
      <div class="pc-pct">${total ? pct + '%' : ''}</div>
    </div>
    <div class="bar"><i style="width:${pct}%"></i></div>
    <div class="pc-note">${!total ? 'Chưa có việc nào cho hôm nay. Nhấn + để thêm.' : pct === 100 ? 'Tuyệt vời! Đã xong hết việc hôm nay 🎉' : `Còn ${open.length} việc${overdue.length ? ` · <span class="red">${overdue.length} quá hạn</span>` : ''}`}</div>
  </div>

  ${deferredInstall && !s.installHintDismissed ? `
    <div class="hint-card">
      ${icon('phone')}<div><b>Cài TaskFlow lên màn hình chính</b><span>Mở nhanh như app, dùng được offline.</span></div>
      <button class="btn sm primary" data-act="install">Cài đặt</button>
      <button class="icon-btn" data-act="dismiss-install" aria-label="Ẩn">${icon('x')}</button>
    </div>` : ''}

  ${section('Quá hạn', overdue, { cls: 'sec-overdue', showDate: true, action: `<button class="link" data-act="move-overdue">Dời sang hôm nay</button>` })}
  ${section('Hôm nay', open, { always: true, empty: overdue.length ? 'Không còn việc nào khác cho hôm nay.' : 'Không có việc nào. Thêm việc bằng nút + bên dưới.', hideDate: T, showDate: true })}
  ${done.length ? `
    <section class="sec">
      <button class="sec-head toggle" data-act="toggle-today-done"><h2>Đã hoàn thành<span class="count">${done.length}</span></h2><span class="link">${ui.showTodayDone ? 'Ẩn' : 'Hiện'}</span></button>
      ${ui.showTodayDone ? done.map(t => taskRow(t)).join('') : ''}
    </section>` : ''}
  ${section('Sắp đến hạn · 7 ngày tới', upcoming, { showDate: true })}
  ${inboxN ? `<a class="inbox-card" href="#/inbox">${icon('inbox')}<span><b>${inboxN}</b> ghi chú trong Inbox chưa xử lý</span>${icon('right')}</a>` : ''}
  `;
}

// ---------- Calendar ----------
const filterFn = f => t => (!f.cat || t.categoryId === f.cat) && (!f.pri || t.priority === f.pri);
function filterBar(f, prefix) {
  return `<div class="filters">
    <select data-filter="${prefix}-cat" aria-label="Danh mục">
      <option value="">Tất cả danh mục</option>
      ${store.categories().map(c => `<option value="${c.id}" ${f.cat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
    </select>
    <select data-filter="${prefix}-pri" aria-label="Ưu tiên">
      <option value="">Mọi ưu tiên</option>
      ${['high', 'med', 'low'].map(p => `<option value="${p}" ${f.pri === p ? 'selected' : ''}>Ưu tiên ${PRI_LABEL[p].toLowerCase()}</option>`).join('')}
    </select>
  </div>`;
}
function tasksOn(day, list) { return list.filter(t => t.date === day || t.dueDate === day).sort(byPriority); }

function viewCalendar() {
  const c = ui.cal; const T = today();
  const list = store.tasks().filter(filterFn(ui.calFilter));
  let label, body;
  if (c.mode === 'day') {
    label = fmtLong(c.date);
    const items = tasksOn(c.date, list);
    body = items.length ? items.map(t => taskRow(t, { hideDate: c.date, showDate: true })).join('') : `<div class="empty">Không có việc nào trong ngày này.</div>`;
  } else if (c.mode === 'week') {
    const start = mondayOf(c.date); const end = addDays(start, 6);
    const s = parseYmd(start), e = parseYmd(end);
    label = `${s.getDate()}/${s.getMonth() + 1} – ${e.getDate()}/${e.getMonth() + 1}/${e.getFullYear()}`;
    body = Array.from({ length: 7 }, (_, i) => addDays(start, i)).map(d => {
      const items = tasksOn(d, list);
      return `<div class="week-day ${d === T ? 'is-today' : ''}">
        <button class="wd-head" data-act="cal-day" data-date="${d}"><span>${VI_DOW[parseYmd(d).getDay()]}</span><b>${parseYmd(d).getDate()}</b><em>${items.length ? items.filter(x => !isDone(x)).length + ' việc' : ''}</em></button>
        <div class="wd-tasks">${items.map(t => taskRow(t, { hideDate: d, showDate: true })).join('') || '<div class="empty-sm">—</div>'}</div>
      </div>`;
    }).join('');
  } else {
    const d0 = parseYmd(c.date); const y = d0.getFullYear(), m = d0.getMonth();
    label = `Tháng ${m + 1}, ${y}`;
    const first = ymd(new Date(y, m, 1));
    const start = mondayOf(first);
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const cells = Math.ceil((((parseYmd(first).getDay() + 6) % 7) + daysInMonth) / 7) * 7;
    const byDay = {};
    for (const t of list) for (const d of new Set([t.date, t.dueDate].filter(Boolean))) (byDay[d] ||= []).push(t);
    const grid = Array.from({ length: cells }, (_, i) => addDays(start, i)).map(d => {
      const items = byDay[d] || [];
      const inMonth = parseYmd(d).getMonth() === m;
      const openItems = items.filter(t => !isDone(t));
      const hasOverdue = openItems.some(t => classify(t) === 'overdue');
      return `<button class="mc ${inMonth ? '' : 'out'} ${d === T ? 'is-today' : ''} ${d === c.date ? 'sel' : ''}" data-act="cal-pick" data-date="${d}">
        <span class="mc-n">${parseYmd(d).getDate()}</span>
        <span class="mc-dots">${items.slice(0, 4).map(t => `<i style="background:${isDone(t) ? '#cbd5e1' : esc(store.category(t.categoryId)?.color || '#64748b')}"></i>`).join('')}</span>
        ${openItems.length ? `<span class="mc-c ${hasOverdue ? 'red' : ''}">${openItems.length}</span>` : ''}
      </button>`;
    }).join('');
    const sel = tasksOn(c.date, list);
    body = `<div class="month">
      <div class="mh">${['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(x => `<span>${x}</span>`).join('')}</div>
      <div class="mg">${grid}</div>
    </div>
    <div class="sec-head"><h2>${relDay(c.date)}<span class="count">${sel.length}</span></h2><button class="link" data-act="new-on" data-date="${c.date}">+ Thêm</button></div>
    ${sel.map(t => taskRow(t, { hideDate: c.date, showDate: true })).join('') || '<div class="empty-sm">Không có việc nào.</div>'}`;
  }
  const upcoming = list.filter(t => !isDone(t) && t.dueDate && t.dueDate >= T && t.dueDate <= addDays(T, 30)).sort((a, b) => (a.dueDate + (a.dueTime || '')).localeCompare(b.dueDate + (b.dueTime || '')));
  return `
  <header class="page-head"><h1>Lịch</h1>
    <div class="seg small" role="tablist">${[['day', 'Ngày'], ['week', 'Tuần'], ['month', 'Tháng']].map(([k, l]) => `<button class="${c.mode === k ? 'on' : ''}" data-act="cal-mode" data-mode="${k}">${l}</button>`).join('')}</div>
  </header>
  <div class="cal-nav">
    <button class="icon-btn" data-act="cal-prev" aria-label="Trước">${icon('left')}</button>
    <div class="cal-label">${label}</div>
    <button class="icon-btn" data-act="cal-next" aria-label="Sau">${icon('right')}</button>
    <button class="btn sm ghost" data-act="cal-today">Hôm nay</button>
  </div>
  ${filterBar(ui.calFilter, 'cal')}
  <div class="cal-body">${body}</div>
  ${section('Deadline sắp tới · 30 ngày', upcoming, { showDate: true, cls: 'mt' })}
  `;
}

// ---------- Inbox ----------
function viewInbox() {
  const notes = store.inbox();
  return `
  <header class="page-head"><div><h1>Inbox</h1><div class="sub">Ghi nhanh mọi thứ vừa nghĩ ra. Phân loại sau.</div></div></header>
  <form class="quick-note" data-form="inbox">
    <textarea id="inbox-input" rows="1" placeholder="Ghi nhanh điều vừa nghĩ ra…" enterkeyhint="done" autocomplete="off"></textarea>
    <button class="btn primary" type="submit" aria-label="Lưu ghi chú">${icon('plus')}</button>
  </form>
  ${notes.length ? `<div class="notes">${notes.map(n => `
    <div class="note" data-id="${n.id}">
      <div class="note-text" data-act="note-edit" data-id="${n.id}">${esc(n.text).replace(/\n/g, '<br>')}</div>
      <div class="note-foot">
        <span class="muted">${timeAgo(n.createdAt)}</span>
        <div class="note-actions">
          <button class="btn sm ghost" data-act="note-del" data-id="${n.id}" aria-label="Xóa">${icon('trash')}</button>
          <button class="btn sm soft" data-act="note-today" data-id="${n.id}">Làm hôm nay</button>
          <button class="btn sm primary" data-act="note-convert" data-id="${n.id}">${icon('arrow')}Thành việc</button>
        </div>
      </div>
    </div>`).join('')}</div>` : `<div class="empty big">${icon('inbox')}<p>Inbox trống.</p><span>Mọi ý tưởng chưa cần lên lịch hãy ghi vào đây.</span></div>`}
  `;
}

// ---------- All tasks ----------
function viewAll() {
  const a = ui.all;
  return `
  <header class="page-head"><h1>Tất cả công việc</h1></header>
  <label class="search">${icon('search')}<input id="all-q" type="search" placeholder="Tìm công việc…" value="${esc(a.q)}" autocomplete="off"></label>
  <div class="seg full" role="tablist">${[['open', 'Đang mở'], ['overdue', 'Quá hạn'], ['done', 'Hoàn thành'], ['all', 'Tất cả']].map(([k, l]) => `<button class="${a.tab === k ? 'on' : ''}" data-act="all-tab" data-tab="${k}">${l}</button>`).join('')}</div>
  ${filterBar(a, 'all')}
  <div id="all-list"></div>`;
}
function renderAllList() {
  const el = $('#all-list'); if (!el) return;
  const a = ui.all; const T = today();
  const q = a.q.trim().toLowerCase();
  let list = store.tasks().filter(filterFn(a)).filter(t => !q || (t.title + ' ' + (t.notes || '')).toLowerCase().includes(q));
  const out = [];
  if (a.tab === 'done') {
    const done = list.filter(isDone).sort((x, y) => (y.completedAt || 0) - (x.completedAt || 0));
    const groups = {};
    for (const t of done) (groups[completedDay(t) || 'Không rõ'] ||= []).push(t);
    for (const [d, items] of Object.entries(groups)) out.push(section(d === 'Không rõ' ? d : 'Hoàn thành ' + relDayLower(d), items, { showDate: true }));
    if (done.length) out.push(`<div class="center"><button class="btn sm ghost danger" data-act="clear-done">${icon('trash')}Xóa ${done.length} việc đã hoàn thành</button></div>`);
  } else {
    const open = list.filter(t => !isDone(t));
    const groups = [['Quá hạn', []], ['Hôm nay', []], ['Ngày mai', []], ['7 ngày tới', []], ['Sau này', []], ['Chưa lên lịch', []]];
    for (const t of open) {
      const c = classify(t, T); const an = anchor(t);
      const g = c === 'overdue' ? 0 : c === 'today' ? 1 : !an ? 5 : an === addDays(T, 1) ? 2 : an <= addDays(T, 7) ? 3 : 4;
      groups[g][1].push(t);
    }
    const shown = a.tab === 'overdue' ? [groups[0]] : groups;
    for (const [name, items] of shown) out.push(section(name, items.sort(byAnchor), { showDate: true, cls: name === 'Quá hạn' ? 'sec-overdue' : '' }));
    if (a.tab === 'all') { const done = list.filter(isDone).sort((x, y) => (y.completedAt || 0) - (x.completedAt || 0)); out.push(section('Đã hoàn thành', done, { showDate: true })); }
  }
  const html = out.join('');
  el.innerHTML = html || `<div class="empty big">${icon('list')}<p>${q ? 'Không tìm thấy công việc phù hợp.' : 'Không có công việc nào.'}</p></div>`;
}

// ---------- Settings ----------
function viewSettings() {
  const s = store.getSettings();
  const cats = store.categories();
  const counts = {}; for (const t of store.tasks()) counts[t.categoryId] = (counts[t.categoryId] || 0) + 1;
  const notifSupported = 'Notification' in window;
  const perm = notifSupported ? Notification.permission : 'unsupported';
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const backupAge = s.lastBackup ? Math.floor((Date.now() - s.lastBackup) / 864e5) : null;
  return `
  <header class="page-head"><h1>Cài đặt</h1></header>

  <section class="card">
    <div class="card-head"><h2>Danh mục</h2><button class="btn sm soft" data-act="cat-new">${icon('plus')}Thêm</button></div>
    <div class="cat-list">${cats.map(c => `
      <button class="cat-row" data-act="cat-edit" data-id="${c.id}">
        <i class="swatch" style="background:${esc(c.color)}"></i>
        <span class="cat-name"><b>${esc(c.name)}</b>${c.desc ? `<small>${esc(c.desc)}</small>` : ''}</span>
        <span class="muted">${counts[c.id] || 0}</span>${icon('right')}
      </button>`).join('') || '<div class="empty-sm">Chưa có danh mục.</div>'}</div>
  </section>

  <section class="card">
    <div class="card-head"><h2>Sao lưu & khôi phục</h2></div>
    <p class="muted small">Dữ liệu lưu ngay trên thiết bị này (không mất khi đóng app). Nên xuất file sao lưu định kỳ.
    ${backupAge === null ? '<br><span class="amber">Bạn chưa sao lưu lần nào.</span>' : `<br>Sao lưu gần nhất: ${backupAge === 0 ? 'hôm nay' : backupAge + ' ngày trước'}.`}</p>
    <div class="btn-row">
      <button class="btn soft" data-act="export">${icon('download')}Xuất file sao lưu</button>
      ${navigator.canShare ? `<button class="btn soft" data-act="export-share">${icon('share')}Chia sẻ / lưu Drive</button>` : ''}
      <button class="btn soft" data-act="import">${icon('upload')}Nhập từ file</button>
    </div>
    <input type="file" id="import-file" accept="application/json,.json" hidden>
  </section>

  <section class="card">
    <div class="card-head"><h2>Đồng bộ điện thoại ↔ máy tính</h2>${s.token ? '<span class="pill ok">Đã bật</span>' : ''}</div>
    ${s.token ? `
      <p class="muted small">Dữ liệu được đồng bộ qua một GitHub Gist riêng tư (miễn phí). Tự đồng bộ khi mở app và sau mỗi thay đổi.<br>
      Lần đồng bộ cuối: <b id="last-sync">${s.lastSync ? timeAgo(s.lastSync) : 'chưa'}</b></p>
      <div class="btn-row">
        <button class="btn primary" data-act="sync-now">${icon('sync')}Đồng bộ ngay</button>
        <button class="btn ghost danger" data-act="sync-off">Ngắt kết nối</button>
      </div>` : `
      <p class="muted small">Miễn phí, dùng tài khoản GitHub của bạn. Tạo token tại
      <a href="https://github.com/settings/tokens/new?scopes=gist&description=TaskFlow%20sync" target="_blank" rel="noopener">github.com/settings/tokens</a>
      (chỉ tick quyền <b>gist</b>, chọn Expiration: No expiration), rồi dán vào đây. Làm giống nhau trên mọi thiết bị.</p>
      <form class="token-form" data-form="token">
        <input id="token-input" type="password" placeholder="ghp_…" autocomplete="off" spellcheck="false">
        <button class="btn primary" type="submit">Kết nối</button>
      </form>`}
  </section>

  <section class="card">
    <div class="card-head"><h2>Thông báo nhắc nhở</h2>${s.notify && perm === 'granted' ? '<span class="pill ok">Đang bật</span>' : ''}</div>
    ${!notifSupported ? '<p class="muted small">Trình duyệt này không hỗ trợ thông báo. Trên iPhone, hãy cài app vào màn hình chính trước (iOS 16.4+).</p>' :
      perm === 'denied' ? '<p class="muted small">Thông báo đang bị chặn. Hãy cho phép trong cài đặt trình duyệt/ứng dụng.</p>' : `
      <p class="muted small">Nhắc theo "giờ nhắc nhở" của từng việc khi app đang mở hoặc chạy nền. Với nhắc nhở quan trọng, dùng nút “Google Calendar” trong chi tiết công việc để chắc chắn nhận thông báo.</p>
      <div class="btn-row">
        ${s.notify && perm === 'granted'
          ? `<button class="btn soft" data-act="notif-test">${icon('bell')}Gửi thử</button><button class="btn ghost" data-act="notif-off">Tắt</button>`
          : `<button class="btn primary" data-act="notif-on">${icon('bell')}Bật thông báo</button>`}
      </div>`}
  </section>

  <section class="card">
    <div class="card-head"><h2>Cài app lên điện thoại</h2>${standalone ? '<span class="pill ok">Đã cài</span>' : ''}</div>
    ${deferredInstall ? `<div class="btn-row"><button class="btn primary" data-act="install">${icon('phone')}Cài TaskFlow</button></div>` : ''}
    <p class="muted small"><b>Android (Chrome):</b> menu ⋮ → <i>Thêm vào màn hình chính</i> / <i>Cài đặt ứng dụng</i>.<br>
    <b>iPhone (Safari):</b> nút Chia sẻ → <i>Thêm vào MH chính</i>.</p>
  </section>

  <section class="card">
    <div class="card-head"><h2>Khác</h2></div>
    <div class="btn-row">
      <button class="btn ghost" data-act="check-update">${icon('sync')}Kiểm tra cập nhật</button>
      <button class="btn ghost danger" data-act="wipe">${icon('trash')}Xóa toàn bộ công việc</button>
    </div>
    <p class="muted small">TaskFlow v${APP_VERSION} · ${store.tasks().length} công việc · ${store.all('inbox').length} ghi chú</p>
  </section>`;
}

// ================= sheets (bottom modal) =================
let sheetState = null;
function openSheet(html, { onAct, onMount, cls = '' } = {}) {
  closeSheet(true);
  const root = $('#sheet-root');
  root.innerHTML = `<div class="backdrop" data-sact="close"></div><div class="sheet ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  const sheet = $('.sheet', root);
  sheetState = { onAct };
  if (pendingBack === 0) history.pushState({ sheet: true }, '');
  root.onclick = e => {
    const el = e.target.closest('[data-sact]');
    if (!el) return;
    const a = el.dataset.sact;
    if (a === 'close') return closeSheet();
    onAct && onAct(a, el, sheet);
  };
  onMount && onMount(sheet);
  return sheet;
}
function closeSheet(fromPop = false) {
  if (!sheetState) return;
  sheetState = null;
  const root = $('#sheet-root');
  const sheet = $('.sheet', root), bd = $('.backdrop', root);
  if (sheet) { sheet.classList.add('closing'); bd.classList.add('closing'); setTimeout(() => { if (!sheetState) root.innerHTML = ''; }, 180); }
  if (!fromPop && history.state && history.state.sheet) { pendingBack++; history.back(); }
}
// Android back button closes the sheet. pendingBack guards against our own history.back()
// closing a sheet that was opened right after another one closed.
let pendingBack = 0;
window.addEventListener('popstate', () => {
  if (pendingBack > 0) {
    pendingBack--;
    if (sheetState && !(history.state && history.state.sheet)) history.pushState({ sheet: true }, '');
    return;
  }
  if (sheetState) closeSheet(true);
});

function autoGrow(ta) { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; }

// ---------- task editor ----------
function openEditor(task, preset = {}, opts = {}) {
  const isNew = !task;
  const t = task ? { ...task } : {
    title: '', notes: '', date: today(), dueDate: '', dueTime: '', remindAt: '',
    priority: 'med', categoryId: '', status: 'todo', ...preset,
  };
  const T = today();
  const dateChips = [['Hôm nay', T], ['Ngày mai', addDays(T, 1)], ['Tuần sau', nextMonday()], ['Không ngày', '']];
  const moreOpen = !isNew || t.notes || t.dueDate || t.remindAt || opts.expand;
  const html = `
  <div class="sheet-head">
    <h3>${isNew ? 'Công việc mới' : 'Chi tiết công việc'}</h3>
    <button class="icon-btn" data-sact="close" aria-label="Đóng">${icon('x')}</button>
  </div>
  <textarea id="f-title" class="title-input" rows="1" placeholder="Cần làm gì?" enterkeyhint="done">${esc(t.title)}</textarea>

  <div class="field"><label>Ngày thực hiện</label>
    <div class="chips scroll" id="f-date">
      ${dateChips.map(([l, v]) => `<button type="button" class="chip ${t.date === v ? 'on' : ''}" data-sact="date" data-v="${v}">${l}</button>`).join('')}
      <label class="chip date-pick ${t.date && !dateChips.some(([, v]) => v === t.date) ? 'on' : ''}">${icon('calendar')}<span>${t.date && !dateChips.some(([, v]) => v === t.date) ? relDay(t.date) : 'Chọn'}</span><input type="date" id="f-date-input" value="${t.date || ''}"></label>
    </div>
  </div>

  <div class="field"><label>Ưu tiên</label>
    <div class="seg pri" id="f-pri">${['high', 'med', 'low'].map(p => `<button type="button" class="p-${p} ${t.priority === p ? 'on' : ''}" data-sact="pri" data-v="${p}">${PRI_LABEL[p]}</button>`).join('')}</div>
  </div>

  <div class="field"><label>Danh mục</label>
    <div class="chips wrap" id="f-cat">${store.categories().map(c => `<button type="button" class="chip cat ${t.categoryId === c.id ? 'on' : ''}" data-sact="cat" data-v="${c.id}" style="--cc:${esc(c.color)}"><i></i>${esc(c.name)}</button>`).join('')}</div>
  </div>

  <details id="f-more" ${moreOpen ? 'open' : ''}>
    <summary>Ghi chú, deadline, nhắc nhở & trạng thái</summary>
    <div class="field"><label for="f-notes">Mô tả / ghi chú</label><textarea id="f-notes" rows="3" placeholder="Chi tiết, link, checklist…">${esc(t.notes || '')}</textarea></div>
    <div class="field two"><div><label for="f-due">Deadline</label><input type="date" id="f-due" value="${t.dueDate || ''}"></div>
      <div><label for="f-due-time">Giờ</label><input type="time" id="f-due-time" value="${t.dueTime || ''}"></div></div>
    <div class="field"><label for="f-remind">Nhắc nhở lúc</label>
      <div class="remind-row"><input type="datetime-local" id="f-remind" value="${t.remindAt || ''}">${t.remindAt ? `<button type="button" class="icon-btn" data-sact="clear-remind" aria-label="Xóa nhắc">${icon('x')}</button>` : ''}</div>
      <small class="muted" id="remind-hint">${!store.getSettings().notify ? 'Bật thông báo trong Cài đặt để nhận nhắc nhở.' : ''}</small></div>
    <div class="field"><label>Trạng thái</label>
      <div class="seg" id="f-status">${['todo', 'doing', 'done'].map(s => `<button type="button" class="${t.status === s ? 'on' : ''}" data-sact="status" data-v="${s}">${STATUS_LABEL[s]}</button>`).join('')}</div></div>
  </details>

  ${!isNew ? `
  <div class="move-row" id="move-row" hidden>
    <span class="muted small">Dời sang:</span>
    <button class="chip" data-sact="move" data-v="${T}">Hôm nay</button>
    <button class="chip" data-sact="move" data-v="${addDays(T, 1)}">Ngày mai</button>
    <button class="chip" data-sact="move" data-v="+1">+1 ngày</button>
    <button class="chip" data-sact="move" data-v="${nextMonday()}">Tuần sau</button>
  </div>
  <div class="tool-row">
    <button class="tool" data-sact="move-toggle">${icon('move')}<span>Dời ngày</span></button>
    <button class="tool" data-sact="dup">${icon('copy')}<span>Nhân bản</span></button>
    <button class="tool" data-sact="gcal">${icon('calendar')}<span>Google Cal</span></button>
    <button class="tool danger" data-sact="delete">${icon('trash')}<span>Xóa</span></button>
  </div>` : ''}
  <div class="sheet-actions">
    <button class="btn ghost" data-sact="close">Hủy</button>
    <button class="btn primary grow" data-sact="save">${isNew ? 'Thêm công việc' : 'Lưu'}</button>
  </div>`;

  const read = sheet => {
    const v = id => $(id, sheet).value;
    let dueDate = v('#f-due'), dueTime = v('#f-due-time');
    if (dueTime && !dueDate) dueDate = t.date || today();
    return { ...t, title: v('#f-title').trim(), notes: v('#f-notes').trim(), dueDate, dueTime, remindAt: v('#f-remind') };
  };
  const setOn = (sheet, sel, el) => { $$(sel + ' > *', sheet).forEach(x => x.classList.remove('on')); el && el.classList.add('on'); };

  const save = sheet => {
    const data = read(sheet);
    if (!data.title) { const ti = $('#f-title', sheet); ti.classList.add('shake'); ti.focus(); setTimeout(() => ti.classList.remove('shake'), 400); return; }
    if (data.status === 'done' && !data.completedAt) data.completedAt = Date.now();
    if (data.status !== 'done') data.completedAt = null;
    if (task && data.remindAt !== task.remindAt) clearNotified(task.id);
    store.put('tasks', data);
    closeSheet();
    opts.onSaved && opts.onSaved(data);
    toast(isNew ? 'Đã thêm công việc' : 'Đã lưu');
  };

  openSheet(html, {
    onMount: sheet => {
      const ti = $('#f-title', sheet);
      autoGrow(ti);
      ti.addEventListener('input', () => autoGrow(ti));
      ti.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); save(sheet); } });
      if (isNew) setTimeout(() => ti.focus(), 60);
      $('#f-date-input', sheet).addEventListener('change', e => {
        t.date = e.target.value;
        const lab = e.target.closest('.date-pick');
        setOn(sheet, '#f-date', t.date ? lab : $('#f-date [data-v=""]', sheet));
        $('span', lab).textContent = t.date ? relDay(t.date) : 'Chọn';
      });
      $('#f-remind', sheet).addEventListener('change', e => {
        if (e.target.value && store.getSettings().notify !== true) $('#remind-hint', sheet).textContent = 'Bật thông báo trong Cài đặt để nhận nhắc nhở.';
      });
    },
    onAct: (a, el, sheet) => {
      const v = el.dataset.v;
      if (a === 'date') { t.date = v; setOn(sheet, '#f-date', el); $('#f-date-input', sheet).value = v; $('.date-pick span', sheet).textContent = 'Chọn'; }
      else if (a === 'pri') { t.priority = v; setOn(sheet, '#f-pri', el); }
      else if (a === 'cat') { t.categoryId = t.categoryId === v ? '' : v; setOn(sheet, '#f-cat', t.categoryId ? el : null); }
      else if (a === 'status') { t.status = v; setOn(sheet, '#f-status', el); }
      else if (a === 'clear-remind') { $('#f-remind', sheet).value = ''; el.remove(); }
      else if (a === 'save') save(sheet);
      else if (a === 'move-toggle') { const r = $('#move-row', sheet); r.hidden = !r.hidden; }
      else if (a === 'move') {
        const cur = read(sheet);
        const nd = v === '+1' ? addDays(cur.date || today(), 1) : v;
        moveTask(cur, nd); closeSheet(); toast(`Đã dời sang ${relDayLower(nd)}`);
      }
      else if (a === 'dup') {
        const cur = read(sheet);
        const { id, createdAt, updatedAt, completedAt, ...rest } = cur;
        const copy = store.put('tasks', { ...rest, title: cur.title + ' (bản sao)', status: 'todo', completedAt: null });
        closeSheet(); toast('Đã nhân bản', { label: 'Mở', fn: () => openEditor(store.get('tasks', copy.id)) });
      }
      else if (a === 'gcal') window.open(gcalUrl(read(sheet)), '_blank', 'noopener');
      else if (a === 'delete') { closeSheet(); deleteTask(task.id); }
    },
  });
}

function moveTask(t, nd) {
  const next = { ...t, date: nd };
  if (next.dueDate && next.dueDate < nd) next.dueDate = nd;
  if (next.status === 'done') { next.status = 'todo'; next.completedAt = null; }
  store.put('tasks', next);
}
function deleteTask(id) {
  const removed = store.del('tasks', id);
  if (removed) toast('Đã xóa công việc', { label: 'Hoàn tác', fn: () => store.put('tasks', removed) });
}
function toggleTask(id) {
  const t = store.get('tasks', id); if (!t) return;
  const done = isDone(t);
  store.put('tasks', { ...t, status: done ? 'todo' : 'done', completedAt: done ? null : Date.now() });
  if (!done) toast('Đã hoàn thành ✓', { label: 'Hoàn tác', fn: () => store.put('tasks', { ...t }) });
}

function gcalUrl(t) {
  const base = 'https://calendar.google.com/calendar/render?action=TEMPLATE';
  const day = (t.dueDate || t.date || today()).replace(/-/g, '');
  let dates;
  if (t.remindAt) {
    const s = t.remindAt.replace(/[-:]/g, '') + '00';
    const e = new Date(new Date(t.remindAt).getTime() + 30 * 60e3);
    dates = `${s}/${ymd(e).replace(/-/g, '')}T${pad(e.getHours())}${pad(e.getMinutes())}00`;
  } else if (t.dueTime) {
    const [h, m] = t.dueTime.split(':').map(Number);
    const st = new Date(parseYmd(t.dueDate || today())); st.setHours(h, m);
    const e = new Date(st.getTime() + 30 * 60e3);
    const f = d => `${ymd(d).replace(/-/g, '')}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
    dates = `${f(st)}/${f(e)}`;
  } else {
    dates = `${day}/${addDays(t.dueDate || t.date || today(), 1).replace(/-/g, '')}`;
  }
  const cat = store.category(t.categoryId);
  const details = [t.notes, cat ? `Danh mục: ${cat.name}` : '', `Ưu tiên: ${PRI_LABEL[t.priority] || ''}`].filter(Boolean).join('\n');
  return `${base}&text=${encodeURIComponent(t.title)}&dates=${dates}&details=${encodeURIComponent(details)}`;
}

// ---------- category editor ----------
const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#ef4444', '#06b6d4', '#84cc16', '#f97316', '#94a3b8'];
function openCategoryEditor(cat) {
  const isNew = !cat;
  const c = cat ? { ...cat } : { name: '', desc: '', color: COLORS[store.all('categories').length % COLORS.length] };
  const used = store.tasks().filter(t => t.categoryId === c.id).length;
  openSheet(`
    <div class="sheet-head"><h3>${isNew ? 'Danh mục mới' : 'Sửa danh mục'}</h3><button class="icon-btn" data-sact="close" aria-label="Đóng">${icon('x')}</button></div>
    <div class="field"><label for="c-name">Tên</label><input id="c-name" value="${esc(c.name)}" placeholder="VD: Gia đình" maxlength="40"></div>
    <div class="field"><label for="c-desc">Mô tả (tùy chọn)</label><input id="c-desc" value="${esc(c.desc || '')}" maxlength="80"></div>
    <div class="field"><label>Màu</label><div class="swatches">${COLORS.map(col => `<button type="button" class="sw ${c.color === col ? 'on' : ''}" style="background:${col}" data-sact="color" data-v="${col}" aria-label="${col}"></button>`).join('')}</div></div>
    <div class="sheet-actions">
      ${!isNew ? `<button class="btn ghost danger" data-sact="delete">${icon('trash')}Xóa</button>` : ''}
      <button class="btn primary grow" data-sact="save">Lưu</button>
    </div>`, {
    onMount: s => { const n = $('#c-name', s); if (isNew) setTimeout(() => n.focus(), 60); },
    onAct: (a, el, s) => {
      if (a === 'color') { c.color = el.dataset.v; $$('.sw', s).forEach(x => x.classList.toggle('on', x === el)); }
      else if (a === 'save') {
        const name = $('#c-name', s).value.trim();
        if (!name) { $('#c-name', s).focus(); return; }
        const order = isNew ? Math.max(-1, ...store.all('categories').map(x => x.order ?? 0)) + 1 : c.order;
        store.put('categories', { ...c, name, desc: $('#c-desc', s).value.trim(), order });
        closeSheet(); toast('Đã lưu danh mục');
      } else if (a === 'delete') {
        if (!confirm(`Xóa danh mục "${c.name}"?${used ? `\n${used} công việc thuộc danh mục này sẽ chuyển thành "không danh mục".` : ''}`)) return;
        const affected = store.tasks().filter(t => t.categoryId === c.id);
        store.putMany('tasks', affected.map(t => ({ ...t, categoryId: '' })));
        store.del('categories', c.id);
        closeSheet(); toast('Đã xóa danh mục');
      }
    },
  });
}

// ---------- inbox note editor ----------
function openNoteEditor(note) {
  openSheet(`
    <div class="sheet-head"><h3>Sửa ghi chú</h3><button class="icon-btn" data-sact="close" aria-label="Đóng">${icon('x')}</button></div>
    <textarea id="n-text" rows="4" class="note-input">${esc(note.text)}</textarea>
    <div class="sheet-actions"><button class="btn ghost" data-sact="close">Hủy</button><button class="btn primary grow" data-sact="save">Lưu</button></div>`, {
    onMount: s => { const ta = $('#n-text', s); autoGrow(ta); ta.addEventListener('input', () => autoGrow(ta)); },
    onAct: (a, el, s) => {
      if (a !== 'save') return;
      const text = $('#n-text', s).value.trim();
      if (text) store.put('inbox', { ...note, text }); else store.del('inbox', note.id);
      closeSheet();
    },
  });
}

function openImportChooser(data) {
  const n = (data.tasks || []).length, m = (data.inbox || []).length;
  openSheet(`
    <div class="sheet-head"><h3>Khôi phục dữ liệu</h3><button class="icon-btn" data-sact="close" aria-label="Đóng">${icon('x')}</button></div>
    <p>File sao lưu có <b>${n}</b> công việc, <b>${m}</b> ghi chú, <b>${(data.categories || []).length}</b> danh mục${data.exportedAt ? ` (xuất lúc ${new Date(data.exportedAt).toLocaleString('vi-VN')})` : ''}.</p>
    <div class="choice">
      <button class="btn soft block" data-sact="merge"><b>Gộp</b><small>Giữ dữ liệu hiện tại, thêm/cập nhật từ file</small></button>
      <button class="btn soft block danger" data-sact="replace"><b>Thay thế toàn bộ</b><small>Xóa dữ liệu hiện tại, dùng dữ liệu trong file</small></button>
    </div>`, {
    onAct: a => {
      if (a === 'replace' && !confirm('Thay thế toàn bộ dữ liệu hiện tại bằng file sao lưu?')) return;
      store.importData(data, a);
      closeSheet(); toast(a === 'merge' ? 'Đã gộp dữ liệu từ file' : 'Đã khôi phục dữ liệu');
    },
  });
}

// ================= toast =================
let toastTimer;
function toast(msg, action) {
  const root = $('#toast-root');
  root.innerHTML = `<div class="toast" role="status"><span>${esc(msg)}</span>${action ? `<button>${esc(action.label)}</button>` : ''}</div>`;
  if (action) $('button', root).onclick = () => { action.fn(); root.innerHTML = ''; };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { const t = $('.toast', root); if (t) { t.classList.add('out'); setTimeout(() => t.remove(), 200); } }, action ? 5000 : 2200);
}

// ================= actions =================
function newTask() {
  const r = route();
  if (r === 'inbox') { const i = $('#inbox-input'); if (i) { i.focus(); return; } }
  if (r === 'calendar') return openEditor(null, { date: ui.cal.date });
  openEditor(null);
}

async function handleAct(a, el) {
  const id = el.dataset.id;
  switch (a) {
    case 'new': return newTask();
    case 'new-on': return openEditor(null, { date: el.dataset.date });
    case 'toggle': {
      const row = el.closest('.task');
      if (row && !row.classList.contains('is-done')) { row.classList.add('is-done', 'pop'); setTimeout(() => toggleTask(id), 220); }
      else toggleTask(id);
      return;
    }
    case 'edit': { const t = store.get('tasks', id); if (t) openEditor(t); return; }
    case 'toggle-today-done': ui.showTodayDone = !ui.showTodayDone; return render();
    case 'move-overdue': {
      const T = today();
      const items = store.tasks().filter(t => classify(t, T) === 'overdue');
      const before = items.map(t => ({ ...t }));
      store.putMany('tasks', items.map(t => ({ ...t, date: T, dueDate: t.dueDate && t.dueDate < T ? T : t.dueDate })));
      return toast(`Đã dời ${items.length} việc sang hôm nay`, { label: 'Hoàn tác', fn: () => store.putMany('tasks', before) });
    }
    case 'cal-mode': ui.cal.mode = el.dataset.mode; return render();
    case 'cal-pick': ui.cal.date = el.dataset.date; return render();
    case 'cal-day': ui.cal.date = el.dataset.date; ui.cal.mode = 'day'; return render();
    case 'cal-today': ui.cal.date = today(); return render();
    case 'cal-prev': case 'cal-next': {
      const dir = a === 'cal-next' ? 1 : -1; const c = ui.cal;
      if (c.mode === 'day') c.date = addDays(c.date, dir);
      else if (c.mode === 'week') c.date = addDays(c.date, 7 * dir);
      else { const d = parseYmd(c.date); c.date = ymd(new Date(d.getFullYear(), d.getMonth() + dir, 1)); }
      return render();
    }
    case 'all-tab': ui.all.tab = el.dataset.tab; $$('[data-act="all-tab"]').forEach(b => b.classList.toggle('on', b === el)); return renderAllList();
    case 'clear-done': {
      const done = store.tasks().filter(isDone);
      if (!confirm(`Xóa vĩnh viễn ${done.length} công việc đã hoàn thành?`)) return;
      store.delMany('tasks', done.map(t => t.id));
      return toast('Đã xóa các việc đã hoàn thành', { label: 'Hoàn tác', fn: () => store.putMany('tasks', done) });
    }
    case 'note-del': {
      const n = store.del('inbox', id);
      return n && toast('Đã xóa ghi chú', { label: 'Hoàn tác', fn: () => store.put('inbox', n) });
    }
    case 'note-edit': { const n = store.get('inbox', id); return n && openNoteEditor(n); }
    case 'note-today': {
      const n = store.get('inbox', id); if (!n) return;
      store.put('tasks', { title: n.text, notes: '', date: today(), dueDate: '', dueTime: '', remindAt: '', priority: 'med', categoryId: '', status: 'todo' }, { silent: true });
      store.del('inbox', id);
      return toast('Đã chuyển thành việc hôm nay');
    }
    case 'note-convert': {
      const n = store.get('inbox', id); if (!n) return;
      const lines = n.text.split('\n');
      return openEditor(null, { title: lines[0].slice(0, 200), notes: lines.slice(1).join('\n').trim() || (lines[0].length > 200 ? n.text : ''), date: '' },
        { expand: true, onSaved: () => store.del('inbox', n.id) });
    }
    case 'cat-new': return openCategoryEditor(null);
    case 'cat-edit': return openCategoryEditor(store.category(id));
    case 'export': return exportBackup(false);
    case 'export-share': return exportBackup(true);
    case 'import': return $('#import-file').click();
    case 'sync-now': return runSync({ manual: true });
    case 'sync-off':
      if (!confirm('Ngắt đồng bộ trên thiết bị này? Dữ liệu trên máy vẫn được giữ nguyên.')) return;
      store.setSettings({ token: '', gistId: '', lastSync: 0 });
      return render();
    case 'notif-on': {
      const p = await Notification.requestPermission();
      if (p === 'granted') { store.setSettings({ notify: true }); scheduleReminders(); toast('Đã bật thông báo'); }
      else toast('Bạn chưa cho phép thông báo');
      return render();
    }
    case 'notif-off': store.setSettings({ notify: false }); scheduleReminders(); return render();
    case 'notif-test': return showNotification('TaskFlow', 'Thông báo hoạt động bình thường 👍', 'test');
    case 'install':
      if (!deferredInstall) return;
      deferredInstall.prompt();
      await deferredInstall.userChoice.catch(() => {});
      deferredInstall = null; return render();
    case 'dismiss-install': store.setSettings({ installHintDismissed: true }); return render();
    case 'check-update':
      if (swReg) { await swReg.update().catch(() => {}); }
      toast(swReg && (swReg.waiting || swReg.installing) ? 'Đang cập nhật…' : 'Bạn đang dùng bản mới nhất');
      return;
    case 'wipe':
      if (!confirm('Xóa TOÀN BỘ công việc và ghi chú? (Danh mục được giữ lại.) Hãy xuất file sao lưu trước nếu cần.')) return;
      if (!confirm('Chắc chắn? Thao tác này không thể hoàn tác.')) return;
      store.wipe(); return toast('Đã xóa toàn bộ dữ liệu');
  }
}

async function exportBackup(share) {
  const json = store.exportJSON();
  const name = `taskflow-backup-${today()}.json`;
  const file = new File([json], name, { type: 'application/json' });
  if (share && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); store.setSettings({ lastBackup: Date.now() }); render(); } catch (e) { if (e.name !== 'AbortError') toast('Không chia sẻ được: ' + e.message); }
    return;
  }
  const url = URL.createObjectURL(file);
  const aEl = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(aEl); aEl.click(); aEl.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  store.setSettings({ lastBackup: Date.now() });
  toast('Đã xuất ' + name); render();
}

// ================= sync =================
let syncing = false, syncQueued = false, syncTimer;
function queueSync() {
  if (!store.getSettings().token) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => runSync(), 2500);
}
async function runSync({ manual = false } = {}) {
  const s = store.getSettings();
  if (!s.token) return;
  if (!navigator.onLine) { if (manual) toast('Đang offline — sẽ đồng bộ khi có mạng'); return; }
  if (syncing) { syncQueued = true; return; }
  syncing = true;
  document.body.classList.add('is-syncing');
  try {
    let gistId = s.gistId;
    if (!gistId) { gistId = await sync.findOrCreateGist(s.token); store.setSettings({ gistId }); }
    let remote;
    try { remote = await sync.pull(s.token, gistId); }
    catch (e) { if (e.status === 404) { gistId = await sync.findOrCreateGist(s.token); store.setSettings({ gistId }); remote = await sync.pull(s.token, gistId); } else throw e; }
    const merged = store.mergeData(store.raw(), remote || {});
    const changedLocal = JSON.stringify(merged) !== JSON.stringify(store.normalize(store.raw()));
    if (changedLocal) store.setData(merged, { local: false, fromSync: true });
    if (JSON.stringify(merged) !== JSON.stringify(store.normalize(remote || {}))) await sync.push(s.token, gistId, merged);
    store.setSettings({ lastSync: Date.now() });
    const ls = $('#last-sync'); if (ls) ls.textContent = 'vừa xong';
    if (manual) toast('Đã đồng bộ');
  } catch (e) {
    console.error(e);
    if (manual) toast('Lỗi đồng bộ: ' + e.message);
  } finally {
    syncing = false;
    document.body.classList.remove('is-syncing');
    if (syncQueued) { syncQueued = false; queueSync(); }
  }
}
async function connectSync(token) {
  token = token.trim();
  if (!token) return;
  toast('Đang kết nối…');
  try {
    const gistId = await sync.findOrCreateGist(token);
    store.setSettings({ token, gistId });
    await runSync({ manual: true });
    render();
  } catch (e) { toast('Không kết nối được: ' + e.message); }
}

// ================= notifications =================
let reminderTimers = [];
function clearNotified(id) {
  const n = { ...store.getSettings().notified };
  for (const k of Object.keys(n)) if (k.startsWith(id + '@')) delete n[k];
  store.setSettings({ notified: n });
}
async function showNotification(title, body, tag) {
  try {
    const reg = swReg || (await navigator.serviceWorker?.ready);
    const opts = { body, tag, icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', data: { url: './#/today' }, vibrate: [120, 60, 120] };
    if (reg && reg.showNotification) await reg.showNotification(title, opts);
    else new Notification(title, opts);
  } catch (e) { console.error(e); toast(title + ': ' + body); }
}
function scheduleReminders() {
  reminderTimers.forEach(clearTimeout); reminderTimers = [];
  const s = store.getSettings();
  if (!s.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
  const now = Date.now();
  const notified = { ...s.notified };
  let dirty = false;
  for (const t of store.tasks()) {
    if (isDone(t) || !t.remindAt) continue;
    const at = new Date(t.remindAt).getTime();
    if (isNaN(at)) continue;
    const key = `${t.id}@${t.remindAt}`;
    if (notified[key]) continue;
    const fire = () => {
      const cur = store.get('tasks', t.id);
      if (!cur || isDone(cur) || cur.remindAt !== t.remindAt) return;
      const ns = { ...store.getSettings().notified, [key]: Date.now() };
      store.setSettings({ notified: ns });
      const due = cur.dueDate ? `Hạn: ${relDay(cur.dueDate)}${cur.dueTime ? ' ' + cur.dueTime : ''}` : 'Đến giờ thực hiện';
      showNotification('⏰ ' + cur.title, due, cur.id);
    };
    if (at <= now && at > now - 24 * 3600e3) fire();
    else if (at > now && at - now < 2 ** 31 - 1) reminderTimers.push(setTimeout(fire, at - now));
  }
  // prune old notified keys
  for (const [k, v] of Object.entries(notified)) if (v < now - 30 * 864e5) { delete notified[k]; dirty = true; }
  if (dirty) store.setSettings({ notified });
}

// ================= events =================
document.addEventListener('click', e => {
  if (e.target.closest('#sheet-root')) return;
  const el = e.target.closest('[data-act]');
  if (!el) return;
  if (el.tagName === 'A') return;
  e.preventDefault();
  handleAct(el.dataset.act, el);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches('.task[data-act="edit"]')) handleAct('edit', e.target);
  if (e.key === 'Escape' && sheetState) closeSheet();
  const typing = e.target.matches('input, textarea, select, [contenteditable]');
  if (!typing && !sheetState && !e.ctrlKey && !e.metaKey && !e.altKey) {
    if (e.key === 'n' || e.key === 'N') { e.preventDefault(); newTask(); }
    if (e.key === '/') { e.preventDefault(); location.hash = '#/all'; setTimeout(() => $('#all-q')?.focus(), 50); }
  }
  if (e.target.id === 'inbox-input' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.target.form.requestSubmit(); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'all-q') { ui.all.q = e.target.value; renderAllList(); }
  if (e.target.id === 'inbox-input') autoGrow(e.target);
});
document.addEventListener('change', e => {
  const f = e.target.dataset.filter;
  if (f) {
    const [scope, key] = f.split('-');
    (scope === 'cal' ? ui.calFilter : ui.all)[key] = e.target.value;
    scope === 'all' ? renderAllList() : render();
  }
  if (e.target.id === 'import-file') {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    file.text().then(txt => {
      let data; try { data = JSON.parse(txt); } catch { return toast('File không hợp lệ (không phải JSON)'); }
      if (!data || !Array.isArray(data.tasks)) return toast('File không phải bản sao lưu TaskFlow');
      openImportChooser(data);
    });
  }
});
document.addEventListener('submit', e => {
  const f = e.target.dataset.form;
  if (!f) return;
  e.preventDefault();
  if (f === 'inbox') {
    const ta = $('#inbox-input'); const text = ta.value.trim();
    if (!text) return ta.focus();
    store.put('inbox', { text });
    const again = $('#inbox-input'); if (again) { again.focus(); }
    toast('Đã lưu vào Inbox');
  }
  if (f === 'token') connectSync($('#token-input').value);
});

// ================= boot =================
function handleIncoming() {
  const params = new URLSearchParams(location.search);
  const shared = [params.get('title'), params.get('text'), params.get('url')].filter(Boolean).join('\n').trim();
  if (params.has('title') || params.has('text') || params.has('url')) {
    history.replaceState(null, '', location.pathname + '#/inbox');
    if (shared) { store.put('inbox', { text: shared }, { silent: true }); setTimeout(() => toast('Đã lưu vào Inbox'), 300); }
  }
  if (location.hash.startsWith('#/add')) { history.replaceState(null, '', location.pathname + '#/today'); return 'add'; }
  if (location.hash.startsWith('#/quick')) { history.replaceState(null, '', location.pathname + '#/inbox'); return 'quick'; }
  return null;
}

let lastDay = today();
function init() {
  const intent = handleIncoming();
  render();
  const splash = $('#splash'); if (splash) { splash.classList.add('hide'); setTimeout(() => splash.remove(), 400); }
  if (intent === 'add') openEditor(null);
  if (intent === 'quick') setTimeout(() => $('#inbox-input')?.focus(), 100);

  let renderQueued = false;
  store.subscribe(meta => {
    if (!renderQueued) { renderQueued = true; queueMicrotask(() => { renderQueued = false; keepFocusRender(); }); }
    scheduleReminders();
    if (meta && meta.local) queueSync();
    if (store.saveError()) toast('Không lưu được dữ liệu: bộ nhớ đầy?');
  });
  window.addEventListener('hashchange', () => { if (sheetState) closeSheet(true); render(); window.scrollTo(0, 0); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (today() !== lastDay) { lastDay = today(); ui.cal.date = lastDay; }
      render(); scheduleReminders(); runSync();
    }
  });
  setInterval(() => { if (today() !== lastDay) { lastDay = today(); render(); } }, 60e3);
  window.addEventListener('online', () => runSync());
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; render(); });
  window.addEventListener('appinstalled', () => { deferredInstall = null; toast('Đã cài TaskFlow 🎉'); render(); });

  navigator.storage?.persist?.().catch(() => {});
  scheduleReminders();
  runSync();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').then(reg => {
      swReg = reg;
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        nw && nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) toast('Đã có phiên bản mới', { label: 'Tải lại', fn: () => location.reload() });
        });
      });
    }).catch(e => console.warn('SW failed', e));
  }
}

// re-render while preserving focus/caret in inbox input
function keepFocusRender() {
  const active = document.activeElement;
  const id = active && active.id;
  const val = id === 'inbox-input' ? '' : null;
  render();
  if (id === 'inbox-input') { const el = $('#inbox-input'); if (el) { el.value = val; el.focus(); } }
  else if (id === 'all-q') { const el = $('#all-q'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }
}

init();
