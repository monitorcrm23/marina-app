// @ts-check
import { test, expect } from '@playwright/test';

test.describe('Новый Ритм — E2E тесты', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('должен показывать онбординг для нового пользователя', async ({ page }) => {
    // Очищаем localStorage для симуляции нового пользователя
    await page.context().clearCookies();
    await page.reload();
    
    const onboardingModal = page.locator('#onboarding');
    await expect(onboardingModal).toBeVisible();
  });

  test('должен завершать онбординг с именем', async ({ page }) => {
    await page.context().clearCookies();
    await page.reload();
    
    await page.fill('#nameInput', 'Марина');
    await page.click('#onboardingBtn');
    
    await expect(page.locator('#onboarding')).not.toBeVisible();
    await expect(page.locator('#greetingText')).toContainText('Марина');
  });

  test('должен переключаться между табами', async ({ page }) => {
    // Переход на вкладку Задания
    await page.click('[data-tab="tasks"]');
    await expect(page.locator('#pageTasks')).toBeVisible();
    
    // Переход на вкладку Дневник
    await page.click('[data-tab="diary"]');
    await expect(page.locator('#pageDiary')).toBeVisible();
    
    // Переход на вкладку Прогресс
    await page.click('[data-tab="progress"]');
    await expect(page.locator('#pageProgress')).toBeVisible();
    
    // Переход на вкладку Дыхание
    await page.click('[data-tab="breathing"]');
    await expect(page.locator('#pageBreathing')).toBeVisible();
    
    // Возврат на Главную
    await page.click('[data-tab="home"]');
    await expect(page.locator('#pageHome')).toBeVisible();
  });

  test('должен отмечать настроение', async ({ page }) => {
    await page.context().clearCookies();
    await page.reload();
    
    // Завершить онбординг
    await page.fill('#nameInput', 'Тест');
    await page.click('#onboardingBtn');
    
    // Выбрать настроение
    await page.click('[data-mood="5"]');
    
    // Проверить, что кнопка выделена
    const selectedBtn = page.locator('[data-mood="5"]');
    await expect(selectedBtn).toHaveClass(/selected/);
  });

  test('должен открывать модальное окно задания', async ({ page }) => {
    await page.context().clearCookies();
    await page.reload();
    
    await page.fill('#nameInput', 'Тест');
    await page.click('#onboardingBtn');
    
    // Клик по карточке сегодняшнего задания
    await page.click('#todayTaskCard');
    
    // Проверить, что модальное окно открыто
    const modal = page.locator('#taskModal');
    await expect(modal).toHaveClass(/active/);
    
    // Закрыть модальное окно
    await page.click('#taskModal');
    await expect(modal).not.toHaveClass(/active/);
  });

  test('должен сохранять запись дневника', async ({ page }) => {
    await page.context().clearCookies();
    await page.reload();
    
    await page.fill('#nameInput', 'Тест');
    await page.click('#onboardingBtn');
    
    // Перейти на вкладку Дневник
    await page.click('[data-tab="diary"]');
    
    // Заполнить текст
    await page.fill('#diaryInput', 'Сегодня был замечательный день!');
    
    // Сохранить
    await page.click('#saveDiaryBtn');
    
    // Проверить toast уведомление
    const toast = page.locator('#toast');
    await expect(toast).toContainText('сохранена');
  });

  test('должен запускать дыхание', async ({ page }) => {
    await page.context().clearCookies();
    await page.reload();
    
    await page.fill('#nameInput', 'Тест');
    await page.click('#onboardingBtn');
    
    // Перейти на вкладку Дыхание
    await page.click('[data-tab="breathing"]');
    
    // Нажать кнопку начала
    await page.click('#breathStartBtn');
    
    // Проверить, что кнопка изменилась
    const btn = page.locator('#breathStartBtn');
    await expect(btn).toHaveText('Остановить');
    
    // Проверить, что круг анимирован
    const circle = page.locator('#breathCircle');
    await expect(circle).toHaveClass(/inhale|exhale|hold/);
  });

  test('должен включать тёмную тему', async ({ page }) => {
    await page.context().clearCookies();
    await page.reload();
    
    await page.fill('#nameInput', 'Тест');
    await page.click('#onboardingBtn');
    
    // Открыть настройки через кнопку
    await page.click('#settingsToggle');
    
    // Включить тёмную тему
    await page.click('#darkModeToggle');
    
    // Проверить атрибут data-theme
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });

  test('должен экспортировать данные', async ({ page }) => {
    await page.context().clearCookies();
    await page.reload();
    
    await page.fill('#nameInput', 'Тест');
    await page.click('#onboardingBtn');
    
    // Открыть настройки
    await page.click('#settingsToggle');
    
    // Начать экспорт
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.click('#exportBtn')
    ]);
    
    // Проверить, что файл загружен
    expect(download.suggestedFilename()).toMatch(/novy-ritm-export-.*\.json/);
  });

  test('должен показывать прогресс выполнения', async ({ page }) => {
    await page.context().clearCookies();
    await page.reload();
    
    await page.fill('#nameInput', 'Тест');
    await page.click('#onboardingBtn');
    
    // Перейти на вкладку Прогресс
    await page.click('[data-tab="progress"]');
    
    // Проверить наличие статистики
    await expect(page.locator('#statCompleted')).toBeVisible();
    await expect(page.locator('#statStreak')).toBeVisible();
    await expect(page.locator('#statDiary')).toBeVisible();
    await expect(page.locator('#statMood')).toBeVisible();
  });
});
