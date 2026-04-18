import { menu }           from './menu.js';
import { Cart }           from './cart.js';
import { sendOrderEmail } from './email.js';
import { SHOP_CONFIG }    from './config.js';

// ── Constants ─────────────────────────────────────────────────────────────────
const STORAGE_KEY = 'dias-coffee-order-counts';
const AVAIL_KEY   = 'dias-coffee-availability';

const CATEGORY_ACCENT = {
  'Signature':  'pink',
  'Espresso':   'peach',
  'Milk Based': 'blue',
  'Specialty':  'mauve',
  'Cold':       'sky',
  'Tea':        'green',
};

// ── State ─────────────────────────────────────────────────────────────────────
const cart = new Cart();
let activeCategory = 'all';

// ── Init ──────────────────────────────────────────────────────────────────────
export function init() {
  loadOrderCounts();
  loadAvailability();
  setGreeting();
  buildCategoryTabs();
  renderMenu();
  setupEvents();
  updateCartBadge();
  checkBirthday();
}

// ── Persist order counts in localStorage ─────────────────────────────────────
function loadOrderCounts() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    menu.forEach(drink => {
      if (saved[drink.name]) drink.timesOrdered = saved[drink.name];
    });
  } catch {}
}

function saveOrderCounts() {
  const data = {};
  menu.forEach(d => { data[d.name] = d.timesOrdered; });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// ── Persist availability in localStorage ──────────────────────────────────────
function loadAvailability() {
  try {
    const saved = JSON.parse(localStorage.getItem(AVAIL_KEY) || '{}');
    menu.forEach(drink => {
      if (drink.name in saved) drink.available = saved[drink.name];
    });
  } catch {}
}

function saveAvailability() {
  const data = {};
  menu.forEach(d => { data[d.name] = d.available; });
  localStorage.setItem(AVAIL_KEY, JSON.stringify(data));
}

// ── Greeting ──────────────────────────────────────────────────────────────────
function setGreeting() {
  const h = new Date().getHours();
  const greeting =
    h < 5  ? 'Up late?' :
    h < 12 ? 'Good morning' :
    h < 17 ? 'Good afternoon' :
    h < 21 ? 'Good evening' : 'Night owl?';

  document.getElementById('greeting').textContent = greeting;
}

// ── Category Tabs ─────────────────────────────────────────────────────────────
function buildCategoryTabs() {
  const categories = ['All', ...new Set(menu.map(d => d.category))];
  const container  = document.getElementById('categoryTabs');

  categories.forEach(cat => {
    const btn = document.createElement('button');
    btn.className   = 'category-tab' + (cat.toLowerCase() === activeCategory ? ' active' : '');
    btn.textContent = cat;
    btn.dataset.category = cat.toLowerCase();
    btn.addEventListener('click', () => {
      activeCategory = cat.toLowerCase();
      document.querySelectorAll('.category-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderMenu();
    });
    container.appendChild(btn);
  });
}

// ── Menu ──────────────────────────────────────────────────────────────────────
function renderMenu() {
  const grid     = document.getElementById('menuGrid');
  const filtered = activeCategory === 'all'
    ? menu
    : menu.filter(d => d.category.toLowerCase() === activeCategory);

  grid.innerHTML = '';
  grid.appendChild(createRandomCard(filtered));
  filtered.forEach(drink => grid.appendChild(createDrinkCard(drink)));
}

// ── Random Drink Card ─────────────────────────────────────────────────────────
function createRandomCard(pool) {
  const card = document.createElement('article');
  card.className = 'drink-card random-card';
  card.dataset.accent = 'yellow';

  card.innerHTML = `
    <div class="card-icon random-icon">
      <span aria-hidden="true">🎲</span>
    </div>
    <div class="card-body">
      <div class="card-top">
        <h3 class="drink-name">Surprise Me</h3>
        <span class="drink-price">???</span>
      </div>
      <p class="drink-desc">Not sure what to get? Let fate decide — we'll pick something delicious for you.</p>
      <div class="card-bottom">
        <span class="drink-meta">${pool.filter(d => d.available).length} options</span>
        <button class="add-btn" aria-label="Pick a random drink">Roll 🎲</button>
      </div>
    </div>
  `;

  card.querySelector('.add-btn').addEventListener('click', () => {
    const available = pool.filter(d => d.available);
    if (!available.length) { showToast('No drinks available right now!'); return; }
    const pick = available[Math.floor(Math.random() * available.length)];
    cart.add(pick);
    updateCartBadge();
    pulseBadge();
    flashCard(card);
    showToast(`Added: ${pick.name} ${pick.emoji}`);
    // spin the dice
    const dice = card.querySelector('.random-icon span');
    dice.classList.remove('spin');
    void dice.offsetWidth;
    dice.classList.add('spin');
  });

  return card;
}

// ── Drink Card ────────────────────────────────────────────────────────────────
function createDrinkCard(drink) {
  const accent = CATEGORY_ACCENT[drink.category] || 'mauve';
  const card   = document.createElement('article');
  card.className = 'drink-card';
  card.dataset.accent = accent;

  const orderedLabel = drink.timesOrdered > 0
    ? `Ordered ${drink.timesOrdered} time${drink.timesOrdered !== 1 ? 's' : ''}`
    : `${drink.ingredients.length} ingredient${drink.ingredients.length !== 1 ? 's' : ''}`;

  const imgHtml = drink.image
    ? `<img class="card-drink-img" src="${drink.image}" alt="${drink.name}" loading="lazy" />`
    : `<div class="card-img-placeholder"><span aria-hidden="true">${drink.emoji}</span></div>`;

  const availClass = drink.available ? 'available' : 'unavailable';
  const availIcon  = drink.available ? '✓' : '✕';
  const availText  = drink.available ? 'Available' : 'Unavailable';

  if (!drink.available) card.classList.add('unavailable');

  card.innerHTML = `
    <div class="card-media">
      ${imgHtml}
      <button class="availability-badge ${availClass}" aria-label="Toggle availability for ${drink.name}">
        <span aria-hidden="true">${availIcon}</span>${availText}
      </button>
    </div>
    <div class="card-body">
      <div class="card-top">
        <h3 class="drink-name">${drink.name}</h3>
        <span class="drink-price">$${drink.cost.toFixed(2)}</span>
      </div>
      <p class="drink-desc">${drink.description}</p>
      <div class="card-bottom">
        <span class="drink-meta">${orderedLabel}</span>
        <div class="card-actions">
          <button class="info-btn" aria-label="View ingredients for ${drink.name}">ⓘ</button>
          <button class="add-btn" aria-label="Add ${drink.name} to order" ${drink.available ? '' : 'disabled'}>Add +</button>
        </div>
      </div>
    </div>
  `;

  if (drink.image) {
    card.querySelector('.card-drink-img').addEventListener('error', function () {
      const placeholder = document.createElement('div');
      placeholder.className = 'card-img-placeholder';
      placeholder.innerHTML = `<span aria-hidden="true">${drink.emoji}</span>`;
      this.replaceWith(placeholder);
    });
  }

  card.querySelector('.availability-badge').addEventListener('click', e => {
    e.stopPropagation();
    drink.available = !drink.available;
    saveAvailability();
    const badge = card.querySelector('.availability-badge');
    const avail = drink.available;
    badge.className = `availability-badge ${avail ? 'available' : 'unavailable'}`;
    badge.innerHTML = `<span aria-hidden="true">${avail ? '✓' : '✕'}</span>${avail ? 'Available' : 'Unavailable'}`;
    card.classList.toggle('unavailable', !avail);
    card.querySelector('.add-btn').disabled = !avail;
  });

  card.querySelector('.info-btn').addEventListener('click', e => {
    e.stopPropagation();
    openIngredients(drink);
  });

  card.querySelector('.add-btn').addEventListener('click', () => {
    if (!drink.available) return;
    cart.add(drink);
    updateCartBadge();
    pulseBadge();
    flashCard(card);
  });

  return card;
}

function flashCard(card) {
  card.classList.add('added');
  setTimeout(() => card.classList.remove('added'), 600);
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function showToast(message) {
  const existing = document.getElementById('toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id          = 'toast';
  toast.className   = 'toast';
  toast.textContent = message;
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);

  // trigger animation
  requestAnimationFrame(() => toast.classList.add('toast--show'));
  setTimeout(() => {
    toast.classList.remove('toast--show');
    setTimeout(() => toast.remove(), 400);
  }, 2800);
}

// ── Cart Badge ────────────────────────────────────────────────────────────────
function updateCartBadge() {
  const count = cart.itemCount;
  const badge = document.getElementById('cartCount');
  badge.textContent = count;
  badge.hidden = count === 0;
}

function pulseBadge() {
  const badge = document.getElementById('cartCount');
  badge.classList.remove('pulse');
  void badge.offsetWidth;
  badge.classList.add('pulse');
}

// ── Event Wiring ──────────────────────────────────────────────────────────────
function setupEvents() {
  document.getElementById('cartToggle').addEventListener('click', openCart);
  document.getElementById('cartOverlay').addEventListener('click', closeCart);
  document.getElementById('closeCart').addEventListener('click', closeCart);
  document.getElementById('checkoutBtn').addEventListener('click', placeOrder);
  document.getElementById('closeOrder').addEventListener('click', closeOrderOverlay);

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeCart();
      closeOrderOverlay();
      closeIngredients();
    }
  });

  document.getElementById('closeIngredients').addEventListener('click', closeIngredients);
  document.getElementById('ingredientOverlay').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeIngredients();
  });
  document.getElementById('closeBirthday').addEventListener('click', closeBirthdayOverlay);
}

// ── Cart Drawer ───────────────────────────────────────────────────────────────
function openCart() {
  renderCartItems();
  document.getElementById('cartDrawer').classList.add('open');
  document.getElementById('cartOverlay').classList.add('visible');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('visible');
  document.body.style.overflow = '';
}

function renderCartItems() {
  const container = document.getElementById('cartItems');
  const items     = cart.toArray();

  document.getElementById('checkoutBtn').disabled = cart.isEmpty;

  if (cart.isEmpty) {
    container.innerHTML = `
      <div class="empty-cart">
        <span aria-hidden="true">☕</span>
        <p>Your order is empty</p>
        <p class="empty-sub">Add something delicious above!</p>
      </div>`;
    document.getElementById('cartTotal').textContent = '$0.00';
    return;
  }

  container.innerHTML = '';
  items.forEach(({ drink, quantity }) => {
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <div class="cart-item-info">
        <span class="cart-item-emoji" aria-hidden="true">${drink.emoji}</span>
        <div>
          <p class="cart-item-name">${drink.name}</p>
          <p class="cart-item-unit">$${drink.cost.toFixed(2)} ea</p>
        </div>
      </div>
      <div class="qty-controls">
        <button class="qty-btn" data-action="minus" aria-label="Remove one ${drink.name}">−</button>
        <span class="qty-val" aria-live="polite">${quantity}</span>
        <button class="qty-btn" data-action="plus"  aria-label="Add one ${drink.name}">+</button>
      </div>
    `;

    el.querySelector('[data-action="minus"]').addEventListener('click', () => {
      cart.remove(drink.name);
      updateCartBadge();
      renderCartItems();
    });
    el.querySelector('[data-action="plus"]').addEventListener('click', () => {
      cart.add(drink);
      updateCartBadge();
      renderCartItems();
    });

    container.appendChild(el);
  });

  document.getElementById('cartTotal').textContent = `$${cart.total.toFixed(2)}`;
}

// ── Order Flow ────────────────────────────────────────────────────────────────
async function placeOrder() {
  if (cart.isEmpty) return;

  const snapshot = cart.toArray().map(({ drink, quantity }) => ({ drink, quantity }));
  const total    = cart.total;

  snapshot.forEach(({ drink, quantity }) => drink.order(quantity));
  saveOrderCounts();

  closeCart();
  cart.clear();
  updateCartBadge();
  renderMenu();

  showOrderOverlay();

  try {
    await sendOrderEmail(snapshot, total);
  } catch (err) {
    console.error('[Dias Coffee] Email send failed:', err);
  }
}

function showOrderOverlay() {
  document.getElementById('orderOverlay').classList.add('visible');
  document.body.style.overflow = 'hidden';
}

function closeOrderOverlay() {
  document.getElementById('orderOverlay').classList.remove('visible');
  document.body.style.overflow = '';
}

// ── Ingredient Modal ──────────────────────────────────────────────────────────
function openIngredients(drink) {
  document.getElementById('ingredientTitle').textContent = drink.name;

  const list = document.getElementById('ingredientList');
  list.innerHTML = '';
  drink.ingredients.forEach(({ ingredient, serving }) => {
    const li = document.createElement('li');
    li.className = 'ingredient-row';
    li.innerHTML = `
      <span class="ing-name">${ingredient.name}</span>
      <span class="ing-serving">${serving}</span>
    `;
    list.appendChild(li);
  });

  const overlay = document.getElementById('ingredientOverlay');
  overlay.removeAttribute('aria-hidden');
  overlay.classList.add('visible');
  document.body.style.overflow = 'hidden';
}

function closeIngredients() {
  const overlay = document.getElementById('ingredientOverlay');
  overlay.classList.remove('visible');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

// ── Birthday ──────────────────────────────────────────────────────────────────
function checkBirthday() {
  const now = new Date();
  if (now.getMonth() === 3 && now.getDate() === 11) { // April 11
    createConfetti();
    const overlay = document.getElementById('birthdayOverlay');
    overlay.removeAttribute('aria-hidden');
    overlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
  }
}

function closeBirthdayOverlay() {
  const overlay = document.getElementById('birthdayOverlay');
  overlay.classList.remove('visible');
  overlay.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function createConfetti() {
  const container = document.getElementById('confettiContainer');
  const colors = ['#f5c2e7','#cba6f7','#f38ba8','#fab387','#f9e2af','#a6e3a1','#89b4fa','#89dceb','#f2cdcd'];
  for (let i = 0; i < 120; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    const size = 6 + Math.random() * 8;
    piece.style.cssText = `
      left: ${Math.random() * 100}%;
      width: ${size}px;
      height: ${size}px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      animation: confetti-fall ${2 + Math.random() * 2.5}s linear ${Math.random() * 2.5}s both;
    `;
    container.appendChild(piece);
  }
}
