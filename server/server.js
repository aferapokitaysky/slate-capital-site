require('dotenv').config();
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 8000;

app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: true, credentials: true }));

let dbPool = null;
async function connectDb() {
  try {
    const { Pool } = require('pg');
    const pool = new Pool({
      host:     process.env.DB_HOST     || 'localhost',
      port:     parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_NAME     || 'slate_trading',
      user:     process.env.DB_USER     || 'slate_user',
      password: process.env.DB_PASSWORD || 'slate_pass',
      connectionTimeoutMillis: 3000,
    });
    await pool.query('SELECT 1');
    dbPool = pool;
    app.set('db', pool);
    console.log('✅ PostgreSQL connected');

    try {
      const bcrypt = require('bcrypt');
      const adminEmail = process.env.ADMIN_EMAIL || 'admin@slate.com';
      const adminPass = process.env.ADMIN_PASSWORD || 'ChangeMe!2025';
      const hash = await bcrypt.hash(adminPass, 12);
      await pool.query(`
        INSERT INTO users (email, password_hash)
        VALUES ($1, $2)
        ON CONFLICT (email)
        DO UPDATE SET password_hash = EXCLUDED.password_hash
      `, [adminEmail, hash]);
      console.log(`✅ Admin credentials synced to DB (${adminEmail})`);
    } catch (syncErr) {
      console.warn('⚠️  Could not sync admin credentials to DB (table might not exist yet):', syncErr.message);
    }
  } catch (err) {
    console.warn('⚠️  PostgreSQL not available — using in-memory store:', err.message);
    app.set('db', null);
  }
}

app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api/auth',      require('./routes/auth'));
app.use('/api/offerings', require('./routes/offerings'));

app.get('/api/config', (req, res) => {
  res.json({
    ga_id: process.env.GA_MEASUREMENT_ID || null
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'slate-trading',
    db: dbPool ? 'postgresql' : 'memory',
    time: new Date().toISOString(),
  });
});

app.get('/admin*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'admin', 'index.html'));
});

app.get('*', (req, res) => {
  const fs = require('fs');
  const filePath = path.join(__dirname, '..', 'public', 'index.html');
  fs.readFile(filePath, 'utf8', (err, html) => {
    if (err) {
      return res.status(500).send('Server Error');
    }
    if (req.path.startsWith('/en')) {
      const enHtml = html
        .replace('lang="ru"', 'lang="en"')
        .replace(
          '<title>Slate — Профессиональное обучение трейдингу | Живые разборы рынка, Менторинг и Discord-сообщество</title>',
          '<title>Slate — Professional Trading Education | Live Market Analysis, Mentoring & Discord Community</title>'
        )
        .replace(
          '<meta name="description" content="Slate — топовая школа трейдинга с 4+ летним опытом. 17 технических модулей, 4+ живых стрима в неделю, индивидуальный менторинг, закрытый Discord и подготовка к Prop Trading Challenge. Торгуй системно — с первого дня."/>',
          '<meta name="description" content="Slate — premier trading school with 4+ years of experience. 17 technical modules, 4+ weekly live streams, private mentorship, Discord community, and Prop Trading Challenge preparation. Trade systematically from day one."/>'
        )
        .replace(
          '<meta property="og:title" content="Slate — Профессиональное обучение трейдингу | Живые разборы и Менторинг"/>',
          '<meta property="og:title" content="Slate — Professional Trading Education | Live Analysis & Mentorship"/>'
        )
        .replace(
          '<meta property="og:description" content="Торгуй системно с первого дня: 17 модулей, 4+ стрима в неделю, индивидуальный менторинг, закрытый Discord и подготовка к Prop Trading Challenge. Живые разборы рынка каждую неделю."/>',
          '<meta property="og:description" content="Trade systematically from day one: 17 modules, 4+ weekly streams, private mentorship, Discord community, and Prop Trading Challenge preparation. Weekly live market analysis."/>'
        )
        .replace(
          '<meta name="twitter:title" content="Slate — Профессиональное обучение трейдингу"/>',
          '<meta name="twitter:title" content="Slate — Professional Trading Education"/>'
        )
        .replace(
          '<meta name="twitter:description" content="17 технических модулей, 4+ живых стрима в неделю, менторинг и закрытый Discord. Формируй настоящую торговую систему — не набор индикаторов. Присоединяйся к Slate."/>',
          '<meta name="twitter:description" content="17 technical modules, 4+ weekly live streams, mentorship and private Discord. Build a real trading system, not just a set of indicators. Join Slate."/>'
        );
      return res.send(enHtml);
    }
    res.send(html);
  });
});

connectDb().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`✅ Slate Trading server → http://0.0.0.0:${PORT}`);
    console.log(`   Admin panel          → http://localhost:${PORT}/admin`);
  });
});
