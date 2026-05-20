import { getIcon } from '../utils/helpers.js';

/**
 * Инициализировать навигацию по табам
 */
export function initTabs() {
  bindEvents();
}

/**
 * Переключить таб
 * @param {string} tabName
 */
export function switchTab(tabName) {
  // Убрать активные классы со всех страниц
  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active');
  });
  
  // Убрать активные классы со всех кнопок
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  
  // Активировать нужную страницу
  const pageMap = {
    home: 'pageHome',
    tasks: 'pageTasks',
    diary: 'pageDiary',
    progress: 'pageProgress',
    breathing: 'pageBreathing'
  };
  
  const page = document.getElementById(pageMap[tabName]);
  if (page) page.classList.add('active');
  
  // Активировать кнопку
  const btn = document.querySelector(`.tab-btn[data-tab="${tabName}"]`);
  if (btn) btn.classList.add('active');
  
  // Сохранить в history для кнопки назад
  if (window.history.replaceState) {
    window.history.replaceState({ tab: tabName }, '', `#${tabName}`);
  }
}

/**
 * Привязать события
 */
function bindEvents() {
  // Кнопки табов
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.getAttribute('data-tab');
      switchTab(tab);
    });
  });
  
  // Быстрые действия на главной
  document.querySelectorAll('.quick-action').forEach(action => {
    action.addEventListener('click', () => {
      const goto = action.getAttribute('data-goto');
      if (goto) switchTab(goto);
    });
  });
  
  // Обработка hash в URL (для прямого доступа)
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.slice(1);
    if (hash && ['home', 'tasks', 'diary', 'progress', 'breathing'].includes(hash)) {
      switchTab(hash);
    }
  });
  
  // Проверка начального hash
  const initialHash = window.location.hash.slice(1);
  if (initialHash && ['home', 'tasks', 'diary', 'progress', 'breathing'].includes(initialHash)) {
    switchTab(initialHash);
  }
}

/**
 * Рендер иконок в таб-баре
 */
export function renderTabIcons() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  
  tabBtns.forEach(btn => {
    const tabName = btn.getAttribute('data-tab');
    const iconPath = getIcon(tabName);
    
    const svg = btn.querySelector('svg');
    if (svg && iconPath) {
      svg.innerHTML = iconPath;
    }
  });
}
