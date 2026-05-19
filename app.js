'use strict';

/* ========== SERVICE WORKER ========== */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

/* ========== STATE & STORAGE ========== */
const STORAGE_KEY = 'life-os-data';

function loadData() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch { return {}; }
}

function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

let appData = loadData();

function getData(key, def) {
  return appData[key] !== undefined ? appData[key] : def;
}

function setData(key, val) {
  appData[key] = val;
  saveData(appData);
}

/* ========== INSTALL PROMPT ========== */
let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  const banner = document.getElementById('install-banner');
  if (banner) banner.style.display = 'flex';
});

const installBtn = document.getElementById('install-btn');
if (installBtn) {
  installBtn.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      showToast('Life OS installed!');
      document.getElementById('install-banner').style.display = 'none';
    }
    deferredPrompt = null;
  });
}

/* ========== DATE & HEADER ========== */
const now = new Date();
const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
const headerDate = document.getElementById('header-date');
if (headerDate) headerDate.textContent = dateStr;

const todayTitle = document.getElementById('today-title');
const todaySub = document.getElementById('today-sub');
if (todayTitle) todayTitle.textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
if (todaySub) todaySub.textContent = now.toLocaleDateString('en-US', { year: 'numeric' }) + ' · Your daily plan';

/* ========== STREAK ========== */
function updateStreak() {
  const today = now.toDateString();
  const lastActive = getData('lastActive', null);
  let streak = getData('streak', 1);
  let bestStreak = getData('bestStreak', 1);

  if (lastActive !== today) {
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (lastActive === yesterday.toDateString()) {
      streak += 1;
    } else if (lastActive !== today) {
      streak = 1;
    }
    setData('lastActive', today);
    setData('streak', streak);
    if (streak > bestStreak) {
      setData('bestStreak', streak);
      bestStreak = streak;
    }
  }

  const badge = document.getElementById('streak-badge');
  if (badge) badge.textContent = streak === 1 ? 'Day 1' : streak + '-day streak';

  const streakStat = document.getElementById('streak-stat');
  if (streakStat) streakStat.textContent = streak;

  const bestEl = document.getElementById('best-streak');
  if (bestEl) bestEl.textContent = getData('bestStreak', 1);
}

updateStreak();

/* ========== PAGE NAVIGATION ========== */
function showPage(id, btn) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const page = document.getElementById('page-' + id);
  if (page) page.classList.add('active');
  if (btn) btn.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  setData('lastPage', id);
}

/* Restore last page */
const lastPage = getData('lastPage', 'today');
const navBtns = document.querySelectorAll('.nav-btn');
navBtns.forEach(btn => {
  const onclick = btn.getAttribute('onclick') || '';
  if (onclick.includes("'" + lastPage + "'")) {
    showPage(lastPage, btn);
  }
});

/* ========== CHECKBOXES ========== */
function toggleCheck(el) {
  el.classList.toggle('done');
  updateData();
  const sound = new AudioContext();
  if (el.classList.contains('done')) {
    const osc = sound.createOscillator();
    const gain = sound.createGain();
    osc.connect(gain); gain.connect(sound.destination);
    osc.frequency.value = 880; gain.gain.setValueAtTime(0.1, sound.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, sound.currentTime + 0.15);
    osc.start(); osc.stop(sound.currentTime + 0.15);
  }
}

function countMorning() {
  setTimeout(() => {
    const items = document.querySelectorAll('#morning-list .chk-item');
    const done = [...items].filter(i => i.classList.contains('done')).length;
    const el = document.getElementById('morning-count');
    if (el) el.textContent = done + '/' + items.length;
  }, 50);
}

/* ========== MOOD ========== */
function setMood(btn, label) {
  btn.closest('#mood-row').querySelectorAll('.mood-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  setData('mood_' + now.toDateString(), label);
  showToast('Mood saved: ' + label);
}

/* ========== HABIT GRID ========== */
const HABITS = [
  { name: 'Exercise',       color: '#1D9E75' },
  { name: 'Meditation',     color: '#534AB7' },
  { name: 'Read 15 min',    color: '#BA7517' },
  { name: 'Drink 2L water', color: '#185FA5' },
  { name: 'Log expenses',   color: '#D85A30' },
  { name: 'No phone 30min', color: '#D4537E' },
  { name: 'Sleep by 11pm',  color: '#1D9E75' },
  { name: 'Study/course',   color: '#534AB7' },
];

const weekStart = new Date(now);
weekStart.setDate(now.getDate() - now.getDay() + 1); // Monday

function buildHabitGrid() {
  const grid = document.getElementById('habit-grid');
  if (!grid) return;
  grid.innerHTML = '';

  HABITS.forEach((h, hi) => {
    const row = document.createElement('div');
    row.className = 'habit-row';

    const nameEl = document.createElement('div');
    nameEl.className = 'habit-name';
    nameEl.textContent = h.name;

    const dotsEl = document.createElement('div');
    dotsEl.className = 'habit-dots';

    for (let d = 0; d < 7; d++) {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + d);
      const key = 'habit_' + hi + '_' + date.toDateString();
      const done = getData(key, false);

      const dot = document.createElement('div');
      dot.className = 'habit-dot';
      if (done) { dot.style.background = h.color; dot.style.opacity = '0.9'; }

      dot.addEventListener('click', () => {
        const isDone = !getData(key, false);
        setData(key, isDone);
        dot.style.background = isDone ? h.color : '';
        dot.style.opacity = isDone ? '0.9' : '1';
        updateWeekPct();
      });

      dotsEl.appendChild(dot);
    }

    row.appendChild(nameEl);
    row.appendChild(dotsEl);
    grid.appendChild(row);
  });

  updateWeekPct();
}

function updateWeekPct() {
  let total = 0, done = 0;
  HABITS.forEach((h, hi) => {
    for (let d = 0; d < 7; d++) {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + d);
      total++;
      if (getData('habit_' + hi + '_' + date.toDateString(), false)) done++;
    }
  });
  const el = document.getElementById('week-pct');
  if (el) el.textContent = Math.round((done / total) * 100) + '%';
}

buildHabitGrid();

/* ========== JOURNAL ========== */
function saveJournal() {
  const input = document.getElementById('journal-input');
  if (!input || !input.value.trim()) { showToast('Write something first!'); return; }

  const text = input.value.trim();
  const key = 'journal_' + now.toISOString().split('T')[0];
  const entries = getData('journalEntries', []);
  entries.unshift({ date: now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }), text });
  if (entries.length > 100) entries.pop();
  setData('journalEntries', entries);

  renderJournal();
  input.value = '';
  showToast('Journal entry saved!');
}

function renderJournal() {
  const container = document.getElementById('journal-entries');
  if (!container) return;
  const entries = getData('journalEntries', []);
  if (!entries.length) return;

  container.innerHTML = '';
  entries.forEach(e => {
    const div = document.createElement('div');
    div.className = 'journal-entry';
    div.innerHTML = '<div class="journal-date">' + e.date + '</div><div class="journal-text">' + e.text.replace(/</g, '&lt;') + '</div>';
    container.appendChild(div);
  });
}

renderJournal();

/* ========== GOOGLE CALENDAR ========== */
function openGCal() {
  showToast('Opening Google Calendar...');
  setTimeout(() => { window.open('https://calendar.google.com/calendar/r/eventedit', '_blank'); }, 600);
}

/* ========== TOAST ========== */
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

/* ========== PERSIST CHECKBOX STATE ========== */
function updateData() {
  // Persist done states per day
  const key = 'checks_' + now.toDateString();
  const checks = [];
  document.querySelectorAll('.chk-item').forEach((el, i) => {
    checks.push(el.classList.contains('done'));
  });
  setData(key, checks);
}

function restoreChecks() {
  const key = 'checks_' + now.toDateString();
  const checks = getData(key, []);
  document.querySelectorAll('.chk-item').forEach((el, i) => {
    if (checks[i]) el.classList.add('done');
  });
  countMorning();
}

restoreChecks();

/* ========== HASH ROUTING (shortcuts) ========== */
function handleHash() {
  const hash = window.location.hash.replace('#', '');
  if (!hash) return;
  const validPages = ['today', 'roadmap', 'habits', 'finance', 'growth', 'journal'];
  if (validPages.includes(hash)) {
    navBtns.forEach(btn => {
      if ((btn.getAttribute('onclick') || '').includes("'" + hash + "'")) {
        showPage(hash, btn);
      }
    });
  }
}

window.addEventListener('hashchange', handleHash);
handleHash();
