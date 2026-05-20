import { PATTERNS } from '../data/data.js';
import { formatTime, showToast } from '../utils/helpers.js';

/** @type {string} */
let currentPattern = 'calm';

/** @type {number|null} */
let breathingInterval = null;

/** @type {number|null} */
let breathingTimer = null;

/** @type {boolean} */
let breathingActive = false;

/** @type {number} */
let breathTimeLeft = 120;

/**
 * Инициализировать страницу дыхания
 */
export function initBreathing() {
  renderPatterns();
  bindEvents();
}

/**
 * Рендер кнопок паттернов
 */
function renderPatterns() {
  const container = document.querySelector('.breathing-patterns');
  if (!container) return;
  
  const existingButtons = container.querySelectorAll('.pattern-btn');
  if (existingButtons.length > 0) return; // Уже рендерено
  
  const patternsHtml = `
    <h3>Выберите паттерн дыхания</h3>
    ${Object.entries(PATTERNS).map(([key, pattern]) => `
      <button class="pattern-btn ${key === currentPattern ? 'active' : ''}" data-pattern="${key}">
        <div class="pattern-name">${pattern.name}</div>
        <div class="pattern-desc">${pattern.inhale} сек вдох — ${pattern.hold > 0 ? pattern.hold + ' сек задержка — ' : ''}${pattern.exhale} сек выдох</div>
      </button>
    `).join('')}
  `;
  
  const h3 = container.querySelector('h3');
  if (h3) {
    h3.nextElementSibling?.remove();
    h3.nextElementSibling?.remove();
    h3.nextElementSibling?.remove();
  }
  
  container.insertAdjacentHTML('beforeend', patternsHtml);
}

/**
 * Привязать события
 */
function bindEvents() {
  const patternBtns = document.querySelectorAll('.pattern-btn');
  patternBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const pattern = btn.getAttribute('data-pattern');
      selectPattern(pattern);
    });
  });
  
  const startBtn = document.getElementById('breathStartBtn');
  if (startBtn) {
    startBtn.addEventListener('click', toggleBreathing);
  }
}

/**
 * Выбрать паттерн
 * @param {string} pattern
 */
export function selectPattern(pattern) {
  currentPattern = pattern;
  
  document.querySelectorAll('.pattern-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-pattern') === pattern);
  });
  
  if (breathingActive) {
    stopBreathing();
  }
}

/**
 * Переключить дыхание
 */
function toggleBreathing() {
  if (breathingActive) {
    stopBreathing();
  } else {
    startBreathing();
  }
}

/**
 * Начать дыхание
 */
function startBreathing() {
  breathingActive = true;
  breathTimeLeft = 120;
  
  const btn = document.getElementById('breathStartBtn');
  if (btn) {
    btn.textContent = 'Остановить';
    btn.classList.remove('start-btn');
    btn.classList.add('stop-btn');
  }
  
  const pattern = PATTERNS[currentPattern];
  let phase = 'inhale';
  let phaseTime = pattern.inhale;
  let phaseCounter = 0;
  
  updateBreathUI(phase, phaseTime);
  
  breathingInterval = setInterval(() => {
    phaseCounter++;
    const remaining = phaseTime - phaseCounter;
    updateBreathUI(phase, remaining);
    
    if (phaseCounter >= phaseTime) {
      phaseCounter = 0;
      
      if (phase === 'inhale') {
        if (pattern.hold > 0) {
          phase = 'hold';
          phaseTime = pattern.hold;
        } else {
          phase = 'exhale';
          phaseTime = pattern.exhale;
        }
      } else if (phase === 'hold') {
        phase = 'exhale';
        phaseTime = pattern.exhale;
      } else {
        phase = 'inhale';
        phaseTime = pattern.inhale;
      }
      
      updateBreathUI(phase, phaseTime);
    }
  }, 1000);
  
  breathingTimer = setInterval(() => {
    breathTimeLeft--;
    const timerEl = document.getElementById('breathTimer');
    if (timerEl) {
      timerEl.textContent = formatTime(breathTimeLeft);
    }
    
    if (breathTimeLeft <= 0) {
      stopBreathing();
      showToast('Практика завершена. Как вы себя чувствуете? 🌿');
    }
  }, 1000);
}

/**
 * Остановить дыхание
 */
function stopBreathing() {
  breathingActive = false;
  
  if (breathingInterval) {
    clearInterval(breathingInterval);
    breathingInterval = null;
  }
  
  if (breathingTimer) {
    clearInterval(breathingTimer);
    breathingTimer = null;
  }
  
  const btn = document.getElementById('breathStartBtn');
  if (btn) {
    btn.textContent = 'Начать';
    btn.classList.remove('stop-btn');
    btn.classList.add('start-btn');
  }
  
  const circle = document.getElementById('breathCircle');
  const text = document.getElementById('breathText');
  const phase = document.getElementById('breathPhase');
  const timer = document.getElementById('breathTimer');
  
  if (circle) circle.className = 'breathing-circle';
  if (text) text.textContent = 'Готовы?';
  if (phase) phase.textContent = 'Нажмите «Начать»';
  if (timer) timer.textContent = '2:00';
}

/**
 * Обновить UI дыхания
 * @param {string} phase
 * @param {number} seconds
 */
function updateBreathUI(phase, seconds) {
  const circle = document.getElementById('breathCircle');
  const text = document.getElementById('breathText');
  const phaseEl = document.getElementById('breathPhase');
  
  if (!circle || !text || !phaseEl) return;
  
  circle.className = 'breathing-circle';
  
  if (phase === 'inhale') {
    circle.classList.add('inhale');
    text.textContent = 'Вдох';
    phaseEl.textContent = `Вдыхайте... ${seconds}с`;
  } else if (phase === 'hold') {
    circle.classList.add('hold');
    text.textContent = 'Задержка';
    phaseEl.textContent = `Задержите дыхание... ${seconds}с`;
  } else {
    circle.classList.add('exhale');
    text.textContent = 'Выдох';
    phaseEl.textContent = `Выдыхайте... ${seconds}с`;
  }
}

/**
 * Сбросить состояние
 */
export function resetBreathing() {
  stopBreathing();
  currentPattern = 'calm';
}
