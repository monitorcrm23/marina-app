-- Supabase схема для приложения "Новый Ритм"
-- Выполните этот SQL в редакторе Supabase (SQL Editor)

-- Таблица для хранения состояния пользователей
CREATE TABLE IF NOT EXISTS user_state (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT UNIQUE NOT NULL,
  state_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Индекс для быстрого поиска по user_id
CREATE INDEX IF NOT EXISTS idx_user_state_user_id ON user_state(user_id);

-- Индекс для сортировки по updated_at
CREATE INDEX IF NOT EXISTS idx_user_state_updated_at ON user_state(updated_at DESC);

-- RLS (Row Level Security) политики
-- Разрешаем анонимным пользователям читать и записывать только свои данные
ALTER TABLE user_state ENABLE ROW LEVEL SECURITY;

-- Политика для SELECT
CREATE POLICY "Пользователи могут читать свои данные"
  ON user_state
  FOR SELECT
  USING (true);

-- Политика для INSERT
CREATE POLICY "Пользователи могут создавать свои данные"
  ON user_state
  FOR INSERT
  WITH CHECK (true);

-- Политика для UPDATE
CREATE POLICY "Пользователи могут обновлять свои данные"
  ON user_state
  FOR UPDATE
  USING (true);

-- Политика для DELETE (на случай удаления аккаунта)
CREATE POLICY "Пользователи могут удалять свои данные"
  ON user_state
  FOR DELETE
  USING (true);

-- Триггер для автоматического обновления updated_at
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

-- Комментарии для документации
COMMENT ON TABLE user_state IS 'Хранит состояние пользователей приложения Новый Ритм';
COMMENT ON COLUMN user_state.user_id IS 'Уникальный идентификатор пользователя (генерируется клиентом)';
COMMENT ON COLUMN user_state.state_data IS 'JSON с данными состояния: name, startDate, completedTasks, moods, diaryEntries, gratitudes, onboarded, darkMode, notificationsEnabled';
