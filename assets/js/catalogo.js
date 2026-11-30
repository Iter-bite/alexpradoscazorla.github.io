const products = [
  { id: 'switch-16', category: 'red', label: 'Red cableada', name: 'Switch gestionable 16 puertos', detail: 'Gigabit Ethernet y VLAN para organizar la red de una oficina.', cents: 14990, image: 'switch-cutout.svg' },
  { id: 'router-gateway', category: 'red', label: 'Red cableada', name: 'Router Gigabit', detail: 'Router de oficina con puertos Gigabit, VPN y cortafuegos integrado.', cents: 9990, image: 'router-cutout.svg' },
  { id: 'wifi-6', category: 'red', label: 'Wi‑Fi', name: 'Punto de acceso Wi‑Fi 6', detail: 'Equipo de techo para ampliar la cobertura en oficinas y aulas.', cents: 11990, image: 'wifi.svg' },
  { id: 'rack-12u', category: 'infra', label: 'Infraestructura', name: 'Armario rack mural 12U', detail: 'Armario de 19 pulgadas para ordenar equipos y paneles de conexión.', cents: 21990, image: 'rack-cutout.svg' },
  { id: 'sai-1000', category: 'infra', label: 'Alimentación', name: 'SAI 1000 VA', detail: 'Alimentación de respaldo para equipos de red ante cortes breves.', cents: 15990, image: 'ups.svg' },
  { id: 'cable-cat6', category: 'infra', label: 'Cableado', name: 'Latiguillo Cat 6 · 3 m', detail: 'Cable Ethernet de cobre para conectar un equipo, una toma o un switch.', cents: 590, image: 'cables.svg' },
  { id: 'nas-2', category: 'almacenamiento', label: 'Almacenamiento', name: 'NAS de dos bahías', detail: 'Almacenamiento en red para archivos compartidos y copias de seguridad.', cents: 28990, image: 'nas-cutout.svg' },
  { id: 'rpi-kit', category: 'infra', label: 'Microordenadores', name: 'Kit Raspberry Pi', detail: 'Microordenador con caja y alimentación para proyectos y pruebas.', cents: 8990, image: 'rpi-cutout.svg' },
];

const catalog = document.querySelector('[data-catalog]');
const grid = document.querySelector('[data-products]');
const results = document.querySelector('[data-results]');
const noResults = document.querySelector('[data-empty]');
const search = document.querySelector('#product-search');
const dialog = document.querySelector('[data-cart]');
const cartTrigger = document.querySelector('[data-open-cart]');
const cartCount = document.querySelector('[data-cart-count]');
const itemsList = document.querySelector('[data-cart-items]');
const emptyCart = document.querySelector('[data-cart-empty]');
const summary = document.querySelector('[data-order]');
const summaryItems = document.querySelector('[data-order-items]');
const summaryTotal = document.querySelector('[data-order-total]');
const cartFooter = document.querySelector('[data-cart-footer]');
const totalLabel = document.querySelector('[data-cart-total]');
const checkout = document.querySelector('[data-checkout]');
const status = document.querySelector('[data-cart-status]');
const formatter = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
const storageKey = 'netinfra-demo-cart-v1';
const maxQuantity = 99;
const prices = new Map(products.map(product => [product.id, product]));

function parseCart(raw) {
  try {
    const decoded = JSON.parse(raw ?? '{}');
    if (!decoded || typeof decoded !== 'object' || Array.isArray(decoded)) return new Map();
    return new Map(Object.entries(decoded).filter(([id, qty]) =>
      prices.has(id) && Number.isInteger(qty) && qty > 0 && qty <= maxQuantity));
  } catch {
    return new Map();
  }
}

function loadCart() {
  try {
    return parseCart(localStorage.getItem(storageKey));
  } catch {
    return new Map();
  }
}

let cart = loadCart();

function saveCart() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(cart)));
  } catch {
    // The demo remains usable without storage.
  }
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function price(cents) {
  return formatter.format(cents / 100);
}

function normalize(text) {
  return text.toLocaleLowerCase('es-ES').normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/[‐‑–-]/g, ' ');
}

function productCard(product) {
  const card = el('article', 'product-card');
  const visual = el('div', 'product-visual');
  const image = el('img');
  image.src = new URL('../../assets/img/' + product.image, import.meta.url);
  image.alt = '';
  image.loading = 'lazy';
  image.decoding = 'async';
  image.width = 640;
  image.height = 440;
  visual.append(image);

  const info = el('div', 'product-info');
  const actions = el('div', 'product-actions');
  const add = el('button', 'button button-dark', 'Añadir');
  add.type = 'button';
  add.dataset.add = product.id;
  add.setAttribute('aria-label', 'Añadir al carrito: ' + product.name);
  actions.append(el('strong', '', price(product.cents)), add);
  info.append(el('p', 'eyebrow', product.label), el('h3', '', product.name), el('p', '', product.detail), actions);
  card.append(visual, info);
  return card;
}

function renderProducts() {
  const category = catalog.querySelector('input[name="categoria"]:checked').value;
  const terms = normalize(search.value.trim()).split(/\s+/).filter(Boolean);
  const found = products.filter(product => {
    if (category !== 'all' && category !== product.category) return false;
    const searchable = normalize([product.label, product.name, product.detail].join(' '));
    return terms.every(word => searchable.includes(word));
  });
  results.textContent = found.length === 1 ? '1 equipo' : found.length + ' equipos';
  grid.replaceChildren(...found.map(productCard));
  noResults.hidden = found.length !== 0;
}

function renderCart() {
  const lines = [...cart].map(([id, qty]) => ({ product: prices.get(id), qty }));
  const quantity = lines.reduce((sum, line) => sum + line.qty, 0);
  const cents = lines.reduce((sum, line) => sum + line.product.cents * line.qty, 0);
  cartCount.textContent = quantity;
  cartTrigger.setAttribute('aria-label', 'Abrir carrito, ' + quantity + (quantity === 1 ? ' artículo' : ' artículos'));
  itemsList.replaceChildren(...lines.map(({ product, qty }) => {
    const line = el('li', 'cart-line');
    const actions = el('div');
    for (const [delta, label, symbol] of [[-1, 'Quitar una unidad de ', '−'], [1, 'Añadir una unidad de ', '+']]) {
      const button = el('button', '', symbol);
      button.type = 'button';
      button.dataset.item = product.id;
      button.dataset.delta = delta;
      button.setAttribute('aria-label', label + product.name);
      button.disabled = delta === 1 && qty >= maxQuantity;
      if (delta === 1) actions.append(el('output', '', String(qty)));
      actions.append(button);
    }
    line.append(el('strong', '', product.name), el('span', '', price(product.cents * qty)), actions);
    return line;
  }));
  emptyCart.hidden = quantity !== 0 || !summary.hidden;
  cartFooter.hidden = !summary.hidden;
  checkout.disabled = quantity === 0;
  totalLabel.textContent = price(cents);
}

function changeQuantity(id, delta) {
  if (!prices.has(id)) return false;
  const current = cart.get(id) ?? 0;
  const next = Math.min(maxQuantity, Math.max(0, current + delta));
  if (next === current) return false;
  if (next === 0) cart.delete(id);
  else cart.set(id, next);
  saveCart();
  renderCart();
  return true;
}

catalog.addEventListener('change', (event) => {
  if (event.target.matches('input[type="radio"]')) renderProducts();
});
search.addEventListener('input', renderProducts);
catalog.querySelector('[data-clear]').addEventListener('click', () => {
  search.value = '';
  catalog.querySelector('input[value="all"]').checked = true;
  renderProducts();
  search.focus();
});

grid.addEventListener('click', (event) => {
  const button = event.target.closest('[data-add]');
  if (!button) return;
  const product = prices.get(button.dataset.add);
  if (!changeQuantity(product.id, 1)) {
    status.textContent = 'Has alcanzado el máximo de unidades de ' + product.name + '.';
    return;
  }
  status.textContent = product.name + ' añadido al carrito.';
  button.textContent = 'Añadido ✓';
  clearTimeout(button.animationTimer);
  button.animationTimer = setTimeout(() => { button.textContent = 'Añadir'; }, 1100);
});

cartTrigger.addEventListener('click', () => {
  summary.hidden = true;
  renderCart();
  dialog.showModal();
});

itemsList.addEventListener('click', (event) => {
  const button = event.target.closest('[data-item]');
  if (!button) return;
  const { item, delta } = button.dataset;
  if (!changeQuantity(item, Number(delta))) return;
  const next = itemsList.querySelector('[data-item="' + item + '"][data-delta="' + delta + '"]:not(:disabled)')
    ?? itemsList.querySelector('button:not(:disabled)')
    ?? dialog.querySelector('.icon-button');
  next.focus();
});

checkout.addEventListener('click', () => {
  if (!cart.size) return;
  let cents = 0;
  summaryItems.replaceChildren(...[...cart].map(([id, qty]) => {
    const product = prices.get(id);
    cents += product.cents * qty;
    return el('li', '', qty + ' × ' + product.name + ' · ' + price(product.cents * qty));
  }));
  summaryTotal.textContent = 'Total orientativo: ' + price(cents);
  cart.clear();
  saveCart();
  summary.hidden = false;
  renderCart();
  summary.focus();
});

window.addEventListener('storage', (event) => {
  if (event.key === storageKey || event.key === null) {
    cart = loadCart();
    renderCart();
  }
});

renderProducts();
renderCart();
catalog.hidden = false;
cartTrigger.hidden = false;
