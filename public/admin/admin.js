// ─── Slate Admin Panel Logic ─────────────────────────────

let offeringsCache = [];
let adminLang = localStorage.getItem('slate-admin-lang') || 'en';

// Translations Dictionary for Admin Panel
const adminTranslations = {
  en: {
    adm_signin: 'Sign In',
    adm_login_desc: 'Access the manager to update offerings and prices.',
    adm_email: 'Email Address',
    adm_pass: 'Password',
    adm_auth: 'Authenticate',
    adm_title: 'Slate Management',
    adm_logout: 'Sign Out',
    adm_control_room: 'Offerings Control Room',
    adm_create_btn: '+ Create Offering',
    adm_edit_title: 'Edit Offering',
    label_slug: 'Slug (URL Key)',
    label_featured: 'Featured Card',
    label_visible: 'Visible on Site',
    label_name_en: 'Name (EN)',
    label_name_ru: 'Name (RU)',
    label_sub_en: 'Subtitle (EN)',
    label_sub_ru: 'Subtitle (RU)',
    label_by_en: 'By-line (EN)',
    label_by_ru: 'By-line (RU)',
    label_price: 'Price (in cents, e.g. 100000 = $1000)',
    label_period: 'Period Type',
    opt_onetime: 'One-time payment',
    opt_monthly: 'Monthly subscription',
    label_badge_en: 'Badge text (EN)',
    label_badge_ru: 'Badge text (RU)',
    label_cta_en: 'CTA Button (EN)',
    label_cta_ru: 'CTA Button (RU)',
    label_cta_url: 'CTA URL Link / Target',
    label_sort: 'Sort Order',
    label_features: 'Features List',
    btn_add_feature: '+ Add Feature Line',
    btn_cancel: 'Cancel',
    btn_save: 'Save Changes',
    confirm_delete: 'Are you sure you want to permanently delete this offering?',
    delete_failed: 'Delete failed',
    network_error: 'Network connection error',
    save_failed: 'Save failed',
    login_failed: 'Login failed',
    btn_edit_lbl: 'Edit',
    btn_delete_lbl: 'Delete',
    adm_preview_title: 'Card Preview'
  },
  ru: {
    adm_signin: 'Вход в панель',
    adm_login_desc: 'Доступ к управлению программами обучения и ценами.',
    adm_email: 'Email адрес',
    adm_pass: 'Пароль',
    adm_auth: 'Авторизоваться',
    adm_title: 'Управление Slate',
    adm_logout: 'Выйти',
    adm_control_room: 'Панель управления программами',
    adm_create_btn: '+ Создать предложение',
    adm_edit_title: 'Редактировать предложение',
    label_slug: 'Ярлык (Slug URL)',
    label_featured: 'Рекомендуемая карточка (Featured)',
    label_visible: 'Показывать на сайте',
    label_name_en: 'Название (EN)',
    label_name_ru: 'Название (RU)',
    label_sub_en: 'Подзаголовок (EN)',
    label_sub_ru: 'Подзаголовок (RU)',
    label_by_en: 'Подпись автора (EN)',
    label_by_ru: 'Подпись автора (RU)',
    label_price: 'Цена (в центах, например 100000 = $1000)',
    label_period: 'Период оплаты',
    opt_onetime: 'Разовый платеж',
    opt_monthly: 'Ежемесячная подписка',
    label_badge_en: 'Текст плашки (EN)',
    label_badge_ru: 'Текст плашки (RU)',
    label_cta_en: 'Кнопка действия (EN)',
    label_cta_ru: 'Кнопка действия (RU)',
    label_cta_url: 'Ссылка/якорь кнопки действия',
    label_sort: 'Порядок сортировки',
    label_features: 'Список преимуществ (Features)',
    btn_add_feature: '+ Добавить преимущество',
    btn_cancel: 'Отмена',
    btn_save: 'Сохранить изменения',
    confirm_delete: 'Вы уверены, что хотите безвозвратно удалить это предложение?',
    delete_failed: 'Ошибка удаления',
    network_error: 'Ошибка сетевого подключения',
    save_failed: 'Ошибка сохранения изменений',
    login_failed: 'Неверные учетные данные',
    btn_edit_lbl: 'Редактировать',
    btn_delete_lbl: 'Удалить',
    adm_preview_title: 'Предпросмотр карточки'
  }
};

// Toggle Admin Language
window.setAdminLang = function(l) {
  adminLang = l;
  localStorage.setItem('slate-admin-lang', l);
  document.getElementById('btn-en').classList.toggle('active', l === 'en');
  document.getElementById('btn-ru').classList.toggle('active', l === 'ru');

  const dict = adminTranslations[l];
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.getAttribute('data-i18n');
    if (dict[k] !== undefined) {
      if (el.tagName === 'INPUT' && el.type === 'submit') {
        el.value = dict[k];
      } else {
        el.textContent = dict[k];
      }
    }
  });

  // Re-render offerings list to update buttons
  renderOfferingsList(offeringsCache);
};

// DOM Elements
const loginContainer = document.getElementById('login-container');
const dashboardContainer = document.getElementById('dashboard-container');
const loginForm = document.getElementById('login-form');
const loginEmail = document.getElementById('login-email');
const loginPassword = document.getElementById('login-password');
const loginError = document.getElementById('login-error');
const userDisplay = document.getElementById('user-display');
const logoutBtn = document.getElementById('logout-btn');
const offeringsList = document.getElementById('offerings-list');

const createNewBtn = document.getElementById('create-new-btn');
const offeringModal = document.getElementById('offering-modal');
const closeModalBtn = document.getElementById('close-modal-btn');
const cancelModalBtn = document.getElementById('cancel-modal-btn');
const offeringForm = document.getElementById('offering-form');
const modalTitle = document.getElementById('modal-title');

// Form inputs
const offId = document.getElementById('off-id');
const offSlug = document.getElementById('off-slug');
const offFeatured = document.getElementById('off-featured');
const offVisible = document.getElementById('off-visible');
const offNameEn = document.getElementById('off-name-en');
const offNameRu = document.getElementById('off-name-ru');
const offSubEn = document.getElementById('off-sub-en');
const offSubRu = document.getElementById('off-sub-ru');
const offByEn = document.getElementById('off-by-en');
const offByRu = document.getElementById('off-by-ru');
const offPrice = document.getElementById('off-price');
const offPeriod = document.getElementById('off-period');
const offBadgeEn = document.getElementById('off-badge-en');
const offBadgeRu = document.getElementById('off-badge-ru');
const offCtaEn = document.getElementById('off-cta-en');
const offCtaRu = document.getElementById('off-cta-ru');
const offCtaUrl = document.getElementById('off-cta-url');
const offSort = document.getElementById('off-sort');
const featuresListInputs = document.getElementById('features-list-inputs');
const addFeatureBtn = document.getElementById('add-feature-btn');
const formError = document.getElementById('form-error');
const liveCardPreview = document.getElementById('live-card-preview');
const prevLangEn = document.getElementById('prev-lang-en');
const prevLangRu = document.getElementById('prev-lang-ru');
let previewLang = 'en';

// Auth state check on load
async function checkAuth() {
  try {
    const res = await fetch('/api/auth/me');
    if (res.ok) {
      const user = await res.json();
      showDashboard(user.email);
    } else {
      showLogin();
    }
  } catch (err) {
    showLogin();
  }
}

function showLogin() {
  loginContainer.classList.remove('hidden');
  dashboardContainer.classList.add('hidden');
}

function showDashboard(email) {
  loginContainer.classList.add('hidden');
  dashboardContainer.classList.remove('hidden');
  userDisplay.textContent = email;
  loadOfferings();
}

// Login
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginError.textContent = '';
  try {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: loginEmail.value, password: loginPassword.value })
    });
    const data = await res.json();
    if (res.ok) {
      showDashboard(data.email);
    } else {
      loginError.textContent = data.error || adminTranslations[adminLang].login_failed;
    }
  } catch (err) {
    loginError.textContent = adminTranslations[adminLang].network_error;
  }
});

// Logout
logoutBtn.addEventListener('click', async () => {
  try {
    await fetch('/api/auth/logout', { method: 'POST' });
    showLogin();
  } catch (err) {
    showLogin();
  }
});

// Load offerings
async function loadOfferings() {
  try {
    const res = await fetch('/api/offerings/all');
    if (!res.ok) throw new Error('Unauthorised or API Error');
    offeringsCache = await res.json();
    renderOfferingsList(offeringsCache);
  } catch (err) {
    console.error(err);
    if (err.message.includes('Unauthorised')) showLogin();
  }
}

// Render list
function renderOfferingsList(offerings) {
  offeringsList.innerHTML = '';
  if (offerings.length === 0) {
    offeringsList.innerHTML = `<p class="text-muted" style="text-align: center; padding: 24px;">${adminLang === 'ru' ? 'Нет предложений.' : 'No offerings created yet.'}</p>`;
    return;
  }

  const dict = adminTranslations[adminLang];

  offerings.forEach(o => {
    const item = document.createElement('div');
    item.className = 'offering-item';

    const priceFormatted = (o.price / 100).toLocaleString('en-US', { style: 'currency', currency: o.currency || 'USD', maximumFractionDigits: 0 });
    const periodText = o.period === 'monthly' ? (adminLang === 'ru' ? '/ мес' : '/ mo') : (adminLang === 'ru' ? 'единовременно' : 'one-time');

    item.innerHTML = `
      <div class="offering-item-info">
        <h3>
          ${o.name_en} / ${o.name_ru}
          ${o.is_featured ? '<span class="badge-featured">Featured</span>' : ''}
          ${!o.is_visible ? '<span class="badge-hidden">Hidden</span>' : ''}
        </h3>
        <p>Slug: <code>${o.slug}</code> | Sort: ${o.sort_order || 0} | By: ${o.by_line_en || 'none'}</p>
      </div>
      <div class="offering-price-tag">
        ${priceFormatted} <span style="font-size: 0.8rem; font-weight: normal; color: var(--text-muted);">${periodText}</span>
      </div>
      <div class="offering-item-actions">
        <button class="btn btn-outline btn-sm edit-btn" data-id="${o.id}">${dict.btn_edit_lbl}</button>
        <button class="btn btn-danger btn-sm delete-btn" data-id="${o.id}">${dict.btn_delete_lbl}</button>
      </div>
    `;

    // Bind action events
    item.querySelector('.edit-btn').addEventListener('click', () => openEditModal(o.id));
    item.querySelector('.delete-btn').addEventListener('click', () => deleteOffering(o.id));

    offeringsList.appendChild(item);
  });
}

// Features List Renderer
function renderFeatureInputs(features = []) {
  featuresListInputs.innerHTML = '';
  features.forEach((f, idx) => {
    addFeatureRow(f.en || '', f.ru || '');
  });
}

function addFeatureRow(en = '', ru = '') {
  const row = document.createElement('div');
  row.className = 'feature-input-row';
  row.innerHTML = `
    <input type="text" class="feature-en" placeholder="Feature text (EN)" value="${en.replace(/"/g, '&quot;')}" required>
    <input type="text" class="feature-ru" placeholder="Текст фичи (RU)" value="${ru.replace(/"/g, '&quot;')}" required>
    <button type="button" class="remove-feature-btn">&times;</button>
  `;
  row.querySelector('.remove-feature-btn').addEventListener('click', () => {
    row.remove();
    updateLivePreview();
  });
  row.querySelectorAll('input').forEach(inp => {
    inp.addEventListener('input', updateLivePreview);
  });
  featuresListInputs.appendChild(row);
}

addFeatureBtn.addEventListener('click', () => {
  addFeatureRow();
  updateLivePreview();
});

// Delete
async function deleteOffering(id) {
  if (!confirm(adminTranslations[adminLang].confirm_delete)) return;
  try {
    const res = await fetch(`/api/offerings/${id}`, { method: 'DELETE' });
    if (res.ok) {
      loadOfferings();
    } else {
      alert(adminTranslations[adminLang].delete_failed);
    }
  } catch (err) {
    alert(adminTranslations[adminLang].network_error);
  }
}

// Modal open/close
function openModal(title) {
  modalTitle.textContent = title;
  offeringModal.classList.remove('hidden');
  formError.textContent = '';
  previewLang = adminLang;
  prevLangEn.classList.toggle('active', previewLang === 'en');
  prevLangRu.classList.toggle('active', previewLang === 'ru');
  updateLivePreview();
}

function closeModal() {
  offeringModal.classList.add('hidden');
}

function updateLivePreview() {
  if (!liveCardPreview) return;

  const isFeatured = offFeatured.checked;
  const name = previewLang === 'ru' ? offNameRu.value : offNameEn.value;
  const sub = previewLang === 'ru' ? offSubRu.value : offSubEn.value;
  const by = previewLang === 'ru' ? offByRu.value : offByEn.value;
  const badge = previewLang === 'ru' ? offBadgeRu.value : offBadgeEn.value;
  const cta = previewLang === 'ru' ? offCtaRu.value : offCtaEn.value;
  const ctaUrl = offCtaUrl.value || '#';
  const priceVal = parseInt(offPrice.value) || 0;

  const amount = (priceVal / 100).toLocaleString('en-US', { minimumFractionDigits: 0 });

  const features = [];
  const rows = featuresListInputs.querySelectorAll('.feature-input-row');
  rows.forEach(row => {
    const en = row.querySelector('.feature-en').value;
    const ru = row.querySelector('.feature-ru').value;
    const text = previewLang === 'ru' ? ru : en;
    if (text) {
      features.push({ en, ru });
    }
  });

  const featureItems = features.map(f => {
    const text = previewLang === 'ru' ? f.ru : f.en;
    return `<li>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">
        <circle cx="8" cy="8" r="6"/>
        <path d="M5.5 8l2 2 3-3"/>
      </svg>
      ${text}
    </li>`;
  }).join('');

  liveCardPreview.innerHTML = `
    <div class="live-preview-pane">
      <div class="offer-card ${isFeatured ? 'featured' : ''}">
        <div class="offer-head">
          ${badge ? `<div class="offer-badge">${badge}</div>` : ''}
          <div class="offer-by">${by || ''}</div>
          <div class="offer-name">${name || (previewLang === 'ru' ? 'Название предложения' : 'Offering Name')}</div>
          <div class="offer-sub">${sub || ''}</div>
          <div class="offer-price-block">
            <div class="offer-price-cur">$</div>
            <div class="offer-price">${amount}</div>
            <div class="offer-price-period"></div>
          </div>
        </div>
        <div class="offer-body">
          <ul class="offer-features">${featureItems || (previewLang === 'ru' ? '<li>Пример преимущества</li>' : '<li>Sample feature item</li>')}</ul>
          <div class="offer-cta">
            <a href="${ctaUrl}" class="btn ${isFeatured ? 'btn-gold' : 'btn-dark'} btn-lg">${cta || (previewLang === 'ru' ? 'Получить доступ' : 'Get Access')}</a>
          </div>
        </div>
      </div>
    </div>
  `;
}

closeModalBtn.addEventListener('click', closeModal);
cancelModalBtn.addEventListener('click', closeModal);

createNewBtn.addEventListener('click', () => {
  offeringForm.reset();
  offId.value = '';
  offPrice.value = 100000;
  offPeriod.value = 'one-time';
  offSort.value = 1;
  offVisible.checked = true;
  offFeatured.checked = false;
  offCtaEn.value = 'Get Access';
  offCtaRu.value = 'Получить доступ';
  offCtaUrl.value = '#community';
  featuresListInputs.innerHTML = '';
  openModal(adminLang === 'ru' ? 'Создать новое предложение' : 'Create New Offering');
});

function openEditModal(id) {
  const o = offeringsCache.find(item => item.id === id);
  if (!o) return;

  offId.value = o.id;
  offSlug.value = o.slug || '';
  offFeatured.checked = !!o.is_featured;
  offVisible.checked = !!o.is_visible;
  offNameEn.value = o.name_en || '';
  offNameRu.value = o.name_ru || '';
  offSubEn.value = o.subtitle_en || '';
  offSubRu.value = o.subtitle_ru || '';
  offByEn.value = o.by_line_en || '';
  offByRu.value = o.by_line_ru || '';
  offPrice.value = o.price || 0;
  offPeriod.value = o.period || 'one-time';
  offBadgeEn.value = o.badge_en || '';
  offBadgeRu.value = o.badge_ru || '';
  offCtaEn.value = o.cta_en || 'Get Access';
  offCtaRu.value = o.cta_ru || 'Получить доступ';
  offCtaUrl.value = o.cta_url || '#community';
  offSort.value = o.sort_order || 0;

  const features = Array.isArray(o.features) ? o.features : JSON.parse(o.features || '[]');
  renderFeatureInputs(features);

  openModal(adminLang === 'ru' ? 'Редактировать предложение' : 'Edit Offering');
}

// Form Submit (Create / Edit)
offeringForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  formError.textContent = '';

  const id = offId.value;
  const method = id ? 'PUT' : 'POST';
  const url = id ? `/api/offerings/${id}` : '/api/offerings';

  // Gather features
  const features = [];
  const rows = featuresListInputs.querySelectorAll('.feature-input-row');
  rows.forEach(row => {
    const en = row.querySelector('.feature-en').value;
    const ru = row.querySelector('.feature-ru').value;
    features.push({ en, ru });
  });

  const payload = {
    slug: offSlug.value,
    name_en: offNameEn.value,
    name_ru: offNameRu.value,
    subtitle_en: offSubEn.value,
    subtitle_ru: offSubRu.value,
    by_line_en: offByEn.value,
    by_line_ru: offByRu.value,
    price: parseInt(offPrice.value),
    period: offPeriod.value,
    currency: 'USD',
    badge_en: offBadgeEn.value,
    badge_ru: offBadgeRu.value,
    cta_en: offCtaEn.value,
    cta_ru: offCtaRu.value,
    cta_url: offCtaUrl.value,
    sort_order: parseInt(offSort.value),
    is_featured: offFeatured.checked,
    is_visible: offVisible.checked,
    features: features
  };

  try {
    const res = await fetch(url, {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (res.ok) {
      closeModal();
      loadOfferings();
    } else {
      formError.textContent = data.error || adminTranslations[adminLang].save_failed;
    }
  } catch (err) {
    formError.textContent = adminTranslations[adminLang].network_error;
  }
});

// Run auth check & lang init on initialization
document.addEventListener('DOMContentLoaded', () => {
  setAdminLang(adminLang);
  checkAuth();

  // Live preview events
  offeringForm.addEventListener('input', updateLivePreview);

  prevLangEn.addEventListener('click', () => {
    previewLang = 'en';
    prevLangEn.classList.add('active');
    prevLangRu.classList.remove('active');
    updateLivePreview();
  });

  prevLangRu.addEventListener('click', () => {
    previewLang = 'ru';
    prevLangRu.classList.add('active');
    prevLangEn.classList.remove('active');
    updateLivePreview();
  });
});
