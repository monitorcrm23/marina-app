import { state, saveState, getCurrentDay, getTodayKey } from '../state/store.js';
import { DIARY_PROMPTS } from '../data/data.js';
import { formatDate, showToast } from '../utils/helpers.js';

/**
 * Рендер страницы дневника
 */
export function renderDiary() {
  renderDate();
  renderPrompt();
  renderDiaryInput();
  renderGratitudeInputs();
  renderDiaryEntries();
}

/**
 * Рендер даты
 */
function renderDate() {
  const today = new Date();
  const dateStr = today.toLocaleDateString('ru-RU', { 
    weekday: 'long', 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  });
  
  const dateEl = document.getElementById('diaryDate');
  if (dateEl) dateEl.textContent = dateStr;
}

/**
 * Рендер подсказки
 */
function renderPrompt() {
  const day = getCurrentDay();
  const prompt = DIARY_PROMPTS[(day - 1) % DIARY_PROMPTS.length];
  
  const promptEl = document.getElementById('diaryPrompt');
  if (promptEl) promptEl.textContent = prompt;
}

/**
 * Рендер поля ввода дневника
 */
function renderDiaryInput() {
  const todayKey = getTodayKey();
  const todayEntry = state.diaryEntries.find(e => e.date === todayKey);
  
  const inputEl = document.getElementById('diaryInput');
  if (inputEl) {
    inputEl.value = todayEntry ? todayEntry.text : '';
  }
}

/**
 * Рендер полей благодарности
 */
function renderGratitudeInputs() {
  const todayKey = getTodayKey();
  const todayGrat = state.gratitudes[todayKey];
  
  const inputs = [
    document.getElementById('gratitude1'),
    document.getElementById('gratitude2'),
    document.getElementById('gratitude3')
  ];
  
  if (todayGrat) {
    inputs.forEach((input, i) => {
      if (input) input.value = todayGrat[i] || '';
    });
  } else {
    inputs.forEach(input => {
      if (input) input.value = '';
    });
  }
}

/**
 * Рендер прошлых записей
 */
function renderDiaryEntries() {
  const container = document.getElementById('diaryEntries');
  if (!container) return;
  
  const sorted = [...state.diaryEntries].reverse().slice(0, 10);
  
  if (sorted.length === 0) {
    container.innerHTML = '';
    return;
  }
  
  let html = '<h3>Предыдущие записи</h3>';
  
  for (let i = 0; i < sorted.length; i++) {
    const entry = sorted[i];
    const d = new Date(entry.date);
    const dateLabel = d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
    const grat = state.gratitudes[entry.date];
    
    let gratHtml = '';
    if (grat) {
      const filtered = grat.filter(g => g);
      if (filtered.length > 0) {
        gratHtml = `<div class="diary-entry-gratitude">🌸 ${filtered.join(' • ')}</div>`;
      }
    }
    
    const preview = entry.text.substring(0, 200);
    const fullPreview = entry.text.length > 200 ? preview + '...' : preview;
    
    html += `
      <div class="diary-entry">
        <div class="diary-entry-date">${dateLabel}</div>
        <div class="diary-entry-text">${fullPreview}</div>
        ${gratHtml}
      </div>
    `;
  }
  
  container.innerHTML = html;
}

/**
 * Сохранить запись дневника
 */
export function saveDiary() {
  const inputEl = document.getElementById('diaryInput');
  const text = inputEl ? inputEl.value.trim() : '';
  
  if (!text) {
    showToast('Напишите хотя бы пару строк ✍️');
    return;
  }
  
  const todayKey = getTodayKey();
  const existingEntry = state.diaryEntries.find(e => e.date === todayKey);
  
  if (existingEntry) {
    existingEntry.text = text;
  } else {
    state.diaryEntries.push({ date: todayKey, text });
  }
  
  saveState();
  renderDiary();
  renderStats();
  showToast('Запись сохранена 📝');
}

/**
 * Сохранить благодарность
 */
export function saveGratitude() {
  const g1 = document.getElementById('gratitude1')?.value.trim() || '';
  const g2 = document.getElementById('gratitude2')?.value.trim() || '';
  const g3 = document.getElementById('gratitude3')?.value.trim() || '';
  
  if (!g1 && !g2 && !g3) {
    showToast('Напишите хотя бы одну вещь 🌸');
    return;
  }
  
  const todayKey = getTodayKey();
  state.gratitudes[todayKey] = [g1, g2, g3];
  
  saveState();
  renderDiary();
  showToast('Благодарность сохранена 🌸');
}

/**
 * Рендер статистики (экспорт из home.js)
 */
function renderStats() {
  const completedEl = document.getElementById('statCompleted');
  const diaryEl = document.getElementById('statDiary');
  
  if (completedEl) completedEl.textContent = state.completedTasks.length;
  if (diaryEl) diaryEl.textContent = state.diaryEntries.length;
}
