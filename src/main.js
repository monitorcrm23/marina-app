import './styles/main.css';

import { state, loadState, saveState, getCurrentDay, getTodayKey } from './state/store.js';
import { TASKS } from './data/data.js';
import { showToast, getGreeting } from './utils/helpers.js';

import {
  renderGreeting,
  renderProgress,
  renderStreak,
  renderQuote,
  renderTodayTask,
  renderTasksList,
  renderMoodUI,
  renderMoodChart,
  renderCalendar,
  renderStats,
  selectMood
} from './render/home.js';

import { renderDiary, saveDiary, saveGratitude } from './render/diary.js';
import { initBreathing } from './render/breathing.js';
import { initTabs, switchTab, renderTabIcons } from './components/TabBar.js';
import { openTaskModal, closeTaskModal, bindTaskModalEvents } from './components/Modal.js';
import { initSettings, renderSettings, sendNotification } from './components/Settings.js';
import { initAuth } from './components/Auth.js';

/**
 * Инициализация приложения
 */
async function init() {
  // Загрузить состояние
  await loadState();
  
  // Проверить онбординг
  if (!state.onboarded) {
    showOnboarding();
  } else {
    renderAll();
  }
  
  // Инициализировать компоненты
  initTabs();
  initBreathing();
  initSettings();
  initAuth();
  bindTaskModalEvents();
  bindEvents();
  
  // Проверить уведомления для сегодняшнего дня
  checkDailyNotification();
}

/**
 * Рендер всех компонентов
 */
function renderAll() {
  renderGreeting();
  renderProgress();
  renderStreak();
  renderQuote();
  renderTodayTask();
  renderTasksList();
  renderMoodUI();
  renderDiary();
  renderStats();
  renderMoodChart();
  renderCalendar();
  renderSettings();
  renderTabIcons();
}

/**
 * Показать онбординг
 */
function showOnboarding() {
  const overlay = document.getElementById('onboarding');
  if (overlay) {
    overlay.classList.add('active');
  }
}

/**
 * Привязать события
 */
function bindEvents() {
  // Онбординг
  const onboardingBtn = document.getElementById('onboardingBtn');
  if (onboardingBtn) {
    onboardingBtn.addEventListener('click', handleOnboarding);
  }
  
  const nameInput = document.getElementById('nameInput');
  if (nameInput) {
    nameInput.addEventListener('input', function() {
      this.style.borderColor = 'var(--border)';
    });
    
    nameInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter') {
        handleOnboarding();
      }
    });
  }
  
  // Сохранение дневника
  const saveDiaryBtn = document.getElementById('saveDiaryBtn');
  if (saveDiaryBtn) {
    saveDiaryBtn.addEventListener('click', saveDiary);
  }
  
  // Сохранение благодарности
  const saveGratitudeBtn = document.getElementById('saveGratitudeBtn');
  if (saveGratitudeBtn) {
    saveGratitudeBtn.addEventListener('click', saveGratitude);
  }
  
  // Настроение
  document.querySelectorAll('.mood-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      const level = parseInt(this.getAttribute('data-mood'));
      selectMood(level);
    });
  });
  
  // Клавиша Escape для закрытия модального окна
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeTaskModal();
    }
  });
}

/**
 * Обработать завершение онбординга
 */
function handleOnboarding() {
  const nameInput = document.getElementById('nameInput');
  if (!nameInput) return;
  
  const name = nameInput.value.trim();
  
  if (!name) {
    nameInput.style.borderColor = '#E74C3C';
    return;
  }
  
  state.name = name;
  state.startDate = getTodayKey();
  state.onboarded = true;
  
  saveState();
  
  const overlay = document.getElementById('onboarding');
  if (overlay) {
    overlay.classList.remove('active');
  }
  
  renderAll();
  showToast(`Добро пожаловать, ${name}! 🌱`);
  
  // Запросить разрешение на уведомления
  requestNotificationPermission();
}

/**
 * Запросить разрешение на уведомления
 */
function requestNotificationPermission() {
  if (!('Notification' in window)) return;
  
  if (Notification.permission === 'default') {
    // Запросим позже, когда пользователь уже освоится
    setTimeout(async () => {
      const result = await Notification.requestPermission();
      if (result === 'granted') {
        state.notificationsEnabled = true;
        saveState();
        renderSettings();
      }
    }, 30000); // Через 30 секунд
  }
}

/**
 * Проверить ежедневные уведомления
 */
function checkDailyNotification() {
  if (state.notificationsEnabled !== true) return;
  
  const todayKey = getTodayKey();
  const hasMoodToday = state.moods[todayKey];
  const hasDiaryToday = state.diaryEntries.some(e => e.date === todayKey);
  
  // Уведомление вечером, если не отмечено настроение
  const hour = new Date().getHours();
  if (hour >= 20 && !hasMoodToday) {
    setTimeout(() => {
      sendNotification('Новый Ритм', 'Как прошёл ваш день? Отметьте настроение 🌙');
    }, 5000);
  }
  
  // Уведомление о задании дня
  const currentDay = getCurrentDay();
  const taskCompleted = state.completedTasks.includes(currentDay);
  
  if (hour >= 10 && hour < 18 && !taskCompleted) {
    const task = TASKS.find(t => t.day === currentDay);
    if (task) {
      setTimeout(() => {
        sendNotification('Новый Ритм', `Задание дня ${currentDay}: ${task.title} ✨`);
      }, 10000);
    }
  }
}

// Запуск приложения
init();
