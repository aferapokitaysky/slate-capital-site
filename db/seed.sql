INSERT INTO users (email, password_hash) VALUES (
  'admin@slate.com',
  '$2b$12$BbXTyL9DGMGIPLXCM6qltu3gdFBFJlYprx31O9JEM783pFsgb0FDG'
) ON CONFLICT (email) DO NOTHING;

INSERT INTO offerings (
  slug, name_en, name_ru,
  subtitle_en, subtitle_ru,
  by_line_en, by_line_ru,
  price, currency, period,
  badge_en, badge_ru,
  features,
  cta_en, cta_ru, cta_url,
  is_featured, is_visible, sort_order
) VALUES (
  'trading-academy',
  'Trading Academy',
  'Trading Academy',
  'Complete trading curriculum',
  'Полная программа обучения',
  'by Axis & Tyler',
  'by Axis & Tyler',
  100000, 'USD', 'one-time',
  'Group · 10–20 people',
  'Группа · 10–20 человек',
  '[
    {"en": "Complete trading curriculum (17 modules)", "ru": "Полная программа обучения (17 модулей)"},
    {"en": "4 live streams every week", "ru": "От 4 онлайн-стримов каждую неделю"},
    {"en": "Weekly market analysis", "ru": "Еженедельные разборы рынка"},
    {"en": "Q&A sessions with mentors", "ru": "Ответы на вопросы от менторов"},
    {"en": "Homework & practical exercises", "ru": "Домашние задания и практика"},
    {"en": "Private Discord community", "ru": "Закрытое Discord-сообщество"},
    {"en": "6 months of free Discord community access after course completion", "ru": "6 месяцев бесплатного доступа в Discord после окончания обучения"},
    {"en": "Course updates & new materials", "ru": "Обновления курса и новые материалы"},
    {"en": "Community support & networking", "ru": "Поддержка сообщества и нетворкинг"}
  ]'::jsonb,
  'Get Access', 'Получить доступ', '#community',
  FALSE, TRUE, 1
) ON CONFLICT (slug) DO NOTHING;

INSERT INTO offerings (
  slug, name_en, name_ru,
  subtitle_en, subtitle_ru,
  by_line_en, by_line_ru,
  price, currency, period,
  badge_en, badge_ru,
  features,
  cta_en, cta_ru, cta_url,
  is_featured, is_visible, sort_order
) VALUES (
  'private-mentorship',
  'Private Mentorship',
  'Приватный Менторшип',
  'Individual 1-on-1 coaching',
  'Индивидуальный коучинг',
  'by Axis',
  'by Axis',
  200000, 'USD', 'monthly',
  'Individual · 1-on-1',
  'Индивидуально · 1-на-1',
  '[
    {"en": "Personal trade analysis & review", "ru": "Персональный разбор сделок"},
    {"en": "Direct mentor access (no limits)", "ru": "Прямой доступ к ментору"},
    {"en": "Individual development plan", "ru": "Индивидуальный план развития"},
    {"en": "1-on-1 trading sessions", "ru": "Торговые сессии 1-на-1"},
    {"en": "System building together", "ru": "Построение системы вместе"},
    {"en": "Prop challenge preparation", "ru": "Подготовка к Prop Challenge"},
    {"en": "Priority support 24/7", "ru": "Приоритетная поддержка 24/7"},
    {"en": "Access to private Discord community", "ru": "Доступ к закрытому Discord-сообществу"}
  ]'::jsonb,
  'Apply Now', 'Подать заявку', '#community',
  TRUE, TRUE, 2
) ON CONFLICT (slug) DO NOTHING;
