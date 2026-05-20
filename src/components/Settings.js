import { state, saveState } from '../state/store.js';
import { exportData, importData, showToast } from '../utils/helpers.js';

/**
 * Инициализировать настройки
 */
export function initSettings() {
  renderSettings();
  bindEvents();
}

/**
 * Рендер настроек
 */
export function renderSettings() {
  // Тёмная тема
  const darkModeToggle = document.getElementById('darkModeToggle');
  if (darkModeToggle) {
    darkModeToggle.classList.toggle('active', state.darkMode);
  }
  
  // Уведомления
  const notificationsToggle = document.getElementById('notificationsToggle');
  if (notificationsToggle) {
    const isEnabled = state.notificationsEnabled === true;
    notificationsToggle.classList.toggle('active', isEnabled);
  }
}

/**
 * Привязать события
 */
function bindEvents() {
  // Тёмная тема
  const darkModeToggle = document.getElementById('darkModeToggle');
  if (darkModeToggle) {
    darkModeToggle.addEventListener('click', () => {
      toggleDarkMode();
    });
  }
  
  // Уведомления
  const notificationsToggle = document.getElementById('notificationsToggle');
  if (notificationsToggle) {
    notificationsToggle.addEventListener('click', () => {
      toggleNotifications();
    });
  }
  
  // Экспорт данных
  const exportBtn = document.getElementById('exportBtn');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      exportData();
      showToast('Данные экспортированы 📥');
    });
  }
  
  // Импорт данных
  const importBtn = document.getElementById('importBtn');
  if (importBtn) {
    importBtn.addEventListener('click', () => {
      triggerImport();
    });
  }
  
  // Обработка выбранного файла
  const fileInput = document.getElementById('importFileInput');
  if (fileInput) {
    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (file) {
        await handleImport(file);
      }
      fileInput.value = '';
    });
  }
}

/**
 * Переключить тёмную тему
 */
function toggleDarkMode() {
  state.darkMode = !state.darkMode;
  
  if (state.darkMode) {
    document.documentElement.setAttribute('data-theme', 'dark');
  } else {
    document.documentElement.removeAttribute('data-theme');
  }
  
  saveState();
  renderSettings();
  showToast(state.darkMode ? 'Тёмная тема включена 🌙' : 'Тёмная тема выключлена ☀️');
}

/**
 * Переключить уведомления
 */
async function toggleNotifications() {
  if (!('Notification' in window)) {
    showToast('Уведомления не поддерживаются браузером');
    return;
  }
  
  if (state.notificationsEnabled === true) {
    state.notificationsEnabled = false;
    saveState();
    renderSettings();
    showToast('Уведомления отключены');
    return;
  }
  
  // Запрос разрешения
  const permission = await Notification.requestPermission();
  
  if (permission === 'granted') {
    state.notificationsEnabled = true;
    saveState();
    renderSettings();
    showToast('Уведомления включены 🔔');
    
    // Тестовое уведомление
    new Notification('Новый Ритм', {
      body: 'Уведомления работают! Мы будем напоминать вам о практике.',
      icon: '/icons/icon-192.png'
    });
  } else {
    showToast('Разрешение на уведомления не получено');
  }
}

/**
 * Триггер импорта файла
 */
function triggerImport() {
  const fileInput = document.getElementById('importFileInput');
  if (fileInput) {
    fileInput.click();
  }
}

/**
 * Обработать импорт файла
 * @param {File} file
 */
async function handleImport(file) {
  try {
    const data = await importData(file);
    
    if (data.state) {
      // Сохранить импортированное состояние
      Object.assign(state, data.state);
      await saveState();
      
      // Применить тёмную тему
      if (state.darkMode) {
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
      
      showToast('Данные импортированы успешно 📤');
      
      // Перезагрузить приложение
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    }
  } catch (error) {
    showToast('Ошибка импорта: ' + error.message);
  }
}

/**
 * Отправить уведомление
 * @param {string} title
 * @param {string} body
 */
export function sendNotification(title, body) {
  if (state.notificationsEnabled !== true) return;
  if (!('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;
  
  new Notification(title, {
    body,
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png'
  });
}
