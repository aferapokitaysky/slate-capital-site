const express = require('express');
const requireAuth = require('../middleware/auth');
const router = express.Router();

// In-memory store fallback (when no DB)
let memStore = [
  {
    id: 1,
    slug: 'trading-academy',
    name_en: 'Trading Academy',
    name_ru: 'Trading Academy',
    subtitle_en: 'Complete trading curriculum',
    subtitle_ru: 'Полная программа обучения',
    by_line_en: 'by Axis & Tyler',
    by_line_ru: 'by Axis & Tyler',
    price: 100000,
    currency: 'USD',
    period: 'one-time',
    badge_en: 'Group · 10–20 people',
    badge_ru: 'Группа · 10–20 человек',
    features: [
      { en: 'Complete trading curriculum (17 modules)', ru: 'Полная программа обучения (17 модулей)' },
      { en: '4 live streams every week', ru: 'От 4 онлайн-стримов каждую неделю' },
      { en: 'Weekly market analysis', ru: 'Еженедельные разборы рынка' },
      { en: 'Q&A sessions with mentors', ru: 'Ответы на вопросы от менторов' },
      { en: 'Homework & practical exercises', ru: 'Домашние задания и практика' },
      { en: 'Private Discord community', ru: 'Закрытое Discord-сообщество' },
      { en: '6 months of free Discord community access after course completion', ru: '6 месяцев бесплатного доступа в Discord после окончания обучения' },
      { en: 'Course updates & new materials', ru: 'Обновления курса и новые материалы' },
      { en: 'Community support & networking', ru: 'Поддержка сообщества и нетворкинг' }
    ],
    cta_en: 'Get Access',
    cta_ru: 'Получить доступ',
    cta_url: '#community',
    is_featured: false,
    is_visible: true,
    sort_order: 1,
  },
  {
    id: 2,
    slug: 'private-mentorship',
    name_en: 'Private Mentorship',
    name_ru: 'Приватный Менторшип',
    subtitle_en: 'Individual 1-on-1 coaching',
    subtitle_ru: 'Индивидуальный коучинг',
    by_line_en: 'by Axis',
    by_line_ru: 'by Axis',
    price: 200000,
    currency: 'USD',
    period: 'monthly',
    badge_en: 'Individual · 1-on-1',
    badge_ru: 'Индивидуально · 1-на-1',
    features: [
      { en: 'Personal trade analysis & review', ru: 'Персональный разбор сделок' },
      { en: 'Direct mentor access (no limits)', ru: 'Прямой доступ к ментору' },
      { en: 'Individual development plan', ru: 'Индивидуальный план развития' },
      { en: '1-on-1 trading sessions', ru: 'Торговые сессии 1-на-1' },
      { en: 'System building together', ru: 'Построение системы вместе' },
      { en: 'Prop challenge preparation', ru: 'Подготовка к Prop Challenge' },
      { en: 'Priority support 24/7', ru: 'Приоритетная поддержка 24/7' },
      { en: 'Access to private Discord community', ru: 'Доступ к закрытому Discord-сообществу' }
    ],
    cta_en: 'Apply Now',
    cta_ru: 'Подать заявку',
    cta_url: '#community',
    is_featured: true,
    is_visible: true,
    sort_order: 2,
  }
];
let nextId = 3;

function getDb(req) { return req.app.get('db'); }

async function listOfferings(db) {
  if (!db) return memStore.filter(o => o.is_visible).sort((a, b) => a.sort_order - b.sort_order);
  const { rows } = await db.query(
    'SELECT * FROM offerings WHERE is_visible = TRUE ORDER BY sort_order ASC'
  );
  return rows;
}

async function allOfferings(db) {
  if (!db) return [...memStore].sort((a, b) => a.sort_order - b.sort_order);
  const { rows } = await db.query('SELECT * FROM offerings ORDER BY sort_order ASC');
  return rows;
}

// GET /api/offerings — public, only visible
router.get('/', async (req, res) => {
  try {
    const data = await listOfferings(getDb(req));
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/offerings/all — admin, all
router.get('/all', requireAuth, async (req, res) => {
  try {
    const data = await allOfferings(getDb(req));
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/offerings/:id
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const db = getDb(req);
    if (!db) {
      const item = memStore.find(o => o.id === parseInt(req.params.id));
      return item ? res.json(item) : res.status(404).json({ error: 'Not found' });
    }
    const { rows } = await db.query('SELECT * FROM offerings WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/offerings — create [admin]
router.post('/', requireAuth, async (req, res) => {
  try {
    const db = getDb(req);
    const {
      slug, name_en, name_ru, subtitle_en, subtitle_ru,
      by_line_en, by_line_ru, price, currency, period,
      badge_en, badge_ru, features, cta_en, cta_ru, cta_url,
      is_featured, is_visible, sort_order
    } = req.body;

    if (!slug || !name_en || !price) {
      return res.status(400).json({ error: 'slug, name_en, price required' });
    }

    if (!db) {
      const item = {
        id: nextId++, slug, name_en, name_ru: name_ru || name_en,
        subtitle_en, subtitle_ru, by_line_en, by_line_ru,
        price: parseInt(price), currency: currency || 'USD',
        period: period || 'one-time', badge_en, badge_ru,
        features: features || [], cta_en: cta_en || 'Get Access',
        cta_ru: cta_ru || 'Получить доступ', cta_url: cta_url || '#',
        is_featured: !!is_featured, is_visible: is_visible !== false,
        sort_order: sort_order || 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      memStore.push(item);
      return res.status(201).json(item);
    }

    const { rows } = await db.query(
      `INSERT INTO offerings
        (slug,name_en,name_ru,subtitle_en,subtitle_ru,by_line_en,by_line_ru,
         price,currency,period,badge_en,badge_ru,features,cta_en,cta_ru,cta_url,
         is_featured,is_visible,sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
       RETURNING *`,
      [slug, name_en, name_ru || name_en, subtitle_en, subtitle_ru,
       by_line_en, by_line_ru, parseInt(price), currency || 'USD',
       period || 'one-time', badge_en, badge_ru,
       JSON.stringify(features || []), cta_en || 'Get Access',
       cta_ru || 'Получить доступ', cta_url || '#',
       !!is_featured, is_visible !== false, sort_order || 0]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/offerings/:id — update [admin]
router.put('/:id', requireAuth, async (req, res) => {
  try {
    const db = getDb(req);
    const id = parseInt(req.params.id);
    const fields = req.body;

    if (!db) {
      const idx = memStore.findIndex(o => o.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Not found' });
      memStore[idx] = { ...memStore[idx], ...fields, id, updated_at: new Date().toISOString() };
      return res.json(memStore[idx]);
    }

    const allowed = [
      'slug','name_en','name_ru','subtitle_en','subtitle_ru',
      'by_line_en','by_line_ru','price','currency','period',
      'badge_en','badge_ru','features','cta_en','cta_ru','cta_url',
      'is_featured','is_visible','sort_order'
    ];
    const sets = [];
    const vals = [];
    let i = 1;
    for (const key of allowed) {
      if (key in fields) {
        sets.push(`${key} = $${i++}`);
        vals.push(key === 'features' ? JSON.stringify(fields[key]) : fields[key]);
      }
    }
    if (sets.length === 0) return res.status(400).json({ error: 'No valid fields' });
    vals.push(id);
    const { rows } = await db.query(
      `UPDATE offerings SET ${sets.join(', ')} WHERE id = $${i} RETURNING *`,
      vals
    );
    if (!rows[0]) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/offerings/:id [admin]
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const db = getDb(req);
    const id = parseInt(req.params.id);
    if (!db) {
      const idx = memStore.findIndex(o => o.id === id);
      if (idx === -1) return res.status(404).json({ error: 'Not found' });
      memStore.splice(idx, 1);
      return res.json({ ok: true });
    }
    const { rowCount } = await db.query('DELETE FROM offerings WHERE id = $1', [id]);
    if (!rowCount) return res.status(404).json({ error: 'Not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
