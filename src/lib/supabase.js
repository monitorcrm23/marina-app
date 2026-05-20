import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://ehgrqbvbibkvjwdpeibn.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVoZ3JxYnZiaWJrdmp3ZHBlaWJuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzkzMDY5MTUsImV4cCI6MjA5NDg4MjkxNX0.3YXTeFMlwofBcio7bUhhO9Ngy-krHSc_nS_OFBXR50E';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/**
 * Войти через Google
 */
export async function signInWithGoogle() {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin
      }
    });

    if (error) throw error;
    return { success: true, url: data.url };
  } catch (error) {
    console.error('Google sign-in error:', error);
    return { success: false, error };
  }
}

/**
 * Выйти из аккаунта
 */
export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error('Sign-out error:', error);
    return { success: false, error };
  }
}

/**
 * Получить текущего пользователя
 */
export function getCurrentUser() {
  return supabase.auth.getUser();
}

/**
 * Подписаться на изменения авторизации
 * @param {Function} callback - функция вызывается при изменении состояния
 */
export function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
}

/**
 * Сохранить состояние пользователя в Supabase
 * @param {string} userId - ID пользователя
 * @param {Object} stateData - Данные состояния
 */
export async function saveToSupabase(userId, stateData) {
  try {
    const { data, error } = await supabase
      .from('user_state')
      .upsert({
        user_id: userId,
        state_data: stateData,
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'user_id'
      });

    if (error) throw error;
    return { success: true, data };
  } catch (error) {
    console.error('Supabase save error:', error);
    return { success: false, error };
  }
}

/**
 * Загрузить состояние пользователя из Supabase
 * @param {string} userId - ID пользователя
 */
export async function loadFromSupabase(userId) {
  try {
    const { data, error } = await supabase
      .from('user_state')
      .select('state_data')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return { success: true, data: data?.state_data || null };
  } catch (error) {
    console.error('Supabase load error:', error);
    return { success: false, error };
  }
}

/**
 * Синхронизировать локальное состояние с Supabase
 * @param {string} userId - ID пользователя
 * @param {Object} localState - Локальное состояние
 */
export async function syncWithSupabase(userId, localState) {
  // Сначала пробуем загрузить с сервера
  const serverResult = await loadFromSupabase(userId);

  if (serverResult.success && serverResult.data) {
    // Есть данные на сервере — сравниваем timestamps
    const serverState = serverResult.data;
    const serverTime = serverState.updatedAt ? new Date(serverState.updatedAt).getTime() : 0;
    const localTime = localState.lastSyncedAt || 0;

    // Если сервер новее — используем его данные
    if (serverTime > localTime) {
      return { ...serverState, lastSyncedAt: serverTime };
    }
  }

  // Локальные данные новее или сервер пуст — сохраняем на сервер
  await saveToSupabase(userId, { ...localState, lastSyncedAt: Date.now() });

  return localState;
}

/**
 * Получить или создать ID пользователя
 * @returns {string}
 */
export function getOrCreateUserId() {
  // Сначала пробуем получить из сессии Supabase
  const { data: { user } } = supabase.auth.getUser();
  if (user) {
    return user.id;
  }

  // Fallback на localStorage для анонимных пользователей
  let userId = localStorage.getItem('user_id');
  if (!userId) {
    userId = 'user_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    localStorage.setItem('user_id', userId);
  }
  return userId;
}
