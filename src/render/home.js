import { state, saveState, getCurrentDay, getTodayKey } from '../state/store.js';
import { TASKS, QUOTES, MOOD_EMOJIS, MOOD_COLORS } from '../data/data.js';
import { showToast } from '../utils/helpers.js';

/**
 * Обновить приветствие
 */
export function renderGreeting() {
  const hour = new Date().getHours();
  let greeting = 'Добрый вечер';
  if (hour < 12) greeting = 'Доброе утро';
  else if (hour < 17) greeting = 'Добрый день';
  
  const greetingEl = document.getElementById('greetingText');
  const greetingSubEl = document.getElementById('greetingName');
  
  if (greetingEl) greetingEl.textContent = `${greeting}, ${state.name}`;
  
  const dayNum = getCurrentDay();
  if (greetingSubEl) greetingSubEl.textContent = `День ${dayNum} из 30`;
}

/**
 * Обновить прогресс-бар
 */
export function renderProgress() {
  const pct = (state.completedTasks.length / 30) * 100;
  const bar = document.getElementById('progressBar');
  if (bar) bar.style.width = `${pct}%`;
}

/**
 * Обновить серию (streak)
 */
export function renderStreak() {
  let streak = 0;
  const today = new Date();
  
  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    if (state.moods[key]) {
      streak++;
    } else {
      if (i === 0) continue;
      break;
    }
  }
  
  const streakEl = document.getElementById('streakCount');
  const statStreakEl = document.getElementById('statStreak');
  
  if (streakEl) streakEl.textContent = streak;
  if (statStreakEl) statStreakEl.textContent = streak;
}

/**
 * Рендер цитаты дня
 */
export function renderQuote() {
  const day = getCurrentDay();
  const quote = QUOTES[(day - 1) % QUOTES.length];
  
  const quoteTextEl = document.getElementById('quoteText');
  const quoteAuthorEl = document.getElementById('quoteAuthor');
  
  if (quoteTextEl) quoteTextEl.textContent = quote.text;
  if (quoteAuthorEl) quoteAuthorEl.textContent = `— ${quote.author}`;
}

/**
 * Рендер задания на сегодня
 */
export function renderTodayTask() {
  const day = getCurrentDay();
  const task = TASKS.find(t => t.day === day);
  
  const titleEl = document.getElementById('todayTaskTitle');
  const previewEl = document.getElementById('todayTaskPreview');
  
  if (task) {
    if (titleEl) titleEl.textContent = task.title;
    if (previewEl) previewEl.textContent = task.preview;
  }
}

/**
 * Рендер списка заданий
 */
export function renderTasksList() {
  const container = document.getElementById('tasksList');
  if (!container) return;
  
  const currentDay = getCurrentDay();
  let html = '';
  let lastWeek = 0;

  for (let i = 0; i < TASKS.length; i++) {
    const task = TASKS[i];
    if (task.week !== lastWeek) {
      html += `<div class="week-header">${task.weekTitle}</div>`;
      lastWeek = task.week;
    }
    
    const isCompleted = state.completedTasks.includes(task.day);
    const isLocked = task.day > currentDay;
    const cls = isCompleted ? 'completed' : (isLocked ? 'locked' : '');
    
    html += `
      <div class="task-item ${cls}" data-task-day="${task.day}">
        <div class="task-check"></div>
        <div class="task-info">
          <div class="task-day">День ${task.day}</div>
          <div class="task-name">${task.title}</div>
        </div>
        <div class="task-arrow">${isLocked ? '🔒' : '›'}</div>
      </div>
    `;
  }
  
  container.innerHTML = html;
}

/**
 * Обновить UI настроения
 */
export function renderMoodUI() {
  const todayKey = getTodayKey();
  const todayMood = state.moods[todayKey];
  const btns = document.querySelectorAll('.mood-btn');
  
  btns.forEach(btn => {
    const mood = parseInt(btn.getAttribute('data-mood'));
    btn.classList.toggle('selected', mood === todayMood);
  });
}

/**
 * Выбрать настроение
 * @param {number} level
 */
export function selectMood(level) {
  const todayKey = getTodayKey();
  state.moods[todayKey] = level;
  saveState();
  renderMoodUI();
  renderStreak();
  renderMoodChart();
  showToast('Настроение сохранено ✨');
}

/**
 * Рендер графика настроения
 */
export function renderMoodChart() {
  const container = document.getElementById('moodChart');
  if (!container) return;
  
  const today = new Date();
  let html = '';
  
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    const mood = state.moods[key] || 0;
    const height = mood ? (mood / 5) * 100 : 4;
    const color = mood ? MOOD_COLORS[mood - 1] : '#E8E4DF';
    
    html += `
      <div class="mood-bar-wrapper">
        <div class="mood-bar" style="height:${height}%;background:${color};"></div>
        <div class="mood-bar-day">${d.getDate()}</div>
      </div>
    `;
  }
  
  container.innerHTML = html;
}

/**
 * Рендер календаря
 */
export function renderCalendar() {
  const container = document.getElementById('calendarGrid');
  if (!container) return;
  
  const currentDay = getCurrentDay();
  let html = '';
  
  for (let i = 1; i <= 30; i++) {
    const isCompleted = state.completedTasks.includes(i);
    const isToday = i === currentDay;
    const cls = isCompleted ? 'done' : (isToday ? 'today' : '');
    html += `<div class="calendar-cell ${cls}">${i}</div>`;
  }
  
  container.innerHTML = html;
}

/**
 * Рендер статистики
 */
export function renderStats() {
  const completedEl = document.getElementById('statCompleted');
  const diaryEl = document.getElementById('statDiary');
  const moodEl = document.getElementById('statMood');
  
  if (completedEl) completedEl.textContent = state.completedTasks.length;
  if (diaryEl) diaryEl.textContent = state.diaryEntries.length;
  
  if (moodEl) {
    const moodValues = Object.values(state.moods);
    if (moodValues.length > 0) {
      const avg = moodValues.reduce((a, b) => a + b, 0) / moodValues.length;
      const idx = Math.round(avg) - 1;
      moodEl.textContent = MOOD_EMOJIS[Math.max(0, Math.min(4, idx))];
    } else {
      moodEl.textContent = '—';
    }
  }
}
