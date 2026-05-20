# Новый Ритм — 30 дней к себе

Приложение для саморазвития и ежедневных практик. Пройдите путь из 30 дней с ежедневными заданиями, ведением дневника, отслеживанием настроения и дыхательными практиками.

## 🚀 Возможности

- **30 ежедневных заданий** — поэтапная программа саморазвития
- **Дневник** — записывайте мысли и благодарность
- **Трекер настроения** — отслеживайте эмоциональное состояние
- **Дыхательные практики** — 3 паттерна дыхания для спокойствия
- **Прогресс и статистика** — визуализация вашего пути
- **Тёмная тема** — комфортное использование вечером
- **PWA** — работает офлайн, устанавливается как приложение
- **Синхронизация** — данные сохраняются в Supabase
- **Экспорт/импорт** — резервное копирование данных
- **Уведомления** — напоминания о практике

## 📦 Установка

### 1. Установите зависимости

```bash
cd Marina_app
npm install
```

### 2. Запустите режим разработки

```bash
npm run dev
```

Приложение откроется по адресу `http://localhost:3000`

### 3. Сборка для продакшена

```bash
npm run build
npm run preview
```

## 🗄️ Настройка Supabase

### 1. Создайте проект на [supabase.com](https://supabase.com)

### 2. Выполните SQL-схему

Откройте **SQL Editor** в панели Supabase и выполните содержимое файла `supabase-schema.sql`:

```sql
-- Таблица для хранения состояния пользователей
CREATE TABLE IF NOT EXISTS user_state (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT UNIQUE NOT NULL,
  state_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Индексы
CREATE INDEX IF NOT EXISTS idx_user_state_user_id ON user_state(user_id);
CREATE INDEX IF NOT EXISTS idx_user_state_updated_at ON user_state(updated_at DESC);

-- RLS
ALTER TABLE user_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Пользователи могут читать свои данные" ON user_state FOR SELECT USING (true);
CREATE POLICY "Пользователи могут создавать свои данные" ON user_state FOR INSERT WITH CHECK (true);
CREATE POLICY "Пользователи могут обновлять свои данные" ON user_state FOR UPDATE USING (true);
CREATE POLICY "Пользователи могут удалять свои данные" ON user_state FOR DELETE USING (true);

-- Триггер updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc', NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_state_updated_at
  BEFORE UPDATE ON user_state
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

### 3. Обновите ключи в `src/lib/supabase.js`

Ключи уже настроены для вашего проекта:
- URL: `https://ehgrqbvbibkvjwdpeibn.supabase.co`
- Anon key: указан в файле

## 🧪 Тесты

### Unit-тесты (Vitest)

```bash
npm test
```

### E2E-тесты (Playwright)

```bash
npx playwright install
npm run test:e2e
```

## 📱 PWA

Приложение поддерживает установку как PWA:

1. Откройте в браузере (Chrome/Safari)
2. Нажмите «Установить приложение» или «Добавить на главный экран»
3. Приложение будет работать офлайн

## 📂 Структура проекта

```
Marina_app/
├── index.html              # Главная HTML-страница
├── package.json            # Зависимости и скрипты
├── vite.config.js          # Конфигурация Vite + PWA
├── vitest.config.js        # Конфигурация тестов
├── playwright.config.js    # Конфигурация E2E тестов
├── supabase-schema.sql     # SQL схема для Supabase
├── src/
│   ├── main.js             # Точка входа
│   ├── styles/
│   │   └── main.css        # Основные стили + тёмная тема
│   ├── data/
│   │   └── data.js         # TASKS, QUOTES, PROMPTS, PATTERNS
│   ├── state/
│   │   └── store.js        # Управление состоянием + Supabase
│   ├── lib/
│   │   └── supabase.js     # Supabase клиент + синхронизация
│   ├── utils/
│   │   └── helpers.js      # Утилиты, экспорт/импорт
│   ├── render/
│   │   ├── home.js         # Рендер главной страницы
│   │   ├── diary.js        # Рендер дневника
│   │   └── breathing.js    # Дыхательные практики
│   └── components/
│       ├── Modal.js        # Модальное окно заданий
│       ├── TabBar.js       # Навигация
│       └── Settings.js     # Настройки, уведомления
├── tests/
│   ├── unit/
│   │   └── app.test.js     # Unit-тесты
│   └── e2e/
│       └── app.spec.js     # E2E тесты
└── public/
    └── icons/              # PWA иконки
```

## 🎨 Тёмная тема

Тёмная тема включается переключателем в настройках.CSS-переменные автоматически адаптируются:

```css
[data-theme="dark"] {
  --bg: #1a1a1a;
  --card: #2d2d2d;
  --text: #e0e0e0;
  /* и т.д. */
}
```

## 📤 Экспорт/импорт данных

### Экспорт
1. Откройте настройки (кнопка ⚙️ в шапке)
2. Нажмите «Экспорт»
3. Скачается JSON-файл с данными

### Импорт
1. Откройте настройки
2. Нажмите «Импорт»
3. Выберите JSON-файл
4. Приложение перезагрузится с новыми данными

## 🔔 Уведомления

Приложение отправляет push-уведомления:
- **Утром (10:00–18:00)** — напоминание о задании дня
- **Вечером (20:00+)** — напоминание отметить настроение

Требуется разрешение браузера.

## 🌐 Адаптивность

- **Мобильная версия** (до 480px) — основной формат
- **Планшет/десктоп** (768px+) — расширенная вёрстка
- Tab bar перемещается вниз на мобильных, вбок на десктопе

## 🛠️ Технологии

- **Vite** — сборка и dev-сервер
- **Vanilla JS** — без фреймворков
- **Supabase** — бэкенд и синхронизация
- **PWA** — service worker, manifest
- **Vitest** — unit-тесты
- **Playwright** — E2E тесты

## 📝 Лицензия

MIT

---

**Создано с 💚 для тех, кто ищет свой ритм**
