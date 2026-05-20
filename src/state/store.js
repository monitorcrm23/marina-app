import { getOrCreateUserId, syncWithSupabase } from '../lib/supabase.js';

/**
 * @typedef {Object} AppState
 * @property {string} name
 * @property {string|null} startDate
 * @property {number[]} completedTasks
 * @property {Record<string, number>} moods
 * @property {Array<{date: string, text: string}>} diaryEntries
 * @property {Record<string, string[]>} gratitudes
 * @property {boolean} onboarded
 * @property {boolean} darkMode
 * @property {number|null} lastSyncedAt
 * @property {string|null} notificationsEnabled
 */

/** @type {AppState} */
const defaultState = {
  name: '',
  startDate: null,
  completedTasks: [],
  moods: {},
  diaryEntries: [],
  gratitudes: {},
  onboarded: false,
  darkMode: false,
  lastSyncedAt: null,
  notificationsEnabled: null
};

/** @type {AppState} */
export let state = { ...defaultState };

/**
 * Загрузить состояние из localStorage и Supabase
 */
export async function loadState() {
  try {
    // Сначала загружаем из localStorage
    const saved = localStorage.getItem('novyRitm');
    if (saved) {
      const parsed = JSON.parse(saved);
      for (const key in parsed) {
        if (Object.prototype.hasOwnProperty.call(parsed, key)) {
          state[key] = parsed[key];
        }
      }
    }
    
    // Затем синхронизируем с Supabase
    const userId = getOrCreateUserId();
    const syncedState = await syncWithSupabase(userId, state);
    
    // Обновляем состояние синхронизированными данными
    if (syncedState) {
      state = { ...state, ...syncedState };
      saveStateLocal();
    }
    
    // Применяем тёмную тему
    if (state.darkMode) {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  } catch (error) {
    console.error('Load state error:', error);
  }
}

/**
 * Сохранить состояние в localStorage и Supabase
 */
export async function saveState() {
  try {
    saveStateLocal();
    
    // Асинхронная синхронизация с Supabase (не блокируем UI)
    const userId = getOrCreateUserId();
    syncWithSupabase(userId, state).catch(console.error);
  } catch (error) {
    console.error('Save state error:', error);
  }
}

/**
 * Сохранить только в localStorage
 */
function saveStateLocal() {
  try {
    localStorage.setItem('novyRitm', JSON.stringify(state));
  } catch (error) {
    console.error('Local save error:', error);
  }
}

/**
 * Получить текущий день (1-30)
 * @returns {number}
 */
export function getCurrentDay() {
  if (!state.startDate) return 1;
  const start = new Date(state.startDate);
  const now = new Date();
  const diff = Math.floor((now - start) / 86400000) + 1;
  return Math.max(1, Math.min(30, diff));
}

/**
 * Получить ключ сегодняшней даты (YYYY-MM-DD)
 * @returns {string}
 */
export function getTodayKey() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Получить ID пользователя
 * @returns {string}
 */
export function getUserId() {
  return getOrCreateUserId();
}

/**
 * Сбросить состояние (для тестов)
 */
export function resetState() {
  state = { ...defaultState };
  localStorage.removeItem('novyRitm');
}
