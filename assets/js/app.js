/* 温故 · Review Library — 前端应用逻辑（无框架依赖） */
(function () {
  'use strict';

  const LIB = window.__REVIEW_LIBRARY__;
  const appEl = document.getElementById('app');
  const CONFIG_DEFAULTS = {
    title: '温故',
    subtitle: '我的复习资料库',
    tagline: '把学过的，变成记住的。',
    description: '',
    author: '',
    repo: '',
    branch: 'main',
    dailyGoal: 3
  };
  const CONFIG = Object.assign({}, CONFIG_DEFAULTS, LIB && LIB.config ? LIB.config : {});
  const STATE_KEY = 'wengu:study:v1';
  const THEME_KEY = 'wengu:theme:v1';
  const CALLOUT_TITLES = {
    KEY: '重点',
    TIP: '小技巧',
    NOTE: '备注',
    WARN: '注意',
    EXAMPLE: '例题',
    MEMORY: '记忆口诀'
  };

  if (!LIB) {
    appEl.innerHTML =
      '<div class="notfound"><div class="notfound-code">!</div><h1>还没有找到资料索引</h1><p>请先在项目目录运行 <code>npm run build</code>（或 <code>npm.cmd run build</code>），再刷新页面。</p></div>';
    return;
  }
  if (!window.marked || !window.DOMPurify) {
    appEl.innerHTML =
      '<div class="notfound"><div class="notfound-code">!</div><h1>页面组件没有加载成功</h1><p>请确认 assets/vendor/ 中的文件完整，然后刷新页面重试。</p></div>';
    return;
  }

  /* =====================================================================
   * 1. 基础工具
   * ===================================================================== */
  const ICON_PATHS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.8V21h13V9.8"/><path d="M9.5 21v-6h5v6"/>',
    library:
      '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/><path d="M8.5 7h7"/><path d="M8.5 11h5"/>',
    progress: '<path d="M4 20V11"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
    'arrow-left': '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    'arrow-up-right': '<path d="M7 17 17 7M8 7h9v9"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3z"/>',
    check: '<path d="m5 12.5 4.2 4.2L19 6.8"/>',
    'check-circle': '<circle cx="12" cy="12" r="9"/><path d="m8 12.3 2.7 2.7 5.5-5.6"/>',
    sparkles:
      '<path d="m12 3 1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7L12 3z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z"/><path d="m5 14 .6 1.6L7 16.2l-1.4.6L5 18.4l-.6-1.6L3 16.2l1.4-.6L5 14z"/>',
    refresh:
      '<path d="M20 11a8 8 0 0 0-14.5-4L4 9"/><path d="M4 4v5h5"/><path d="M4 13a8 8 0 0 0 14.5 4L20 15"/><path d="M20 20v-5h-5"/>',
    print:
      '<path d="M6 9V3h12v6"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7" rx="1"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2"/><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.2"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4 11.5-11.5z"/>',
    github:
      '<path d="M9 19c-4.3 1.4-4.3-2.2-6-2.7m12 5.2v-3.4c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.7 4.7 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.8 3.4 5.8 3.7 5.8 3.7a4.3 4.3 0 0 0-.1 3.2A4.7 4.7 0 0 0 4.4 10c0 4.6 2.7 5.7 5.5 6-.4.4-.6.9-.6 1.5V23"/>',
    flame:
      '<path d="M12 22c4 0 7-2.8 7-6.7 0-2.8-1.7-4.7-3.2-6.5-.6-.7-1.2-1.5-1.6-2.3-2 1.3-2.7 3.1-2.5 5.2-1-.5-1.8-1.5-2.2-2.8C7.3 10.5 5 12.8 5 15.7 5 19.3 8 22 12 22z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    'book-open':
      '<path d="M2 4.5A10 10 0 0 1 12 6a10 10 0 0 1 10-1.5v14A10 10 0 0 0 12 20a10 10 0 0 0-10-1.5v-14z"/><path d="M12 6v14"/>',
    play: '<path d="m8 5 11 7-11 7V5z" fill="currentColor" stroke="none"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1" fill="currentColor" stroke="none"/><circle cx="3.5" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="3.5" cy="18" r="1" fill="currentColor" stroke="none"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.2"/>',
    rotate: '<path d="M3 4v6h6"/><path d="M3.5 15a8.5 8.5 0 1 0 1.8-8.8L3 10"/>',
    folder:
      '<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>'
  };

  function icon(name, size = 18, extraClass = '') {
    const paths = ICON_PATHS[name] || ICON_PATHS.info;
    const cls = extraClass ? `icon ${extraClass}` : 'icon';
    return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function safeColor(value) {
    return /^#[0-9a-fA-F]{6}$/.test(String(value || '')) ? String(value) : '#2F6F5E';
  }

  function isPlainObject(value) {
    return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
  }

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function dateKey(date = new Date()) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function formatDateCN(iso) {
    const match = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return escapeHtml(iso || '');
    return `${Number(match[1])}年${Number(match[2])}月${Number(match[3])}日`;
  }

  function formatDateShort(iso) {
    const match = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!match) return escapeHtml(iso || '');
    return `${match[1]}.${match[2]}.${match[3]}`;
  }

  function formatTodayCN(date = new Date()) {
    return `${date.getMonth() + 1}月${date.getDate()}日 · 周${'日一二三四五六'[date.getDay()]}`;
  }

  function formatMonthDay(date) {
    return `${date.getMonth() + 1}月${date.getDate()}日`;
  }

  function hashString(text) {
    let hash = 2166136261;
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return Math.abs(hash);
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function normalizePosixPath(fromDir, relative) {
    const parts = fromDir ? fromDir.split('/').filter(Boolean) : [];
    for (const segment of String(relative).split('/')) {
      if (!segment || segment === '.') continue;
      if (segment === '..') {
        if (!parts.length) return null;
        parts.pop();
      } else {
        parts.push(segment);
      }
    }
    return parts.join('/');
  }

  function encodePath(relativePath) {
    return String(relativePath)
      .split('/')
      .map((segment) => encodeURIComponent(segment))
      .join('/');
  }

  function getRepoBase() {
    let repo = String(CONFIG.repo || '').trim();
    if (!repo) return '';
    repo = repo
      .replace(/^https?:\/\/github\.com\//i, '')
      .replace(/^github\.com\//i, '')
      .replace(/\.git$/i, '')
      .replace(/\/+$/, '');
    return /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo) ? `https://github.com/${repo}` : '';
  }

  const REPO_BASE = getRepoBase();

  function getEditUrl(note) {
    if (!REPO_BASE) return '';
    const branch = String(CONFIG.branch || 'main')
      .split('/')
      .map(encodeURIComponent)
      .join('/');
    return `${REPO_BASE}/edit/${branch}/content/${encodePath(note.file)}`;
  }

  /* =====================================================================
   * 2. 资料索引、学习状态与统计
   * ===================================================================== */
  const subjects = (LIB.subjects || []).map((subject) => ({
    ...subject,
    color: safeColor(subject.color),
    notes: Array.isArray(subject.notes) ? subject.notes : []
  }));
  const allNotes = [];
  const subjectById = new Map();
  const noteById = new Map();
  for (const subject of subjects) {
    subjectById.set(subject.id, subject);
    subject.notes = subject.notes.map((rawNote) => {
      const note = { ...rawNote, subject };
      allNotes.push(note);
      noteById.set(note.id, note);
      return note;
    });
  }

  function defaultState() {
    return { reviewed: {}, favorites: {}, tasks: {}, visits: {}, activity: {} };
  }

  function loadState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STATE_KEY) || 'null');
      if (!isPlainObject(parsed)) return defaultState();
      return {
        reviewed: isPlainObject(parsed.reviewed) ? parsed.reviewed : {},
        favorites: isPlainObject(parsed.favorites) ? parsed.favorites : {},
        tasks: isPlainObject(parsed.tasks) ? parsed.tasks : {},
        visits: isPlainObject(parsed.visits) ? parsed.visits : {},
        activity: isPlainObject(parsed.activity) ? parsed.activity : {}
      };
    } catch (error) {
      return defaultState();
    }
  }

  let state = loadState();
  let storageWarned = false;

  function saveState() {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (error) {
      if (!storageWarned) {
        storageWarned = true;
        showToast('浏览器未允许本地存储，本次进度仅临时有效');
      }
    }
  }

  function isReviewed(noteId) {
    return Boolean(state.reviewed[noteId]);
  }

  function isFavorite(noteId) {
    return Boolean(state.favorites[noteId]);
  }

  function activityFor(key) {
    const value = state.activity[key];
    return Array.isArray(value) ? value.filter(id => noteById.has(id)) : [];
  }

  function todayActivityCount() {
    return activityFor(dateKey()).length;
  }

  function addActivity(noteId) {
    const key = dateKey();
    const list = activityFor(key).slice();
    if (!list.includes(noteId)) {
      list.push(noteId);
      state.activity[key] = list;
      saveState();
    }
  }

  function recordVisit(noteId) {
    const previous = isPlainObject(state.visits[noteId]) ? state.visits[noteId] : {};
    state.visits[noteId] = {
      count: (Number(previous.count) || 0) + 1,
      lastViewed: Date.now()
    };
    const key = dateKey();
    const list = activityFor(key).slice();
    if (!list.includes(noteId)) list.push(noteId);
    state.activity[key] = list;
    saveState();
  }

  function getLastViewedNote() {
    let best = null;
    let bestTime = -1;
    for (const note of allNotes) {
      const visit = state.visits[note.id];
      const time = isPlainObject(visit) ? Number(visit.lastViewed) || 0 : 0;
      if (time > bestTime) {
        best = note;
        bestTime = time;
      }
    }
    return bestTime > 0 ? best : null;
  }

  function getStreak() {
    const cursor = new Date();
    cursor.setHours(12, 0, 0, 0);
    if (!activityFor(dateKey(cursor)).length) cursor.setDate(cursor.getDate() - 1);
    let streak = 0;
    while (activityFor(dateKey(cursor)).length) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  function taskStateFor(note) {
    const defaults =
      note.checklist && Array.isArray(note.checklist.items)
        ? note.checklist.items.map(Boolean)
        : [];
    const saved = Array.isArray(state.tasks[note.id]) ? state.tasks[note.id] : null;
    return defaults.map((value, index) =>
      saved && typeof saved[index] === 'boolean' ? saved[index] : value
    );
  }

  function getStats() {
    let reviewedCount = 0;
    let favoriteCount = 0;
    let tasksDone = 0;
    let tasksTotal = 0;
    for (const note of allNotes) {
      if (isReviewed(note.id)) reviewedCount += 1;
      if (isFavorite(note.id)) favoriteCount += 1;
      const tasks = taskStateFor(note);
      tasksTotal += tasks.length;
      tasksDone += tasks.filter(Boolean).length;
    }
    return {
      total: allNotes.length,
      subjects: subjects.length,
      reviewedCount,
      favoriteCount,
      tasksDone,
      tasksTotal,
      todayCount: todayActivityCount(),
      streak: getStreak()
    };
  }

  function getDailyPicks() {
    if (!allNotes.length) return [];
    const unreviewed = allNotes.filter((note) => !isReviewed(note.id));
    const pool = unreviewed.length ? unreviewed : allNotes;
    const first = pool[hashString(dateKey()) % pool.length];
    const rest = allNotes
      .filter((note) => note.id !== first.id)
      .sort(
        (a, b) =>
          Number(isReviewed(a.id)) - Number(isReviewed(b.id)) ||
          b.updated.localeCompare(a.updated)
      );
    return [first, ...rest];
  }

  function toggleFavorite(noteId) {
    if (!noteById.has(noteId)) return false;
    if (state.favorites[noteId]) {
      delete state.favorites[noteId];
      saveState();
      showToast('已取消收藏');
      return false;
    }
    state.favorites[noteId] = Date.now();
    saveState();
    showToast('已收藏，可在「复习进度」中快速找到');
    return true;
  }

  function toggleReviewed(noteId) {
    if (!noteById.has(noteId)) return false;
    if (state.reviewed[noteId]) {
      delete state.reviewed[noteId];
      saveState();
      showToast('已取消「已复习」标记');
      return false;
    }
    state.reviewed[noteId] = Date.now();
    addActivity(noteId);
    saveState();
    showToast('已标记为已复习，记得定期回看');
    return true;
  }

  /* =====================================================================
   * 3. 主题、轻提示与壳层
   * ===================================================================== */
  function currentTheme() {
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  }

  function updateThemeButton() {
    const button = document.getElementById('theme-toggle');
    if (!button) return;
    const dark = currentTheme() === 'dark';
    const label = dark ? '切换到浅色模式' : '切换到深色模式';
    button.innerHTML = icon(dark ? 'sun' : 'moon', 19);
    button.setAttribute('aria-label', label);
    button.title = label;
  }

  function toggleTheme() {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (error) {
      /* 忽略无法写入主题偏好的情况 */
    }
    updateThemeButton();
  }

  function showToast(message) {
    const region = document.getElementById('toast-region');
    if (!region) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `${icon('check-circle', 15)}<span>${escapeHtml(message)}</span>`;
    region.appendChild(toast);
    while (region.children.length > 3) region.firstElementChild.remove();
    window.setTimeout(() => {
      toast.classList.add('leaving');
      window.setTimeout(() => toast.remove(), 240);
    }, 2600);
  }

  const els = {};
  const sidebarState = { open: false };
  const searchState = { open: false, index: -1, results: [], returnFocus: null };
  let libraryState = { subject: 'all', query: '' };
  let progressFilter = 'all';
  let homePicks = [];
  let homePick = 0;
  let renderToken = 0;
  let readingUpdate = null;
  let searchShortcutLabel = 'Ctrl K';

  function updateMainNav(route) {
    if (!els.app) return;
    const activeKey = route.name === 'note' ? 'library' : route.name;
    els.app.querySelectorAll('[data-nav]').forEach((link) => {
      const active = link.dataset.nav === activeKey;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    let activeSubject = null;
    if (route.name === 'library') activeSubject = libraryState.subject;
    if (route.name === 'note') {
      const note = noteById.get(route.id);
      activeSubject = note ? note.subject.id : null;
    }
    els.app.querySelectorAll('[data-subject-nav]').forEach((link) => {
      const active = activeSubject === link.dataset.subjectNav;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  function setDocumentTitle(title) {
    document.title = title ? `${title} · ${CONFIG.title}` : `${CONFIG.title} · ${CONFIG.subtitle}`;
  }

  function renderShell() {
    els.app = appEl;
    const year = new Date().getFullYear();
    searchShortcutLabel = /Mac|iPhone|iPad/.test(navigator.platform || '') ? '⌘ K' : 'Ctrl K';
    const subjectLinks = subjects.length
      ? subjects
          .map(
            (subject) => `
          <a class="nav-item" href="#/library?subject=${encodeURIComponent(subject.id)}" data-subject-nav="${escapeHtml(subject.id)}" style="--subject-color:${subject.color}">
            <span class="subject-dot" aria-hidden="true"></span>
            <span>${escapeHtml(subject.name)}</span>
            <span class="subject-count">${subject.notes.length}</span>
          </a>`
          )
          .join('')
      : '<p class="sidebar-empty">还没有学科，去 <code>content/</code> 里新建一个吧。</p>';
    const repoButton = REPO_BASE
      ? `<a class="icon-btn" id="repo-link" href="${REPO_BASE}" target="_blank" rel="noopener noreferrer" aria-label="在 GitHub 上查看源代码" title="在 GitHub 上查看源代码">${icon('github', 19)}</a>`
      : '';
    const ownerLabel = '大气科学自习室';

    appEl.innerHTML = `
      <div class="reading-progress" id="reading-progress" aria-hidden="true"></div>
      <div class="layout">
        <div class="sidebar-backdrop" id="sidebar-backdrop"></div>
        <aside class="sidebar" id="sidebar" aria-label="侧边栏导航">
          <div class="sidebar-head">
            <a class="brand" href="#/home" aria-label="${escapeHtml(CONFIG.title)} 首页">
              <span class="brand-mark" aria-hidden="true">${escapeHtml(CONFIG.title.slice(0, 1))}</span>
              <span class="brand-copy">
                <strong>${escapeHtml(CONFIG.title)}</strong>
                <small>REVIEW LIBRARY</small>
              </span>
            </a>
            <button class="sidebar-close" id="sidebar-close" type="button" aria-label="关闭导航">${icon('x', 20)}</button>
          </div>
          <nav class="main-nav" aria-label="主导航">
            <p class="nav-label">学习空间</p>
            <a class="nav-item" href="#/home" data-nav="home">${icon('home', 18)}<span>首页</span></a>
            <a class="nav-item" href="#/library" data-nav="library">${icon('library', 18)}<span>资料库</span><span class="nav-count">${allNotes.length}</span></a>
            <a class="nav-item" href="#/progress" data-nav="progress">${icon('progress', 18)}<span>复习进度</span></a>
          </nav>
          <div class="subject-nav">
            <p class="nav-label">我的学科</p>
            ${subjectLinks}
          </div>
          <div class="sidebar-foot">
            <blockquote class="sidebar-quote">“温故而知新，<br />可以为师矣。”</blockquote>
            <div class="sidebar-foot-row">
              <span>${ownerLabel}</span>
              <span>© ${year}</span>
            </div>
          </div>
        </aside>
        <div class="workspace">
          <header class="topbar" id="topbar">
            <button class="icon-btn mobile-menu" id="menu-toggle" type="button" aria-label="打开导航" aria-controls="sidebar" aria-expanded="false">${icon('menu', 21)}</button>
            <div class="topbar-title" id="topbar-title">首页</div>
            <div class="topbar-actions">
              <button class="search-trigger" id="search-trigger" type="button" aria-label="搜索复习资料" aria-haspopup="dialog">
                ${icon('search', 17)}
                <span class="search-trigger-text">搜索资料、学科或标签…</span>
                <kbd>${searchShortcutLabel}</kbd>
              </button>
              <button class="icon-btn" id="theme-toggle" type="button" aria-label="切换主题"></button>
              ${repoButton}
            </div>
          </header>
          <main class="main-content" id="main-content" tabindex="-1">
            <div id="view"></div>
          </main>
          <footer class="site-footer">
            <span class="footer-quote">${escapeHtml(CONFIG.title)} · 用 Markdown 记录，用复习巩固</span>
            <button class="back-to-top" id="back-to-top" type="button">回到顶部 ↑</button>
          </footer>
        </div>
      </div>
      <div class="search-overlay" id="search-overlay" hidden>
        <div class="search-dialog" role="dialog" aria-modal="true" aria-labelledby="search-dialog-title">
          <h2 class="sr-only" id="search-dialog-title">搜索复习资料</h2>
          <div class="search-head">
            ${icon('search', 20)}
            <input id="search-input" type="search" placeholder="搜索标题、学科、标签或正文…" autocomplete="off" spellcheck="false" aria-label="搜索资料" role="combobox" aria-expanded="false" aria-autocomplete="list" aria-controls="search-results" />
            <kbd>Esc</kbd>
          </div>
          <div class="search-results" id="search-results" role="listbox" aria-label="搜索结果"></div>
          <div class="search-foot">
            <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>
            <span class="foot-enter"><kbd>Enter</kbd> 打开</span>
            <span class="foot-count" id="search-count"></span>
          </div>
        </div>
      </div>
      <div class="toast-region" id="toast-region" role="status" aria-live="polite"></div>
    `;

    els.sidebar = document.getElementById('sidebar');
    els.backdrop = document.getElementById('sidebar-backdrop');
    els.menuToggle = document.getElementById('menu-toggle');
    els.sidebarClose = document.getElementById('sidebar-close');
    els.topbar = document.getElementById('topbar');
    els.topbarTitle = document.getElementById('topbar-title');
    els.view = document.getElementById('view');
    els.main = document.getElementById('main-content');
    els.themeToggle = document.getElementById('theme-toggle');
    els.searchTrigger = document.getElementById('search-trigger');
    els.searchOverlay = document.getElementById('search-overlay');
    els.searchInput = document.getElementById('search-input');
    els.searchResults = document.getElementById('search-results');
    els.searchCount = document.getElementById('search-count');
    els.toastRegion = document.getElementById('toast-region');
    els.backToTop = document.getElementById('back-to-top');
    els.readingBar = document.getElementById('reading-progress');
    updateThemeButton();
  }

  function syncBodyLock() {
    document.body.classList.toggle('overlay-open', searchState.open || sidebarState.open);
  }

  function openSidebar() {
    if (window.innerWidth > 960 || sidebarState.open) return;
    sidebarState.open = true;
    els.sidebar.classList.add('open');
    els.backdrop.classList.add('visible');
    els.menuToggle.setAttribute('aria-expanded', 'true');
    syncBodyLock();
    window.requestAnimationFrame(() => els.sidebarClose.focus({ preventScroll: true }));
  }

  function closeSidebar(restoreFocus = false) {
    if (!sidebarState.open) return;
    sidebarState.open = false;
    els.sidebar.classList.remove('open');
    els.backdrop.classList.remove('visible');
    els.menuToggle.setAttribute('aria-expanded', 'false');
    syncBodyLock();
    if (restoreFocus) els.menuToggle.focus({ preventScroll: true });
  }

  function handleWindowScroll() {
    if (els.topbar) els.topbar.classList.toggle('scrolled', window.scrollY > 8);
    if (readingUpdate) readingUpdate();
  }

  /* =====================================================================
   * 4. Markdown 渲染与增强
   * ===================================================================== */
  const mathInline = {
    name: 'mathInline',
    level: 'inline',
    start(src) {
      const index = src.indexOf('$');
      return index < 0 ? src.length : index;
    },
    tokenizer(src) {
      if (src[0] !== '$' || src[1] === '$') return undefined;
      const match = /^\$(?!\$)((?:\\.|[^\\$\n])+?)\$(?!\d)/.exec(src);
      if (!match || !match[1].trim()) return undefined;
      return { type: 'mathInline', raw: match[0], text: match[1].trim() };
    },
    renderer(token) {
      return `<span class="math-inline">\\(${escapeHtml(token.text)}\\)</span>`;
    }
  };

  const mathBlock = {
    name: 'mathBlock',
    level: 'block',
    start(src) {
      const index = src.indexOf('$$');
      return index < 0 ? src.length : index;
    },
    tokenizer(src) {
      const match = /^\$\$[ \t]*\n?([\s\S]+?)\n?\$\$[ \t]*(?:\n+|$)/.exec(src);
      if (!match || !match[1].trim()) return undefined;
      return { type: 'mathBlock', raw: match[0], text: match[1].trim() };
    },
    renderer(token) {
      return `<div class="math-block">\\[${escapeHtml(token.text)}\\]</div>\n`;
    }
  };

  window.marked.use({ gfm: true, breaks: false, extensions: [mathBlock, mathInline] });

  function preprocessCallouts(markdown) {
    const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
    const output = [];
    let index = 0;
    while (index < lines.length) {
      const match = /^\s{0,3}>\s?\[!(TIP|NOTE|WARN|KEY|EXAMPLE|MEMORY)\]\s*(.*)$/i.exec(
        lines[index]
      );
      if (!match) {
        output.push(lines[index]);
        index += 1;
        continue;
      }
      const type = match[1].toUpperCase();
      const title = match[2].trim() || CALLOUT_TITLES[type];
      const body = [];
      index += 1;
      while (index < lines.length && /^\s{0,3}>/.test(lines[index])) {
        body.push(lines[index].replace(/^\s{0,3}>\s?/, ''));
        index += 1;
      }
      while (body.length && !body[body.length - 1].trim()) body.pop();
      output.push(
        `<div class="callout callout-${type.toLowerCase()}" role="note">`,
        `<div class="callout-title">${escapeHtml(title)}</div>`,
        '',
        ...body,
        '',
        '</div>',
        ''
      );
    }
    return output.join('\n');
  }

  function stripFrontMatter(raw) {
    const text = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    return text.replace(/^---\n[\s\S]*?\n---[ \t]*\n?/, '');
  }

  function renderMarkdown(raw, note) {
    const markdown = preprocessCallouts(stripFrontMatter(raw));
    const parsed = window.marked.parse(markdown, { gfm: true, async: false });
    const clean = window.DOMPurify.sanitize(parsed, {
      USE_PROFILES: { html: true },
      FORBID_TAGS: ['style', 'form', 'button', 'textarea', 'select', 'option', 'iframe', 'object', 'embed', 'link', 'meta', 'base'],
      FORBID_ATTR: ['style'],
      ADD_ATTR: ['target', 'rel']
    });
    const doc = new DOMParser().parseFromString(`<div id="note-root">${clean}</div>`, 'text/html');
    const root = doc.getElementById('note-root');
    if (!root) return { html: '', headings: [] };
    const baseDir = note.file.split('/').slice(0, -1).join('/');

    // 行内一级标题统一降为二级标题，保持版式一致。
    root.querySelectorAll('h1').forEach((heading) => {
      const replacement = doc.createElement('h2');
      while (heading.firstChild) replacement.appendChild(heading.firstChild);
      heading.replaceWith(replacement);
    });

    const headings = [];
    root.querySelectorAll('h2, h3, h4, h5, h6').forEach((heading) => {
      const index = headings.length + 1;
      const id = `sec-${index}`;
      heading.id = id;
      if (heading.tagName === 'H2' || heading.tagName === 'H3') {
        headings.push({
          id,
          level: heading.tagName === 'H2' ? 2 : 3,
          text: (heading.textContent || '').replace(/\s+/g, ' ').trim()
        });
      }
    });

    root.querySelectorAll('table').forEach((table) => {
      if (table.parentElement && table.parentElement.classList.contains('table-scroll')) return;
      const wrapper = doc.createElement('div');
      wrapper.className = 'table-scroll';
      wrapper.setAttribute('tabindex', '0');
      wrapper.setAttribute('role', 'region');
      wrapper.setAttribute('aria-label', '表格，可横向滚动');
      table.replaceWith(wrapper);
      wrapper.appendChild(table);
    });

    root.querySelectorAll('a').forEach((anchor) => {
      const rawHref = anchor.getAttribute('href') || '';
      if (!rawHref) return;
      const external = /^(https?:)?\/\//i.test(rawHref);
      if (external) {
        anchor.setAttribute('target', '_blank');
        anchor.setAttribute('rel', 'noopener noreferrer');
        return;
      }
      if (rawHref.startsWith('#')) {
        const targetId = rawHref.slice(1);
        if (targetId && !targetId.startsWith('/')) {
          anchor.dataset.anchor = targetId;
          if (!anchor.getAttribute('title')) {
            anchor.setAttribute('title', '跳到本页对应位置');
          }
        }
        return;
      }
      if (/^(mailto:|tel:)/i.test(rawHref)) return;
      const [pathPart] = rawHref.split('#');
      if (pathPart.startsWith('./content/dynamics/chapter-') && /\.(pdf|html)$/i.test(pathPart)) {
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        anchor.classList.add('course-file');
        return;
      }
      if (/\.md$/i.test(pathPart.split('?')[0])) {
        const linkedPath = normalizePosixPath(baseDir, pathPart.split('?')[0]);
        const targetId = linkedPath ? linkedPath.replace(/\.md$/i, '') : '';
        if (targetId && noteById.has(targetId)) {
          anchor.setAttribute('href', `#/note/${encodeURI(targetId)}`);
          anchor.removeAttribute('data-unresolved');
        } else {
          anchor.removeAttribute('href');
          anchor.dataset.unresolved = 'true';
          anchor.setAttribute('role', 'link');
          anchor.setAttribute('tabindex', '0');
          anchor.setAttribute('title', '没有找到这篇资料，请检查文件名或学科文件夹');
        }
      }
    });

    root.querySelectorAll('img').forEach((image) => {
      const source = image.getAttribute('src') || '';
      if (!source || /^(https?:|data:|blob:|\/)/i.test(source)) return;
      const resolved = normalizePosixPath(baseDir, source);
      if (resolved) image.setAttribute('src', `./content/${encodePath(resolved)}`);
      image.setAttribute('loading', 'lazy');
      image.setAttribute('decoding', 'async');
    });

    // 将 Markdown 任务列表变成可交互的掌握清单。
    const taskLists = [];
    const defaults = taskStateFor(note);
    let taskIndex = 0;
    root.querySelectorAll('input[type="checkbox"]').forEach((input) => {
      const item = input.closest('li');
      const list = item ? item.parentElement : null;
      if (!item || !list || !['UL', 'OL'].includes(list.tagName)) {
        input.remove();
        return;
      }
      const markedChecked = input.hasAttribute('checked');
      list.classList.add('task-list');
      item.classList.add('task-item');
      input.removeAttribute('disabled');
      input.setAttribute('type', 'checkbox');
      input.checked = taskIndex < defaults.length ? Boolean(defaults[taskIndex]) : markedChecked;
      // innerHTML 序列化只认 HTML 属性，不会保存 checked 这个 DOM 属性；
      // 同步写回特性，刷新后才能恢复上次的勾选状态。
      if (input.checked) input.setAttribute('checked', '');
      else input.removeAttribute('checked');
      input.dataset.noteId = note.id;
      input.dataset.taskIndex = String(taskIndex);
      const itemText = (item.textContent || '').replace(/\s+/g, ' ').trim();
      input.setAttribute('aria-label', itemText.slice(0, 90) || `掌握清单第 ${taskIndex + 1} 项`);
      const label = doc.createElement('span');
      label.className = 'task-label';
      let sibling = input.nextSibling;
      while (sibling) {
        const next = sibling.nextSibling;
        label.appendChild(sibling);
        sibling = next;
      }
      item.appendChild(label);
      item.classList.toggle('task-done', input.checked);
      if (!taskLists.includes(list)) taskLists.push(list);
      taskIndex += 1;
    });
    taskLists.forEach((list) => {
      const inputs = Array.from(list.querySelectorAll('input[type="checkbox"]'));
      const done = inputs.filter((input) => input.checked).length;
      const progress = doc.createElement('div');
      progress.className = 'task-progress';
      progress.innerHTML = `<span class="task-progress-label">${icon('check-circle', 15)} 掌握清单</span><span class="task-progress-count">已掌握 <strong>${done}</strong> / ${inputs.length}</span>`;
      list.parentNode.insertBefore(progress, list);
    });

    root.querySelectorAll('pre').forEach((pre) => {
      const code = pre.querySelector('code');
      if (!code) return;
      const languageMatch = /(?:^|\s)language-([\w+#.-]+)/.exec(code.className || '');
      if (languageMatch) {
        const language = doc.createElement('span');
        language.className = 'code-lang';
        language.textContent = languageMatch[1].toLowerCase();
        pre.appendChild(language);
      }
      const copyButton = doc.createElement('button');
      copyButton.type = 'button';
      copyButton.className = 'code-copy';
      copyButton.dataset.action = 'copy-code';
      copyButton.setAttribute('aria-label', '复制代码');
      copyButton.innerHTML = `${icon('copy', 13)} 复制`;
      pre.appendChild(copyButton);
      pre.setAttribute('tabindex', '0');
      pre.setAttribute('role', 'region');
      pre.setAttribute('aria-label', languageMatch ? `${languageMatch[1]} 代码块，可横向滚动` : '代码块，可横向滚动');
    });

    return { html: root.innerHTML, headings };
  }

  let mathJaxPromise = null;

  function ensureMathJax() {
    if (window.MathJax && typeof window.MathJax.typesetPromise === 'function') {
      return Promise.resolve(window.MathJax);
    }
    if (mathJaxPromise) return mathJaxPromise;
    window.MathJax = {
      tex: {
        inlineMath: [['\\(', '\\)']],
        displayMath: [['\\[', '\\]']],
        processEscapes: true
      },
      svg: { fontCache: 'global' },
      options: {
        skipHtmlTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code']
      },
      startup: { typeset: false }
    };
    mathJaxPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = './assets/vendor/tex-svg.js';
      script.async = true;
      script.onload = () => {
        const startup = window.MathJax.startup;
        const ready = startup && startup.promise ? startup.promise : Promise.resolve();
        ready.then(() => resolve(window.MathJax)).catch(reject);
      };
      script.onerror = () => reject(new Error('MathJax 脚本加载失败'));
      document.head.appendChild(script);
    });
    return mathJaxPromise;
  }

  function typesetNoteMath(token) {
    const body = els.view.querySelector('.note-body');
    if (!body) return;
    const hasMath = body.querySelector('.math-inline, .math-block');
    if (!hasMath) return;
    ensureMathJax()
      .then((mathJax) => {
        if (token !== renderToken || !body.isConnected) return undefined;
        return mathJax.typesetPromise([body]).then(() => {
          if (token === renderToken) handleWindowScroll();
        });
      })
      .catch((error) => {
        console.warn('公式渲染失败：', error);
        if (token !== renderToken || !body.isConnected) return;
        body.querySelectorAll('.math-inline, .math-block').forEach((element) => {
          element.classList.add('math-fallback');
        });
      });
  }

  /* =====================================================================
   * 5. 首页
   * ===================================================================== */
  function dailyCardHtml(note) {
    const goal = Math.min(10, Math.max(1, Math.round(Number(CONFIG.dailyGoal) || 3)));
    const today = todayActivityCount();
    const dots = Array.from(
      { length: goal },
      (_, index) => `<span class="goal-dot${index < today ? ' filled' : ''}"></span>`
    ).join('');
    if (!note) {
      return `
        <aside class="daily-card" id="daily-card" aria-label="今日推荐">
          <span class="daily-tape" aria-hidden="true"></span>
          <div class="daily-top">
            <span class="daily-label">${icon('sparkles', 14)} 今日推荐</span>
            <time datetime="${dateKey()}">${formatTodayCN()}</time>
          </div>
          <p class="daily-empty">资料库还是空的。在 <code>content/</code> 里放入第一篇 Markdown 笔记并重新构建后，这里就会出现今日推荐。</p>
        </aside>`;
    }
    const subject = note.subject;
    const tags = note.tags
      .slice(0, 3)
      .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
      .join('');
    const shuffleButton =
      homePicks.length > 1
        ? `<button class="icon-btn" type="button" data-action="shuffle-daily" aria-label="换一篇推荐" title="换一篇推荐">${icon('refresh', 17)}</button>`
        : '';
    const goalStatus = today >= goal ? ' · 已达标' : '';
    return `
      <aside class="daily-card" id="daily-card" aria-label="今日推荐">
        <span class="daily-tape" aria-hidden="true"></span>
        <div class="daily-top">
          <span class="daily-label">${icon('sparkles', 14)} 今日推荐</span>
          <time datetime="${dateKey()}">${formatTodayCN()}</time>
        </div>
        <div class="daily-subject"><span class="dot" aria-hidden="true"></span>${escapeHtml(subject.name)}</div>
        <h2 class="daily-title">${escapeHtml(note.title)}</h2>
        <p class="daily-desc">${escapeHtml(note.description || '打开这份资料，开始今天的复习。')}</p>
        <div class="tag-row">${tags}</div>
        <div class="daily-foot">
          <div class="daily-goal">
            <span>今日已学 <strong>${today}</strong> / ${goal} 篇${goalStatus}</span>
            <div class="goal-dots" aria-hidden="true">${dots}</div>
          </div>
          <div class="daily-actions">
            ${shuffleButton}
            <a class="btn btn-dark btn-sm" href="#/note/${encodeURI(note.id)}">开始阅读 ${icon('arrow-right', 15)}</a>
          </div>
        </div>
      </aside>`;
  }

  function subjectCardHtml(subject) {
    const total = subject.notes.length;
    const reviewed = subject.notes.filter((note) => isReviewed(note.id)).length;
    const percentage = total ? Math.round((reviewed / total) * 100) : 0;
    return `
      <a class="subject-card" href="#/library?subject=${encodeURIComponent(subject.id)}" style="--subject-color:${subject.color}">
        <span class="subject-watermark" aria-hidden="true">${escapeHtml(subject.symbol)}</span>
        <div class="subject-top">
          <span class="subject-symbol" aria-hidden="true">${escapeHtml(subject.symbol)}</span>
          <span class="subject-count">${total} 份资料</span>
          <span class="subject-arrow" aria-hidden="true">${icon('arrow-up-right', 18)}</span>
        </div>
        <h3>${escapeHtml(subject.name)}</h3>
        <p>${escapeHtml(subject.description || '这个学科的资料正在整理中。')}</p>
        <div class="subject-progress">
          <div class="subject-bar" aria-hidden="true"><span style="width:${percentage}%"></span></div>
          <span>已复习 ${reviewed} / ${total}</span>
        </div>
      </a>`;
  }

  function recentItemHtml(note, index) {
    return `
      <a class="recent-item" href="#/note/${encodeURI(note.id)}">
        <span class="recent-index" aria-hidden="true">${pad2(index + 1)}</span>
        <span class="recent-body">
          <span class="recent-meta">
            <span style="color:${note.subject.color}">${escapeHtml(note.subject.name)}</span>
            <span class="meta-dot" aria-hidden="true"></span>
            <span>${note.readingMinutes} 分钟</span>
            ${isReviewed(note.id) ? '<span class="meta-dot" aria-hidden="true"></span><span>已复习</span>' : ''}
          </span>
          <strong class="recent-title">${escapeHtml(note.title)}</strong>
        </span>
        <span class="recent-side">
          <span>${formatDateShort(note.updated)}</span>
          ${icon('arrow-right', 16)}
        </span>
      </a>`;
  }

  function renderHome() {
    const stats = getStats();
    homePicks = getDailyPicks();
    homePick = 0;
    const dailyNote = homePicks[0] || null;
    const lastViewed = getLastViewedNote();
    const continueNote = lastViewed || dailyNote;
    const continueLabel = lastViewed ? '继续复习' : '开始复习';
    const percent = stats.total ? Math.round((stats.reviewedCount / stats.total) * 100) : 0;
    const circumference = 2 * Math.PI * 52;
    const dashOffset = circumference * (1 - percent / 100);
    const recentNotes = allNotes
      .slice()
      .sort((a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title, 'zh-CN'))
      .slice(0, 4);
    const subjectCards = subjects.map(subjectCardHtml).join('');
    const recentList = recentNotes.length
      ? recentNotes.map(recentItemHtml).join('')
      : '<div class="empty-state"><h3>还没有资料</h3><p>在 content/ 中创建你的第一篇笔记吧。</p></div>';
    const overviewTitle =
      stats.total > 0 && stats.reviewedCount === stats.total
        ? '全部复习完成，厉害！'
        : stats.total === 0
          ? '从第一篇资料开始'
          : `已复习 ${stats.reviewedCount} 篇，还有 ${stats.total - stats.reviewedCount} 篇待回顾`;
    const goalRemaining = Math.max(0, CONFIG.dailyGoal - stats.todayCount);
    const goalHint =
      stats.todayCount >= CONFIG.dailyGoal
        ? '今日目标已达成，继续保持'
        : `再学 ${goalRemaining} 篇即可达成今日目标`;

    els.topbarTitle.textContent = '首页';
    setDocumentTitle('');
    els.view.innerHTML = `
      <div class="page page-home view-enter">
        <section class="hero" aria-labelledby="hero-heading">
          <div class="hero-copy">
            <p class="eyebrow">${escapeHtml(CONFIG.subtitle || '个人复习资料库')}</p>
            <h1 id="hero-heading">把学过的，<br />变成<span class="accent-underline">记住的</span>。</h1>
            <p class="hero-lead">${escapeHtml(CONFIG.tagline)}</p>
            <div class="hero-actions">
              ${
                continueNote
                  ? `<a class="btn btn-primary" href="#/note/${encodeURI(continueNote.id)}">${icon('play', 16)} ${continueLabel}</a>`
                  : `<a class="btn btn-primary" href="#/library">${icon('library', 16)} 浏览资料库</a>`
              }
              <a class="btn btn-ghost" href="#/library">浏览全部资料 ${icon('arrow-right', 16)}</a>
            </div>
            <div class="hero-meta">
              <span><strong>${stats.total}</strong> 份资料</span>
              <span><strong>${stats.subjects}</strong> 个学科</span>
              <span>连续学习 <strong>${stats.streak}</strong> 天</span>
            </div>
          </div>
          <div class="daily-wrap">${dailyCardHtml(dailyNote)}</div>
        </section>

        <aside class="private-entry"><div><strong>动力气象 · 讲义与课件</strong><p>8 份详细讲义，12 份 PDF，共 637 页。点击章节直接阅读。</p></div><div><a href="#/note/dynamics/chapter-01">第一章 · 基本方程组</a><a href="#/note/dynamics/chapter-02">第二章 · 环流与涡度</a></div></aside>
        <section class="home-section" aria-labelledby="subjects-heading">
          <div class="section-head">
            <div>
              <p class="eyebrow">Subjects</p>
              <h2 id="subjects-heading">学科空间</h2>
            </div>
            <a class="text-btn" href="#/library">全部资料 ${icon('arrow-right', 15)}</a>
          </div>
          ${
            subjectCards
              ? `<div class="subjects-grid">${subjectCards}</div>`
              : '<div class="empty-state"><span class="empty-icon">' +
                icon('folder', 26) +
                '</span><h3>还没有学科</h3><p>复制 content/_templates 里的模板，新建一个学科文件夹与 _subject.json，然后重新构建站点。</p></div>'
          }
        </section>

        <div class="home-grid">
          <section class="panel recent-panel" aria-labelledby="recent-heading">
            <div class="section-head">
              <div>
                <p class="eyebrow">Recently Updated</p>
                <h2 id="recent-heading">最近更新</h2>
              </div>
            </div>
            <div class="recent-list">${recentList}</div>
          </section>
          <aside class="panel progress-panel" aria-labelledby="overview-heading">
            <div class="section-head">
              <div>
                <p class="eyebrow">Overview</p>
                <h2 id="overview-heading">复习进度</h2>
              </div>
            </div>
            <div class="progress-overview">
              <div class="ring-row">
                <div class="ring" role="img" aria-label="已复习 ${stats.reviewedCount} 篇，共 ${stats.total} 篇，完成率 ${percent}%">
                  <svg viewBox="0 0 120 120" aria-hidden="true">
                    <circle class="ring-track" cx="60" cy="60" r="52"></circle>
                    <circle class="ring-value" cx="60" cy="60" r="52" style="stroke-dasharray:${circumference.toFixed(1)};stroke-dashoffset:${dashOffset.toFixed(1)};opacity:${percent > 0 ? 1 : 0}"></circle>
                  </svg>
                  <div class="ring-center"><strong>${percent}%</strong><span>已复习</span></div>
                </div>
                <div class="ring-copy">
                  <h3>${overviewTitle}</h3>
                  <p>${goalHint}。学习记录保存在当前浏览器中。</p>
                </div>
              </div>
              <div class="mini-stats">
                <div class="mini-stat"><strong>${stats.todayCount}</strong><span>今日已学</span></div>
                <div class="mini-stat"><strong>${stats.streak}</strong><span>连续天数</span></div>
                <div class="mini-stat"><strong>${stats.favoriteCount}</strong><span>已收藏</span></div>
              </div>
              <a class="text-btn" href="#/progress">查看完整复习进度 ${icon('arrow-right', 15)}</a>
            </div>
          </aside>
        </div>

        <div class="home-footnote">
          ${icon('sparkles', 17)}
          <span>复习小建议：合上笔记，先试着用自己的话复述一遍，再对照原文查漏补缺。</span>
        </div>
      </div>`;
    updateMainNav({ name: 'home' });
    els.view.firstElementChild.classList.remove('view-enter');
    void els.view.offsetWidth;
    els.view.firstElementChild.classList.add('view-enter');
  }

  /* =====================================================================
   * 6. 资料库
   * ===================================================================== */
  function noteCardHtml(note) {
    const subject = note.subject;
    const reviewed = isReviewed(note.id);
    const favorite = isFavorite(note.id);
    const badges =
      (favorite
        ? `<span class="note-state is-favorite">${icon('star', 12)} 已收藏</span>`
        : '') +
      (reviewed ? `<span class="note-state">${icon('check', 12)} 已复习</span>` : '');
    const tags = note.tags
      .slice(0, 3)
      .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
      .join('');
    return `
      <a class="note-card" href="#/note/${encodeURI(note.id)}" style="--subject-color:${subject.color}">
        <div class="note-card-top">
          <span class="subject-pill" style="--subject-color:${subject.color}"><span class="subject-pill-dot" aria-hidden="true"></span>${escapeHtml(subject.name)}</span>
          <span class="note-card-badges">${badges}</span>
        </div>
        <h3>${escapeHtml(note.title)}</h3>
        <p class="note-card-desc">${escapeHtml(note.description || '打开这份资料开始复习。')}</p>
        <div class="tag-row">${tags}</div>
        <div class="note-card-foot">
          <span>${icon('clock', 14)} ${note.readingMinutes} 分钟</span>
          <span>更新于 ${formatDateShort(note.updated)}</span>
        </div>
      </a>`;
  }

  function getFilteredNotes() {
    const terms = libraryState.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return allNotes
      .filter((note) => libraryState.subject === 'all' || note.subject.id === libraryState.subject)
      .filter((note) => {
        if (!terms.length) return true;
        const haystack = [
          note.title,
          note.description,
          note.subject.name,
          note.subject.shortName,
          note.tags.join(' '),
          note.searchText || ''
        ]
          .join(' ')
          .toLowerCase();
        return terms.every((term) => haystack.includes(term));
      })
      .sort((a, b) => b.updated.localeCompare(a.updated) || Number(!a.id.startsWith('dynamics/chapter-')) - Number(!b.id.startsWith('dynamics/chapter-')) || a.order - b.order || a.title.localeCompare(b.title, 'zh-CN'));
  }

  function syncLibraryChips() {
    els.view.querySelectorAll('[data-filter-subject]').forEach((chip) => {
      const active = chip.dataset.filterSubject === libraryState.subject;
      chip.classList.toggle('active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
  }

  function renderLibraryResults() {
    const list = getFilteredNotes();
    const countEl = document.getElementById('library-count');
    const gridEl = document.getElementById('library-grid');
    const emptyEl = document.getElementById('library-empty');
    if (!countEl || !gridEl || !emptyEl) return;
    const hasFilter = libraryState.subject !== 'all' || Boolean(libraryState.query.trim());
    countEl.innerHTML = list.length
      ? `找到 <strong>${list.length}</strong> 份资料`
      : '没有找到匹配的资料';
    if (list.length) {
      gridEl.innerHTML = list.map(noteCardHtml).join('');
      gridEl.hidden = false;
      emptyEl.hidden = true;
    } else {
      gridEl.innerHTML = '';
      gridEl.hidden = true;
      emptyEl.hidden = false;
      const emptyTitle = emptyEl.querySelector('h3');
      const emptyText = emptyEl.querySelector('p');
      if (emptyTitle) emptyTitle.textContent = hasFilter ? '没有找到相关资料' : '资料库还是空的';
      if (emptyText) {
        emptyText.textContent = hasFilter
          ? '换一个关键词，或者清除筛选条件再看看。'
          : '在 content/ 中添加 Markdown 笔记并重新构建，资料就会出现在这里。';
      }
      const clearBtn = emptyEl.querySelector('[data-action="clear-library-filters"]');
      if (clearBtn) clearBtn.hidden = !hasFilter;
    }
  }

  function updateLibraryHash() {
    const query =
      libraryState.subject === 'all'
        ? ''
        : `?subject=${encodeURIComponent(libraryState.subject)}`;
    try {
      window.history.replaceState(null, '', `#/library${query}`);
    } catch (error) {
      /* 忽略文件协议下可能出现的 replaceState 限制 */
    }
    updateMainNav({ name: 'library' });
  }

  function setLibrarySubject(subjectId) {
    libraryState.subject = subjectById.has(subjectId) ? subjectId : 'all';
    syncLibraryChips();
    updateLibraryHash();
    renderLibraryResults();
  }

  function clearLibraryFilters() {
    libraryState.subject = 'all';
    libraryState.query = '';
    const input = document.getElementById('library-search');
    if (input) input.value = '';
    const clear = document.getElementById('library-search-clear');
    if (clear) clear.hidden = true;
    syncLibraryChips();
    updateLibraryHash();
    renderLibraryResults();
  }

  function renderLibrary(params) {
    const requested = params.get('subject') || 'all';
    libraryState = {
      subject: subjectById.has(requested) ? requested : 'all',
      query: ''
    };
    els.topbarTitle.textContent = '资料库';
    setDocumentTitle('资料库');
    const chips = [
      `<button class="filter-chip" type="button" data-filter-subject="all" aria-pressed="false">全部 <span class="chip-count">${allNotes.length}</span></button>`,
      ...subjects.map(
        (subject) => `
          <button class="filter-chip" type="button" data-filter-subject="${escapeHtml(subject.id)}" aria-pressed="false" style="--subject-color:${subject.color}">
            <span class="subject-pill-dot" aria-hidden="true"></span>${escapeHtml(subject.name)}
            <span class="chip-count">${subject.notes.length}</span>
          </button>`
      )
    ].join('');
    els.view.innerHTML = `
      <div class="page page-library">
        <header class="page-heading">
          <p class="eyebrow">Library</p>
          <h1>资料库</h1>
          <p>按学科整理，用关键词定位。每一份资料都可以标记复习状态、收藏，或打印出来慢慢看。</p>
        </header>
        <div class="library-toolbar">
          <div class="filter-chips" role="group" aria-label="按学科筛选">${chips}</div>
          <div class="library-search">
            ${icon('search', 16)}
            <input id="library-search" type="search" placeholder="筛选标题、标签或正文…" value="" autocomplete="off" aria-label="在资料库中筛选" />
            <button class="library-search-clear" id="library-search-clear" type="button" data-action="clear-library-search" aria-label="清空筛选关键词" hidden>${icon('x', 14)}</button>
          </div>
        </div>
        <div class="results-meta">
          <span id="library-count" aria-live="polite"></span>
          <span>按最近更新排序</span>
        </div>
        <div class="notes-grid" id="library-grid"></div>
        <div class="empty-state" id="library-empty" hidden>
          <span class="empty-icon">${icon('search', 26)}</span>
          <h3>没有找到相关资料</h3>
          <p>换一个关键词，或者清除筛选条件再看看。</p>
          <button class="btn btn-outline" type="button" data-action="clear-library-filters">清除筛选条件</button>
        </div>
      </div>`;
    syncLibraryChips();
    renderLibraryResults();
    updateMainNav({ name: 'library' });
  }

  /* =====================================================================
   * 7. 阅读器
   * ===================================================================== */
  function noteFavoriteButtonHtml(note) {
    const active = isFavorite(note.id);
    return `<button class="btn btn-sm btn-soft note-favorite-btn${active ? ' is-active' : ''}" type="button" data-action="toggle-favorite" data-note-id="${escapeHtml(note.id)}" aria-pressed="${active}" title="${active ? '取消收藏' : '收藏这篇资料'}">${icon('star', 15)} ${active ? '已收藏' : '收藏'}</button>`;
  }

  function noteReviewedButtonHtml(note) {
    const active = isReviewed(note.id);
    return `<button class="btn btn-sm note-reviewed-btn ${active ? 'btn-success' : 'btn-outline'}" type="button" data-action="toggle-reviewed" data-note-id="${escapeHtml(note.id)}" aria-pressed="${active}" title="${active ? '点击取消已复习标记' : '标记为已复习'}">${icon(active ? 'check-circle' : 'check', 15)} ${active ? '已复习' : '标记为已复习'}</button>`;
  }

  function reviewCtaHtml(note) {
    const done = isReviewed(note.id);
    return `
      <div class="review-cta${done ? ' done' : ''}" id="review-cta">
        <div class="review-cta-main">
          <span class="review-cta-icon" aria-hidden="true">${icon(done ? 'check' : 'book-open', 20)}</span>
          <div>
            <strong>${done ? '这篇资料已经复习过了' : '读完了吗？'}</strong>
            <p>${done ? '隔一段时间再回来看一遍，印象会更深。' : '确认理解了主要内容后，标记为已复习，方便后续追踪进度。'}</p>
          </div>
        </div>
        <button class="btn btn-outline" type="button" data-action="toggle-reviewed" data-note-id="${escapeHtml(note.id)}">${done ? '取消已复习标记' : '标记为已复习'} ${done ? '' : icon('arrow-right', 15)}</button>
      </div>`;
  }

  function pagerHtml(note) {
    const index = allNotes.findIndex((item) => item.id === note.id);
    const previous = index > 0 ? allNotes[index - 1] : null;
    const next = index >= 0 && index < allNotes.length - 1 ? allNotes[index + 1] : null;
    if (!previous && !next) return '';
    return `
      <nav class="note-pager" aria-label="前后资料">
        ${
          previous
            ? `<a class="pager-link prev" href="#/note/${encodeURI(previous.id)}">${icon('arrow-left', 18)}<span class="pager-copy"><small>上一篇</small><strong>${escapeHtml(previous.title)}</strong></span></a>`
            : '<span></span>'
        }
        ${
          next
            ? `<a class="pager-link next" href="#/note/${encodeURI(next.id)}"><span class="pager-copy"><small>下一篇</small><strong>${escapeHtml(next.title)}</strong></span>${icon('arrow-right', 18)}</a>`
            : ''
        }
      </nav>`;
  }

  function tocHtml(headings) {
    if (headings.length < 2) return '';
    const links = headings
      .map(
        (heading) =>
          `<a class="toc-link level-${heading.level}" href="#${heading.id}" data-toc-target="${heading.id}">${escapeHtml(heading.text)}</a>`
      )
      .join('');
    return `
      <aside class="note-toc" aria-label="本页目录">
        <div class="toc-card">
          <div class="toc-title">${icon('list', 13)} 本页目录</div>
          <nav class="toc-nav">${links}</nav>
        </div>
      </aside>`;
  }

  function setupReadingProgress() {
    const bar = els.readingBar;
    const tocLinks = Array.from(els.view.querySelectorAll('.toc-link'));
    const headingEls = tocLinks
      .map((link) => document.getElementById(link.dataset.tocTarget))
      .filter(Boolean);
    let ticking = false;
    const update = () => {
      ticking = false;
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, scrollTop / maxScroll));
      if (bar) {
        bar.style.transform = `scaleX(${scrollTop > 4 ? Math.max(0.02, progress) : 0})`;
        bar.classList.toggle('visible', scrollTop > 4);
      }
      if (!headingEls.length) return;
      let activeId = '';
      for (const heading of headingEls) {
        if (heading.getBoundingClientRect().top <= 150) activeId = heading.id;
        else break;
      }
      if (!activeId) activeId = headingEls[0].id;
      tocLinks.forEach((link) => {
        link.classList.toggle('active', link.dataset.tocTarget === activeId);
      });
    };
    readingUpdate = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };
    update();
  }

  function cleanupReading() {
    readingUpdate = null;
    if (els.readingBar) {
      els.readingBar.classList.remove('visible');
      els.readingBar.style.transform = 'scaleX(0)';
    }
  }

  function mountNote(note, rendered, token) {
    const subject = note.subject;
    const headings = rendered.headings;
    const hasToc = headings.length >= 2;
    const tags = note.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join('');
    const editUrl = getEditUrl(note);
    const editButton = editUrl
      ? `<a class="icon-btn bordered" href="${editUrl}" target="_blank" rel="noopener noreferrer" title="在 GitHub 上编辑这篇资料" aria-label="在 GitHub 上编辑这篇资料">${icon('edit', 17)}</a>`
      : '';
    els.topbarTitle.textContent = subject.name;
    setDocumentTitle(note.title);
    els.view.innerHTML = `
      <div class="page note-page">
        <div class="note-layout${hasToc ? '' : ' no-toc'}">
          <article class="note-article">
            <nav class="breadcrumbs" aria-label="面包屑导航">
              <a href="#/library">资料库</a>
              <span class="crumb-sep" aria-hidden="true">/</span>
              <a href="#/library?subject=${encodeURIComponent(subject.id)}">${escapeHtml(subject.name)}</a>
              <span class="crumb-sep" aria-hidden="true">/</span>
              <span class="crumb-current" aria-current="page">${escapeHtml(note.title)}</span>
            </nav>
            <header class="note-header">
              <div class="note-kicker">
                <span class="subject-pill" style="--subject-color:${subject.color}"><span class="subject-pill-dot" aria-hidden="true"></span>${escapeHtml(subject.name)}</span>
                <span class="note-date">${icon('calendar', 13)} 更新于 ${formatDateCN(note.updated)}</span>
              </div>
              <h1 class="note-title">${escapeHtml(note.title)}</h1>
              ${note.description ? `<p class="note-description">${escapeHtml(note.description)}</p>` : ''}
              <div class="note-meta-line">
                <span>${icon('clock', 14)} 约 ${note.readingMinutes} 分钟</span>
                ${note.date ? `<span>${icon('book-open', 14)} 创建于 ${formatDateCN(note.date)}</span>` : ''}
                ${tags ? `<span class="tag-row">${tags}</span>` : ''}
              </div>
              <div class="note-actions">
                ${noteFavoriteButtonHtml(note)}
                ${noteReviewedButtonHtml(note)}
                <button class="icon-btn bordered" type="button" data-action="print" aria-label="打印这篇资料" title="打印这篇资料">${icon('print', 17)}</button>
                <button class="icon-btn bordered" type="button" data-action="copy-link" aria-label="复制这篇资料的链接" title="复制这篇资料的链接">${icon('link', 17)}</button>
                ${editButton}
              </div>
            </header>
            <div class="note-body" id="note-body">${rendered.html}</div>
            ${reviewCtaHtml(note)}
            ${pagerHtml(note)}
          </article>
          ${hasToc ? tocHtml(headings) : ''}
        </div>
      </div>`;
    if (els.view.querySelector('.note-article')) setupReadingProgress();
    updateMainNav({ name: 'note', id: note.id });
    typesetNoteMath(token);
  }

  async function renderNotePage(route, token) {
    const note = noteById.get(route.id);
    if (!note) {
      renderNotFound('没有找到这篇资料', '它可能已经被移动、重命名，或者链接输入有误。');
      return;
    }
    els.topbarTitle.textContent = note.subject.name;
    setDocumentTitle(note.title);
    updateMainNav({ name: 'note', id: note.id });
    els.view.innerHTML = `
      <div class="page note-page">
        <div class="note-loading" role="status">
          <span class="spinner" aria-hidden="true"></span>
          <span>正在展开笔记…</span>
        </div>
      </div>`;
    try {
      const response = await fetch(`./content/${encodePath(note.file)}`, { cache: 'no-cache' });
      if (!response.ok) throw new Error(`请求失败（${response.status}）`);
      const raw = await response.text();
      if (token !== renderToken) return;
      const current = parseRoute();
      if (current.name !== 'note' || current.id !== note.id) return;
      const rendered = renderMarkdown(raw, note);
      recordVisit(note.id);
      mountNote(note, rendered, token);
    } catch (error) {
      if (token !== renderToken) return;
      console.error('笔记加载失败：', error);
      els.view.innerHTML = `
        <div class="notfound">
          <div class="notfound-code">!</div>
          <h1>这篇资料暂时打不开</h1>
          <p>可能是本地预览服务没有运行，或者对应 Markdown 文件没有复制到构建目录。请检查 <code>content/${escapeHtml(note.file)}</code> 是否存在。</p>
          <div class="notfound-actions">
            <button class="btn btn-primary" type="button" data-action="retry-note">${icon('refresh', 16)} 重试</button>
            <a class="btn btn-ghost" href="#/library">返回资料库</a>
          </div>
        </div>`;
    }
  }

  function syncNoteActions(noteId) {
    const note = noteById.get(noteId);
    if (!note) return;
    const favoriteActive = isFavorite(noteId);
    const favoriteButton = els.view.querySelector('.note-favorite-btn');
    if (favoriteButton) {
      favoriteButton.classList.toggle('is-active', favoriteActive);
      favoriteButton.setAttribute('aria-pressed', String(favoriteActive));
      favoriteButton.title = favoriteActive ? '取消收藏' : '收藏这篇资料';
      favoriteButton.innerHTML = `${icon('star', 15)} ${favoriteActive ? '已收藏' : '收藏'}`;
    }
    const reviewedActive = isReviewed(noteId);
    const reviewedButton = els.view.querySelector('.note-reviewed-btn');
    if (reviewedButton) {
      reviewedButton.classList.toggle('btn-success', reviewedActive);
      reviewedButton.classList.toggle('btn-outline', !reviewedActive);
      reviewedButton.setAttribute('aria-pressed', String(reviewedActive));
      reviewedButton.title = reviewedActive ? '点击取消已复习标记' : '标记为已复习';
      reviewedButton.innerHTML = `${icon(reviewedActive ? 'check-circle' : 'check', 15)} ${reviewedActive ? '已复习' : '标记为已复习'}`;
    }
    const cta = document.getElementById('review-cta');
    if (cta) cta.outerHTML = reviewCtaHtml(note);
  }

  function syncTaskProgress(noteId) {
    const inputs = Array.from(els.view.querySelectorAll('.task-list input[type="checkbox"]')).filter(
      (input) => input.dataset.noteId === noteId
    );
    inputs.forEach((input) => {
      const item = input.closest('li');
      if (item) item.classList.toggle('task-done', input.checked);
    });
    els.view.querySelectorAll('.task-progress').forEach((progress) => {
      const list = progress.nextElementSibling;
      if (!list || !list.classList.contains('task-list')) return;
      const listInputs = Array.from(list.querySelectorAll('input[type="checkbox"]')).filter(
        (input) => input.dataset.noteId === noteId
      );
      if (!listInputs.length) return;
      const done = listInputs.filter((input) => input.checked).length;
      const counter = progress.querySelector('.task-progress-count');
      if (counter) {
        counter.innerHTML = `已掌握 <strong>${done}</strong> / ${listInputs.length}`;
      }
    });
  }

  /* =====================================================================
   * 8. 复习进度
   * ===================================================================== */
  function activityLevel(count) {
    if (!count) return 0;
    if (count === 1) return 1;
    if (count === 2) return 2;
    if (count <= 4) return 3;
    return 4;
  }

  function heatmapHtml() {
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const todayKey = dateKey(today);
    const mondayOffset = (today.getDay() + 6) % 7;
    const start = new Date(today);
    start.setDate(today.getDate() - mondayOffset - 11 * 7);
    start.setHours(12, 0, 0, 0);
    const cells = [];
    for (let index = 0; index < 84; index += 1) {
      const day = new Date(start);
      day.setDate(start.getDate() + index);
      const key = dateKey(day);
      const future = day > today;
      const count = activityFor(key).length;
      const label = future
        ? `${formatDateCN(key)}（尚未到来）`
        : count
          ? `${formatDateCN(key)}：学习了 ${count} 份资料`
          : `${formatDateCN(key)}：暂无学习记录`;
      cells.push(
        `<span class="heat-cell${future ? ' is-future' : ''}${key === todayKey ? ' is-today' : ''}" data-level="${future ? 0 : activityLevel(count)}" role="img" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}"></span>`
      );
    }
    const weekdays = ['一', '', '三', '', '五', '', '日']
      .map((label) => `<span>${label}</span>`)
      .join('');
    const legend = [0, 1, 2, 3, 4]
      .map((level) => `<span class="heat-cell" data-level="${level}" aria-hidden="true"></span>`)
      .join('');
    return `
      <div class="heatmap-scroll">
        <div class="heatmap-layout" role="group" aria-label="过去 12 周每日学习记录">
          <div class="heatmap-weekdays" aria-hidden="true">${weekdays}</div>
          <div class="heatmap-grid">${cells.join('')}</div>
        </div>
      </div>
      <div class="heatmap-legend">
        <span class="activity-range">${formatMonthDay(start)} — ${formatMonthDay(today)}</span>
        <span class="legend-scale">少 ${legend} 多</span>
      </div>`;
  }

  function progressTabCounts() {
    const reviewed = allNotes.filter((note) => isReviewed(note.id)).length;
    const favorites = allNotes.filter((note) => isFavorite(note.id)).length;
    return {
      all: allNotes.length,
      pending: allNotes.length - reviewed,
      reviewed,
      favorites
    };
  }

  function progressNotesFor(filter) {
    if (filter === 'pending') return allNotes.filter((note) => !isReviewed(note.id));
    if (filter === 'reviewed') {
      return allNotes
        .filter((note) => isReviewed(note.id))
        .sort((a, b) => Number(state.reviewed[b.id] || 0) - Number(state.reviewed[a.id] || 0));
    }
    if (filter === 'favorites') {
      return allNotes
        .filter((note) => isFavorite(note.id))
        .sort((a, b) => Number(state.favorites[b.id] || 0) - Number(state.favorites[a.id] || 0));
    }
    return allNotes.slice();
  }

  function progressRowHtml(note) {
    const reviewed = isReviewed(note.id);
    const favorite = isFavorite(note.id);
    const reviewedDate = reviewed
      ? formatDateShort(dateKey(new Date(Number(state.reviewed[note.id]) || Date.now())))
      : '';
    return `
      <div class="progress-row${reviewed ? ' is-reviewed' : ''}">
        <button class="review-toggle" type="button" data-action="toggle-reviewed" data-note-id="${escapeHtml(note.id)}" aria-pressed="${reviewed}" aria-label="${reviewed ? '取消已复习' : '标记为已复习'}：${escapeHtml(note.title)}" title="${reviewed ? '取消已复习' : '标记为已复习'}">${icon('check', 15)}</button>
        <a class="progress-row-main" href="#/note/${encodeURI(note.id)}">
          <span class="progress-row-top">
            <span class="subject-pill" style="--subject-color:${note.subject.color}"><span class="subject-pill-dot" aria-hidden="true"></span>${escapeHtml(note.subject.name)}</span>
            <span class="progress-row-title">${escapeHtml(note.title)}</span>
          </span>
          <span class="progress-row-meta">
            <span>${icon('clock', 13)} ${note.readingMinutes} 分钟</span>
            <span>${icon('calendar', 13)} 更新于 ${formatDateShort(note.updated)}</span>
            ${reviewed ? `<span>${icon('check-circle', 13)} ${reviewedDate} 标记复习</span>` : ''}
          </span>
        </a>
        <button class="icon-btn favorite-toggle${favorite ? ' is-active' : ''}" type="button" data-action="toggle-favorite" data-note-id="${escapeHtml(note.id)}" aria-pressed="${favorite}" aria-label="${favorite ? '取消收藏' : '收藏'}：${escapeHtml(note.title)}" title="${favorite ? '取消收藏' : '收藏'}">${icon('star', 18)}</button>
      </div>`;
  }

  function progressEmptyText(filter) {
    if (filter === 'pending') return '所有资料都已复习，太棒了！可以点开收藏的内容再巩固一遍。';
    if (filter === 'reviewed') return '还没有标记已复习的资料。读完一篇后，在文末点一下「标记为已复习」吧。';
    if (filter === 'favorites') return '还没有收藏资料。在阅读页面点「收藏」，就可以在这里快速找到它。';
    return '还没有资料，先去 content/ 里添加一些笔记吧。';
  }

  function renderProgressListOnly() {
    const listEl = document.getElementById('progress-list');
    if (!listEl) return;
    const list = progressNotesFor(progressFilter);
    listEl.innerHTML = list.length
      ? list.map(progressRowHtml).join('')
      : `<div class="progress-empty">${progressEmptyText(progressFilter)}</div>`;
    els.view.querySelectorAll('[data-progress-filter]').forEach((tab) => {
      const active = tab.dataset.progressFilter === progressFilter;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
  }

  function renderProgress({ keepScroll = false } = {}) {
    const scroll = keepScroll ? window.scrollY : 0;
    const stats = getStats();
    const reviewedPercent = stats.total ? Math.round((stats.reviewedCount / stats.total) * 100) : 0;
    const goal = Math.min(10, Math.max(1, Math.round(Number(CONFIG.dailyGoal) || 3)));
    const remaining = Math.max(0, goal - stats.todayCount);
    const counts = progressTabCounts();
    const tabs = [
      ['all', '全部', counts.all],
      ['pending', '待复习', counts.pending],
      ['reviewed', '已复习', counts.reviewed],
      ['favorites', '收藏', counts.favorites]
    ]
      .map(
        ([key, label, count]) =>
          `<button class="filter-tab" type="button" role="tab" data-progress-filter="${key}" aria-selected="false" tabindex="-1">${label}<span class="tab-count">${count}</span></button>`
      )
      .join('');
    const list = progressNotesFor(progressFilter);
    els.topbarTitle.textContent = '复习进度';
    setDocumentTitle('复习进度');
    els.view.innerHTML = `
      <div class="page page-progress">
        <header class="page-heading">
          <p class="eyebrow">Progress</p>
          <h1>复习进度</h1>
          <p>看见自己走过的路。打开资料、勾选掌握清单或标记已复习，都会留下学习足迹。</p>
        </header>
        <div class="progress-summary">
          <div class="stat-card" style="--stat-color:var(--success)">
            <div class="stat-card-top"><span>已复习</span><span class="stat-icon">${icon('check-circle', 18)}</span></div>
            <div class="stat-value">${stats.reviewedCount}<small>/ ${stats.total} 篇</small></div>
            <div class="stat-hint">完成率 ${reviewedPercent}%，${stats.reviewedCount === stats.total && stats.total > 0 ? '全部完成' : `还剩 ${stats.total - stats.reviewedCount} 篇`}</div>
          </div>
          <div class="stat-card" style="--stat-color:#d8a756">
            <div class="stat-card-top"><span>连续学习</span><span class="stat-icon">${icon('flame', 18)}</span></div>
            <div class="stat-value">${stats.streak}<small>天</small></div>
            <div class="stat-hint">${stats.streak > 0 ? '保持节奏，今天也来读一篇' : '打开一篇资料，开始今天的复习'}</div>
          </div>
          <div class="stat-card" style="--stat-color:var(--accent)">
            <div class="stat-card-top"><span>今日已学</span><span class="stat-icon">${icon('calendar', 18)}</span></div>
            <div class="stat-value">${stats.todayCount}<small>/ ${goal} 篇</small></div>
            <div class="stat-hint">${remaining > 0 ? `再学 ${remaining} 篇即可达成今日目标` : '今日目标已达成'}</div>
          </div>
          <div class="stat-card" style="--stat-color:#6f77c5">
            <div class="stat-card-top"><span>收藏资料</span><span class="stat-icon">${icon('star', 18)}</span></div>
            <div class="stat-value">${stats.favoriteCount}<small>篇</small></div>
            <div class="stat-hint">${stats.tasksTotal > 0 ? `掌握清单已完成 ${stats.tasksDone} / ${stats.tasksTotal} 项` : '收藏需要重点回顾的内容'}</div>
          </div>
        </div>

        <section class="panel activity-panel" aria-labelledby="activity-heading">
          <div class="panel-head">
            <div>
              <h2 id="activity-heading">学习足迹</h2>
              <p>过去 12 周，每天学过的资料篇数。颜色越深，说明那天翻开的资料越多。</p>
            </div>
            <span class="activity-range">${icon('sparkles', 14)} 已连续学习 ${stats.streak} 天</span>
          </div>
          ${heatmapHtml()}
        </section>

        <section class="panel progress-list-panel" aria-labelledby="all-notes-heading">
          <div class="panel-head">
            <div>
              <h2 id="all-notes-heading">按资料查看</h2>
              <p>点击左侧圆圈标记已复习，点击星标收藏重点资料。</p>
            </div>
            <div class="filter-tabs" role="tablist" aria-label="筛选复习状态">${tabs}</div>
          </div>
          <div class="progress-list" id="progress-list" role="tabpanel">
            ${list.length ? list.map(progressRowHtml).join('') : `<div class="progress-empty">${progressEmptyText(progressFilter)}</div>`}
          </div>
          <div class="progress-footer">
            <span>学习进度仅保存在当前浏览器的本地存储中，不会上传到 GitHub，也不会自动同步到其他设备。</span>
            <button class="reset-btn" type="button" data-action="reset-progress">${icon('rotate', 14)} 清空学习记录</button>
          </div>
        </section>
      </div>`;
    renderProgressListOnly();
    updateMainNav({ name: 'progress' });
    window.scrollTo(0, scroll);
  }

  function refreshProgressWithFocus(action, noteId) {
    const scroll = window.scrollY;
    renderProgress({ keepScroll: true });
    window.scrollTo(0, scroll);
    const target = Array.from(els.view.querySelectorAll('[data-action]')).find(
      (el) => el.dataset.action === action && el.dataset.noteId === noteId
    );
    if (target) {
      target.focus({ preventScroll: true });
    } else {
      const tab = Array.from(els.view.querySelectorAll('[data-progress-filter]')).find(
        (el) => el.dataset.progressFilter === progressFilter
      );
      if (tab) tab.focus({ preventScroll: true });
    }
  }

  /* =====================================================================
   * 9. 搜索面板
   * ===================================================================== */
  function highlightText(text, terms) {
    const raw = String(text || '');
    if (!terms.length) return escapeHtml(raw);
    const expression = new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'gi');
    return raw
      .split(expression)
      .map((part, index) => (index % 2 === 1 ? `<mark>${escapeHtml(part)}</mark>` : escapeHtml(part)))
      .join('');
  }

  function searchNotes(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) {
      return allNotes
        .slice()
        .sort((a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title, 'zh-CN'))
        .slice(0, 8);
    }
    const terms = q.split(/\s+/).filter(Boolean);
    const scored = [];
    for (const note of allNotes) {
      const title = note.title.toLowerCase();
      const description = (note.description || '').toLowerCase();
      const subjectText = `${note.subject.name} ${note.subject.shortName || ''}`.toLowerCase();
      const tagText = note.tags.join(' ').toLowerCase();
      const body = (note.searchText || '').toLowerCase();
      const haystack = `${title} ${description} ${subjectText} ${tagText} ${body}`;
      if (!terms.every((term) => haystack.includes(term))) continue;
      let score = title.includes(q) ? 10 : 0;
      for (const term of terms) {
        if (title.includes(term)) score += 8;
        if (subjectText.includes(term)) score += 5;
        if (tagText.includes(term)) score += 4;
        if (description.includes(term)) score += 3;
        if (body.includes(term)) score += 1;
      }
      scored.push({ note, score });
    }
    return scored
      .sort(
        (a, b) =>
          b.score - a.score ||
          b.note.updated.localeCompare(a.note.updated) ||
          a.note.title.localeCompare(b.note.title, 'zh-CN')
      )
      .slice(0, 20)
      .map((item) => item.note);
  }

  function renderSearchSelection() {
    if (!els.searchResults) return;
    els.searchResults.querySelectorAll('.search-result').forEach((button) => {
      const selected = Number(button.dataset.searchIndex) === searchState.index;
      button.setAttribute('aria-selected', String(selected));
    });
    if (searchState.index >= 0 && searchState.results.length) {
      els.searchInput.setAttribute('aria-activedescendant', `search-option-${searchState.index}`);
      const active = els.searchResults.querySelector('[aria-selected="true"]');
      if (active) active.scrollIntoView({ block: 'nearest' });
    } else {
      els.searchInput.removeAttribute('aria-activedescendant');
    }
  }

  function updateSearchResults(query) {
    const terms = String(query || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .sort((a, b) => b.length - a.length);
    searchState.results = searchNotes(query);
    searchState.index = searchState.results.length ? 0 : -1;
    const trimmed = String(query || '').trim();
    let html = `<div class="search-label">${trimmed ? '搜索结果' : '全部资料'}</div>`;
    if (!searchState.results.length) {
      html = `
        <div class="search-empty">
          <span class="search-empty-icon">${icon('search', 24)}</span>
          <strong>没有找到相关资料</strong>
          <span>换个关键词试试，例如「热成风」「环流」或「涡度」。</span>
        </div>`;
    } else {
      html += searchState.results
        .map((note, index) => {
          const tags = note.tags
            .slice(0, 2)
            .map((tag) => `<span>#${escapeHtml(tag)}</span>`)
            .join('');
          return `
            <button class="search-result" type="button" role="option" id="search-option-${index}" data-search-index="${index}" aria-selected="${index === 0 ? 'true' : 'false'}" style="--subject-color:${note.subject.color}">
              <span class="search-result-icon" aria-hidden="true">${escapeHtml(note.subject.symbol)}</span>
              <span class="search-result-body">
                <span class="search-result-title">${highlightText(note.title, terms)}</span>
                <span class="search-result-desc">${highlightText(note.description || '打开这份资料开始复习。', terms)}</span>
                <span class="search-result-meta">
                  <span class="meta-subject">${escapeHtml(note.subject.name)}</span>
                  <span>${note.readingMinutes} 分钟</span>
                  ${tags}
                </span>
              </span>
              <span class="search-result-enter" aria-hidden="true">${icon('arrow-up-right', 15)}</span>
            </button>`;
        })
        .join('');
    }
    els.searchResults.innerHTML = html;
    els.searchCount.textContent = trimmed
      ? `找到 ${searchState.results.length} 份资料`
      : `共 ${allNotes.length} 份资料`;
    renderSearchSelection();
  }

  function openSearch() {
    if (searchState.open) return;
    searchState.open = true;
    searchState.returnFocus = document.activeElement;
    els.searchOverlay.hidden = false;
    els.searchInput.value = '';
    els.searchInput.setAttribute('aria-expanded', 'true');
    updateSearchResults('');
    syncBodyLock();
    window.requestAnimationFrame(() => {
      if (searchState.open) els.searchOverlay.classList.add('is-open');
    });
    els.searchInput.focus();
  }

  function closeSearch(restoreFocus = true) {
    if (!searchState.open) return;
    searchState.open = false;
    els.searchOverlay.classList.remove('is-open');
    els.searchOverlay.hidden = true;
    els.searchInput.setAttribute('aria-expanded', 'false');
    els.searchInput.removeAttribute('aria-activedescendant');
    syncBodyLock();
    const target = searchState.returnFocus;
    searchState.returnFocus = null;
    if (restoreFocus && target && typeof target.focus === 'function') {
      target.focus({ preventScroll: true });
    }
  }

  function moveSearchSelection(delta) {
    if (!searchState.results.length) return;
    const total = searchState.results.length;
    searchState.index = (searchState.index + delta + total) % total;
    renderSearchSelection();
  }

  function chooseSearchResult(index = searchState.index) {
    const note = searchState.results[index];
    if (!note) return;
    const hash = `#/note/${encodeURI(note.id)}`;
    closeSearch(false);
    if (location.hash === hash) {
      handleRoute();
    } else {
      location.hash = hash;
    }
    window.scrollTo(0, 0);
  }

  /* =====================================================================
   * 10. 路由与页面渲染
   * ===================================================================== */
  function parseRoute() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [pathPart, queryPart = ''] = raw.split('?');
    const parts = pathPart
      .split('/')
      .filter(Boolean)
      .map((part) => {
        try {
          return decodeURIComponent(part);
        } catch (error) {
          return part;
        }
      });
    let params;
    try {
      params = new URLSearchParams(queryPart);
    } catch (error) {
      params = new URLSearchParams();
    }
    if (!parts.length || parts[0] === 'home') return { name: 'home', params };
    if (parts[0] === 'library') return { name: 'library', params };
    if (parts[0] === 'progress') return { name: 'progress', params };
    if (parts[0] === 'note' && parts.length >= 2) {
      return { name: 'note', id: parts.slice(1).join('/'), params };
    }
    return { name: 'notfound', params };
  }

  function renderNotFound(title, message) {
    els.topbarTitle.textContent = '未找到页面';
    setDocumentTitle('未找到页面');
    els.view.innerHTML = `
      <div class="notfound">
        <div class="notfound-code">404</div>
        <h1>${escapeHtml(title)}</h1>
        <p>${escapeHtml(message)}</p>
        <div class="notfound-actions">
          <a class="btn btn-primary" href="#/home">回到首页</a>
          <a class="btn btn-ghost" href="#/library">浏览资料库</a>
        </div>
      </div>`;
    updateMainNav({ name: 'notfound' });
  }

  async function handleRoute() {
    cleanupReading();
    closeSidebar();
    closeSearch(false);
    const token = ++renderToken;
    const route = parseRoute();
    if (route.name === 'note') {
      await renderNotePage(route, token);
      return;
    }
    window.scrollTo(0, 0);
    if (route.name === 'home') {
      renderHome();
    } else if (route.name === 'library') {
      renderLibrary(route.params);
    } else if (route.name === 'progress') {
      renderProgress();
    } else {
      renderNotFound('这一页好像走丢了', '你访问的地址不存在，或者页面已经被移动。不如回到首页，继续今天的复习。');
    }
  }

  /* =====================================================================
   * 11. 事件处理
   * ===================================================================== */
  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-1000px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    let succeeded = false;
    try {
      succeeded = document.execCommand('copy');
    } finally {
      textarea.remove();
    }
    if (!succeeded) throw new Error('copy failed');
  }

  function handleViewInput(event) {
    const target = event.target;
    if (target && target.id === 'library-search') {
      libraryState.query = target.value;
      const clearButton = document.getElementById('library-search-clear');
      if (clearButton) clearButton.hidden = !target.value;
      renderLibraryResults();
    }
  }

  function handleViewChange(event) {
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) return;
    if (target.matches('.task-list input[type="checkbox"]')) {
      const noteId = target.dataset.noteId;
      if (!noteId) return;
      const inputs = Array.from(els.view.querySelectorAll('.task-list input[type="checkbox"]')).filter(
        (input) => input.dataset.noteId === noteId
      );
      const values = inputs.map((input) => input.checked);
      state.tasks[noteId] = values;
      saveState();
      syncTaskProgress(noteId);
      if (target.checked && values.length && values.every(Boolean)) {
        showToast('掌握清单全部完成，可以标记为已复习啦');
      }
    }
  }

  function handleViewClick(event) {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const noteAnchor = target.closest('.note-body a');
    if (noteAnchor) {
      if (noteAnchor.dataset.anchor) {
        event.preventDefault();
        const heading = document.getElementById(noteAnchor.dataset.anchor);
        if (heading) {
          heading.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
        }
        return;
      }
      if (noteAnchor.dataset.unresolved) {
        event.preventDefault();
        showToast('没有找到链接指向的资料，请检查文件名或学科文件夹');
        return;
      }
    }

    const tocLink = target.closest('.toc-link');
    if (tocLink) {
      event.preventDefault();
      const heading = document.getElementById(tocLink.dataset.tocTarget);
      if (heading) {
        heading.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      }
      return;
    }

    const subjectChip = target.closest('[data-filter-subject]');
    if (subjectChip) {
      setLibrarySubject(subjectChip.dataset.filterSubject);
      return;
    }

    const progressTab = target.closest('[data-progress-filter]');
    if (progressTab) {
      progressFilter = progressTab.dataset.progressFilter || 'all';
      renderProgressListOnly();
      return;
    }

    const actionEl = target.closest('[data-action]');
    if (!actionEl || !els.view.contains(actionEl)) return;
    const action = actionEl.dataset.action;
    const noteId = actionEl.dataset.noteId;
    switch (action) {
      case 'shuffle-daily': {
        if (homePicks.length < 2) return;
        homePick = (homePick + 1) % homePicks.length;
        const current = document.getElementById('daily-card');
        if (current) current.outerHTML = dailyCardHtml(homePicks[homePick]);
        return;
      }
      case 'clear-library-search': {
        libraryState.query = '';
        const input = document.getElementById('library-search');
        if (input) {
          input.value = '';
          input.focus();
        }
        actionEl.hidden = true;
        renderLibraryResults();
        return;
      }
      case 'clear-library-filters': {
        clearLibraryFilters();
        return;
      }
      case 'toggle-favorite': {
        if (!noteId) return;
        toggleFavorite(noteId);
        if (els.view.querySelector('.note-favorite-btn')) syncNoteActions(noteId);
        else refreshProgressWithFocus('toggle-favorite', noteId);
        return;
      }
      case 'toggle-reviewed': {
        if (!noteId) return;
        toggleReviewed(noteId);
        if (els.view.querySelector('.note-reviewed-btn')) syncNoteActions(noteId);
        else refreshProgressWithFocus('toggle-reviewed', noteId);
        return;
      }
      case 'print': {
        window.print();
        return;
      }
      case 'copy-link': {
        copyText(location.href)
          .then(() => showToast('资料链接已复制'))
          .catch(() => showToast('复制失败，请手动复制地址栏链接'));
        return;
      }
      case 'copy-code': {
        const pre = actionEl.closest('pre');
        const code = pre ? pre.querySelector('code') : null;
        if (!code) return;
        copyText(code.textContent || '')
          .then(() => showToast('代码已复制'))
          .catch(() => showToast('复制失败，请手动选择代码'));
        return;
      }
      case 'retry-note': {
        handleRoute();
        return;
      }
      case 'reset-progress': {
        const confirmed = window.confirm(
          '确定要清空全部学习记录吗？包括已复习标记、收藏、掌握清单勾选和学习足迹，且无法撤销。'
        );
        if (!confirmed) return;
        state = defaultState();
        saveState();
        progressFilter = 'all';
        renderProgress();
        window.scrollTo(0, 0);
        showToast('学习记录已清空');
        return;
      }
      default:
        break;
    }
  }

  function handleSearchKeydown(event) {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (searchState.open) {
        els.searchInput.focus();
        els.searchInput.select();
      } else {
        openSearch();
      }
      return;
    }

    if (searchState.open) {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeSearch(true);
        return;
      }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        moveSearchSelection(event.key === 'ArrowDown' ? 1 : -1);
        els.searchInput.focus();
        return;
      }
      if (event.key === 'Enter') {
        if (document.activeElement === els.searchInput) {
          event.preventDefault();
          chooseSearchResult();
        }
        return;
      }
      if (event.key === 'Tab') {
        const focusables = Array.from(
          els.searchOverlay.querySelectorAll('input, button:not([disabled]), [href]')
        ).filter((element) => element.offsetParent !== null);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
      return;
    }

    if (event.key === 'Escape' && sidebarState.open) {
      closeSidebar(true);
    }
  }

  function bindEvents() {
    const skipLink = document.querySelector('[data-skip-link]');
    if (skipLink) {
      skipLink.addEventListener('click', (event) => {
        event.preventDefault();
        els.main.focus({ preventScroll: true });
        els.main.scrollIntoView({ block: 'start' });
      });
    }

    els.menuToggle.addEventListener('click', openSidebar);
    els.backdrop.addEventListener('click', () => closeSidebar());
    els.sidebarClose.addEventListener('click', () => closeSidebar(true));
    els.sidebar.addEventListener('click', (event) => {
      if (event.target instanceof Element && event.target.closest('a')) closeSidebar();
    });
    els.themeToggle.addEventListener('click', toggleTheme);
    els.searchTrigger.addEventListener('click', openSearch);
    els.backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    });

    els.searchOverlay.addEventListener('click', (event) => {
      if (event.target === els.searchOverlay) closeSearch(true);
    });
    els.searchResults.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target.closest('[data-search-index]') : null;
      if (target) chooseSearchResult(Number(target.dataset.searchIndex));
    });
    els.searchInput.addEventListener('input', () => updateSearchResults(els.searchInput.value));
    els.searchInput.addEventListener('keydown', (event) => {
      // 输入法正在组合中文时，回车用于确认候选词，不触发跳转。
      if (event.key === 'Enter' && event.isComposing) event.stopImmediatePropagation();
    });

    els.view.addEventListener('click', handleViewClick);
    els.view.addEventListener('input', handleViewInput);
    els.view.addEventListener('change', handleViewChange);
    els.view.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const target = event.target instanceof Element ? event.target.closest('[data-unresolved]') : null;
      if (!target) return;
      event.preventDefault();
      showToast('没有找到链接指向的资料，请检查文件名或学科文件夹');
    });

    document.addEventListener('keydown', handleSearchKeydown);
    window.addEventListener('hashchange', handleRoute);
    window.addEventListener('scroll', handleWindowScroll, { passive: true });

    const mobileQuery = window.matchMedia('(max-width: 960px)');
    const onBreakpointChange = (event) => {
      if (!event.matches) closeSidebar();
    };
    if (typeof mobileQuery.addEventListener === 'function') {
      mobileQuery.addEventListener('change', onBreakpointChange);
    } else if (typeof mobileQuery.addListener === 'function') {
      mobileQuery.addListener(onBreakpointChange);
    }
  }

  /* =====================================================================
   * 12. 启动
   * ===================================================================== */
  renderShell();
  bindEvents();
  handleRoute();
})();
