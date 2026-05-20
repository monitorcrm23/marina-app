import { describe, it, expect, beforeEach, vi } from 'vitest';

// Моки для модулей
vi.mock('../src/state/store.js', () => ({
  state: {
    name: 'Тест',
    startDate: '2024-01-01',
    completedTasks: [1, 2, 3],
    moods: { '2024-01-01': 5, '2024-01-02': 4 },
    diaryEntries: [],
    gratitudes: {},
    onboarded: true,
    darkMode: false,
    lastSyncedAt: null,
    notificationsEnabled: null
  },
  saveState: vi.fn(),
  loadState: vi.fn(),
  getCurrentDay: vi.fn(() => 5),
  getTodayKey: vi.fn(() => '2024-01-05'),
  getUserId: vi.fn(() => 'test_user'),
  resetState: vi.fn()
}));

describe('Приложение Новый Ритм', () => {
  describe('Расчёт текущего дня', () => {
    it('должен возвращать день 1 для даты начала', () => {
      const startDate = new Date('2024-01-01');
      const testDate = new Date('2024-01-01');
      const diff = Math.floor((testDate - startDate) / 86400000) + 1;
      expect(diff).toBe(1);
    });

    it('должен возвращать день 5 через 4 дня после начала', () => {
      const startDate = new Date('2024-01-01');
      const testDate = new Date('2024-01-05');
      const diff = Math.floor((testDate - startDate) / 86400000) + 1;
      expect(diff).toBe(5);
    });

    it('должен возвращать максимум 30', () => {
      const startDate = new Date('2024-01-01');
      const testDate = new Date('2024-03-01');
      const diff = Math.floor((testDate - startDate) / 86400000) + 1;
      expect(Math.max(1, Math.min(30, diff))).toBe(30);
    });
  });

  describe('Расчёт streak (серии дней)', () => {
    it('должен считать непрерывную серию дней', () => {
      const moods = {
        '2024-01-01': 5,
        '2024-01-02': 4,
        '2024-01-03': 5,
        '2024-01-04': 3,
        '2024-01-05': 5
      };
      
      let streak = 0;
      const today = new Date('2024-01-05');
      
      for (let i = 0; i < 30; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const key = d.toISOString().split('T')[0];
        if (moods[key]) {
          streak++;
        } else {
          if (i === 0) continue;
          break;
        }
      }
      
      expect(streak).toBe(5);
    });

    it('должен прерывать серию при пропуске дня', () => {
      const moods = {
        '2024-01-01': 5,
        '2024-01-02': 4,
        // 2024-01-03 пропущен
        '2024-01-04': 3,
        '2024-01-05': 5
      };
      
      let streak = 0;
      const today = new Date('2024-01-05');
      
      for (let i = 0; i < 30; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const key = d.toISOString().split('T')[0];
        if (moods[key]) {
          streak++;
        } else {
          if (i === 0) continue;
          break;
        }
      }
      
      expect(streak).toBe(2); // Только 4 и 5 января
    });
  });

  describe('Форматирование времени', () => {
    function formatTime(seconds) {
      const min = Math.floor(seconds / 60);
      const sec = seconds % 60;
      return `${min}:${sec < 10 ? '0' : ''}${sec}`;
    }

    it('должен форматировать 120 секунд как 2:00', () => {
      expect(formatTime(120)).toBe('2:00');
    });

    it('должен форматировать 65 секунд как 1:05', () => {
      expect(formatTime(65)).toBe('1:05');
    });

    it('должен форматировать 0 секунд как 0:00', () => {
      expect(formatTime(0)).toBe('0:00');
    });

    it('должен форматировать 3661 секунд как 61:01', () => {
      expect(formatTime(3661)).toBe('61:01');
    });
  });

  describe('Среднее настроение', () => {
    it('должен вычислять среднее настроение', () => {
      const moods = [5, 4, 3, 5, 4];
      const avg = moods.reduce((a, b) => a + b, 0) / moods.length;
      expect(avg).toBe(4.2);
      expect(Math.round(avg)).toBe(4);
    });

    it('должен возвращать эмодзи по индексу', () => {
      const MOOD_EMOJIS = ['😔', '😕', '😐', '🙂', '😊'];
      const avg = 4.2;
      const idx = Math.round(avg) - 1;
      expect(MOOD_EMOJIS[Math.max(0, Math.min(4, idx))]).toBe('🙂');
    });
  });
});
