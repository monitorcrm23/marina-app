import { signInWithGoogle, signOut, getCurrentUser, onAuthStateChange } from '../lib/supabase.js';
import { state, saveState } from '../state/store.js';
import { showToast } from '../utils/helpers.js';

let authListener = null;

/**
 * Инициализировать авторизацию
 */
export function initAuth() {
  // Подписаться на изменения состояния авторизации
  authListener = onAuthStateChange(handleAuthChange);

  // Проверить текущую сессию
  checkAuth();

  // Привязать события кнопок
  bindEvents();
}

/**
 * Проверить текущее состояние авторизации
 */
async function checkAuth() {
  const { data: { user } } = await getCurrentUser();

  if (user) {
    // Пользователь авторизован
    state.user = {
      id: user.id,
      email: user.email,
      name: user.user_metadata?.full_name || user.email,
      avatar: user.user_metadata?.avatar_url
    };
    state.isAuthenticated = true;
  } else {
    // Не авторизован
    state.user = null;
    state.isAuthenticated = false;
  }

  renderAuthUI();
}

/**
 * Обработать изменение состояния авторизации
 */
async function handleAuthChange(event, session) {
  console.log('Auth event:', event);

  if (event === 'SIGNED_IN' && session?.user) {
    state.user = {
      id: session.user.id,
      email: session.user.email,
      name: session.user.user_metadata?.full_name || session.user.email,
      avatar: session.user.user_metadata?.avatar_url
    };
    state.isAuthenticated = true;
    await saveState();
    renderAuthUI();
    showToast(`Добро пожаловать, ${state.user.name}! 🎉`);
  }

  if (event === 'SIGNED_OUT') {
    state.user = null;
    state.isAuthenticated = false;
    await saveState();
    renderAuthUI();
    showToast('Вы вышли из аккаунта');
  }
}

/**
 * Войти через Google
 */
export async function loginWithGoogle() {
  const result = await signInWithGoogle();

  if (!result.success) {
    showToast('Ошибка входа: ' + (result.error?.message || 'Неизвестная ошибка'));
  }
  // Если успешно — перенаправление на Google, вернёмся после авторизации
}

/**
 * Выйти из аккаунта
 */
export async function logout() {
  const result = await signOut();

  if (!result.success) {
    showToast('Ошибка выхода: ' + (result.error?.message || 'Неизвестная ошибка'));
  }
}

/**
 * Рендер UI авторизации
 */
function renderAuthUI() {
  const authContainer = document.getElementById('authContainer');
  const userAvatar = document.getElementById('userAvatar');
  const userName = document.getElementById('userName');

  if (!authContainer) return;

  if (state.isAuthenticated && state.user) {
    // Показать профиль пользователя
    authContainer.innerHTML = `
      <div class="user-profile">
        ${state.user.avatar ? `<img src="${state.user.avatar}" alt="Avatar" class="user-avatar">` : ''}
        <span class="user-name">${state.user.name}</span>
        <button class="logout-btn" id="logoutBtn" aria-label="Выйти">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        </button>
      </div>
    `;

    // Привязать событие выхода
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', logout);
    }
  } else {
    // Показать кнопку входа
    authContainer.innerHTML = `
      <button class="login-btn" id="loginBtn">
        <svg viewBox="0 0 24 24" fill="currentColor" class="google-icon">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        Войти через Google
      </button>
    `;

    // Привязать событие входа
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) {
      loginBtn.addEventListener('click', loginWithGoogle);
    }
  }
}

/**
 * Привязать события
 */
function bindEvents() {
  // Кнопка входа будет добавлена в renderAuthUI
}

/**
 * Очистить слушатели при уничтожении
 */
export function cleanupAuth() {
  if (authListener) {
    authListener.subscription.unsubscribe();
  }
}
