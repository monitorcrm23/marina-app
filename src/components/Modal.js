import { state, saveState, getCurrentDay } from '../state/store.js';
import { TASKS } from '../data/data.js';
import { showToast } from '../utils/helpers.js';

/**
 * Открыть модальное окно задания
 * @param {number} day
 */
export function openTaskModal(day) {
  const task = TASKS.find(t => t.day === day);
  if (!task) return;
  
  const isCompleted = state.completedTasks.includes(day);
  
  // Заполнить модальное окно
  const dayLabelEl = document.getElementById('modalDayLabel');
  const titleEl = document.getElementById('modalTitle');
  const bodyEl = document.getElementById('modalBody');
  
  if (dayLabelEl) dayLabelEl.textContent = `День ${day} • ${task.weekTitle}`;
  if (titleEl) titleEl.textContent = task.title;
  
  // Сгенерировать HTML контента
  const stepsHtml = task.steps.map(step => `<li>${step}</li>`).join('');
  
  let bodyHtml = `
    <div class="modal-section">
      <p>${task.description}</p>
    </div>
    <div class="modal-section">
      <h3>📋 Шаги на сегодня</h3>
      <ul>${stepsHtml}</ul>
    </div>
    <div class="modal-section">
      <div class="tip-box">
        <h3>💡 Подсказка</h3>
        <p>${task.tip}</p>
      </div>
    </div>
    <div class="modal-section">
      <div class="action-box">
        <h3>🎯 Действие</h3>
        <p>${task.action.replace(/\n/g, '<br>')}</p>
      </div>
    </div>
  `;
  
  if (isCompleted) {
    bodyHtml += `<button class="complete-btn completed-state" id="modalCompleteBtn" disabled>✓ Задание выполнено</button>`;
  } else {
    bodyHtml += `<button class="complete-btn" id="modalCompleteBtn">Отметить как выполненное</button>`;
  }
  
  if (bodyEl) bodyEl.innerHTML = bodyHtml;
  
  // Показать модальное окно
  const overlay = document.getElementById('taskModal');
  if (overlay) {
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }
  
  // Привязать событие кнопки завершения
  const btn = document.getElementById('modalCompleteBtn');
  if (btn && !isCompleted) {
    btn.addEventListener('click', () => completeTask(day));
  }
}

/**
 * Закрыть модальное окно
 */
export function closeTaskModal() {
  const overlay = document.getElementById('taskModal');
  if (overlay) {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }
}

/**
 * Отметить задание как выполненное
 * @param {number} day
 */
async function completeTask(day) {
  if (!state.completedTasks.includes(day)) {
    state.completedTasks.push(day);
    saveState();

    // Перерендерить UI
    const { renderTasksList, renderProgress, renderStreak } = await import('../render/home.js');
    renderTasksList();
    renderProgress();
    renderStreak();

    closeTaskModal();
    showToast(`День ${day} выполнен! 🎉`);

    if (state.completedTasks.length === 30) {
      setTimeout(() => {
        showToast('🎊 Вы прошли все 30 дней! Невероятно!');
      }, 3500);
    }
  }
}

/**
 * Привязать глобальные события для модального окна
 */
export function bindTaskModalEvents() {
  // Закрытие по клику на overlay
  const overlay = document.getElementById('taskModal');
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeTaskModal();
      }
    });
  }
  
  // Делегирование событий для списка заданий
  const tasksList = document.getElementById('tasksList');
  if (tasksList) {
    tasksList.addEventListener('click', (e) => {
      const item = e.target.closest('.task-item');
      if (!item) return;
      
      const day = parseInt(item.getAttribute('data-task-day'));
      if (!day) return;
      
      const currentDay = getCurrentDay();
      if (day > currentDay) return;
      
      openTaskModal(day);
    });
  }
  
  // Клик по карточке сегодняшнего задания
  const todayTaskCard = document.getElementById('todayTaskCard');
  if (todayTaskCard) {
    todayTaskCard.addEventListener('click', () => {
      const currentDay = getCurrentDay();
      openTaskModal(currentDay);
    });
  }
}
