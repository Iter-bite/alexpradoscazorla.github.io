const products = [
  {
    id: 'switch-16', category: 'red', label: 'Red cableada', name: 'Switch gestionable de 16 puertos',
    detail: 'Para conectar los puestos de una oficina y separar el tráfico por VLAN.',
    cents: 14990, image: 'switch-cutout.svg',
    specs: [['Puertos', '16 × Gigabit Ethernet'], ['Gestión', 'VLAN 802.1Q'], ['Alimentación PoE', 'No disponible']],
  },
  {
    id: 'router-gateway', category: 'red', label: 'Red cableada', name: 'Router Gigabit',
    detail: 'Conecta la red de un comercio u oficina con su conexión a Internet.',
    cents: 9990, image: 'router-cutout.svg',
    specs: [['Conexiones', '1 WAN y 4 LAN Gigabit'], ['Funciones', 'VPN y cortafuegos'], ['Conexión al operador', 'Requiere módem u ONT compatible']],
  },
  {
    id: 'wifi-6', category: 'red', label: 'Wi‑Fi', name: 'Punto de acceso Wi‑Fi 6',
    detail: 'Se instala en techo y se conecta a la red por cable Ethernet.',
    cents: 11990, image: 'wifi.svg',
    specs: [['Bandas', '2,4 y 5 GHz'], ['Alimentación', 'PoE 802.3af'], ['Para montarlo', 'Switch PoE compatible o inyector']],
  },
  {
    id: 'rack-12u', category: 'infra', label: 'Armarios y montaje', name: 'Armario rack mural 12U',
    detail: 'Para montar en pared un switch, un panel de parcheo y otros equipos de red.',
    cents: 21990, image: 'rack-cutout.svg',
    specs: [['Formato', '19 pulgadas'], ['Capacidad', '12U'], ['Montaje', 'Mural. Comprueba el fondo útil del armario']],
  },
  {
    id: 'sai-1000', category: 'infra', label: 'Alimentación', name: 'SAI 1000 VA',
    detail: 'Mantiene el router y el switch encendidos durante interrupciones breves.',
    cents: 15990, image: 'ups.svg',
    specs: [['Potencia aparente', '1000 VA'], ['Tipo', 'Interactivo'], ['Autonomía', 'Depende de la carga conectada']],
  },
  {
    id: 'cable-cat6', category: 'infra', label: 'Cableado', name: 'Latiguillo Cat 6 de 3 m',
    detail: 'Para conectar un equipo a la toma de pared o un panel al switch.',
    cents: 590, image: 'cables.svg',
    specs: [['Categoría', 'Cat 6'], ['Longitud', '3 m'], ['Conectores', 'RJ45 en ambos extremos']],
  },
  {
    id: 'nas-2', category: 'almacenamiento', label: 'Almacenamiento', name: 'NAS de dos bahías',
    detail: 'Centraliza los archivos compartidos y sirve como destino para copias.',
    cents: 28990, image: 'nas-cutout.svg',
    specs: [['Bahías', '2 × SATA'], ['Conexión de red', 'Gigabit Ethernet'], ['Discos', 'Se compran por separado']],
  },
  {
    id: 'rpi-kit', category: 'infra', label: 'Microordenadores', name: 'Kit Raspberry Pi',
    detail: 'Microordenador para prácticas o para probar servicios de red en el taller.',
    cents: 8990, image: 'rpi-cutout.svg',
    specs: [['Incluye', 'Placa, caja y fuente'], ['Conexión de red', 'Ethernet y Wi‑Fi'], ['Almacenamiento', 'Tarjeta microSD aparte']],
  },
];

const catalog = document.querySelector('[data-catalog]');
const grid = document.querySelector('[data-products]');
const results = document.querySelector('[data-results]');
const noResults = document.querySelector('[data-empty]');
const search = document.querySelector('#product-search');
const sort = document.querySelector('#product-sort');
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
const feedbackTimers = new WeakMap();
const assetVersion = new URL(import.meta.url).searchParams.get('v');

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

function productCard(product, expanded) {
  const card = el('article', 'product-card');
  const visual = el('div', 'product-visual');
  const image = el('img');
  const imageUrl = new URL('../img/' + product.image, import.meta.url);
  if (assetVersion) imageUrl.searchParams.set('v', assetVersion);
  image.src = imageUrl.href;
  image.alt = '';
  image.loading = 'lazy';
  image.decoding = 'async';
  image.width = 640;
  image.height = 440;
  visual.append(image);

  const info = el('div', 'product-info');
  const details = el('details', 'product-details');
  details.dataset.specs = product.id;
  details.open = expanded.has(product.id);
  const specList = el('dl');
  for (const [term, value] of product.specs) {
    const row = el('div');
    row.append(el('dt', '', term), el('dd', '', value));
    specList.append(row);
  }
  details.append(el('summary', '', 'Ficha técnica'), specList);
  const actions = el('div', 'product-actions');
  const add = el('button', 'button button-dark', 'Añadir');
  add.type = 'button';
  add.dataset.add = product.id;
  add.setAttribute('aria-label', 'Añadir al carrito: ' + product.name);
  actions.append(el('strong', '', price(product.cents)), add);
  info.append(el('p', 'eyebrow', product.label), el('h3', '', product.name), el('p', '', product.detail), details, actions);
  card.append(visual, info);
  return card;
}

function renderProducts() {
  const category = catalog.querySelector('input[name="categoria"]:checked').value;
  const terms = normalize(search.value.trim()).split(/\s+/).filter(Boolean);
  const found = products.filter(product => {
    if (category !== 'all' && category !== product.category) return false;
    const searchable = normalize([product.label, product.name, product.detail, ...product.specs.flat()].join(' '));
    const compact = searchable.replace(/\s+/g, '');
    return terms.every(word => searchable.includes(word) || compact.includes(word));
  });
  if (sort.value === 'price-asc') found.sort((a, b) => a.cents - b.cents);
  if (sort.value === 'price-desc') found.sort((a, b) => b.cents - a.cents);
  const expanded = new Set([...grid.querySelectorAll('details[open]')].map(details => details.dataset.specs));
  results.textContent = found.length === 1 ? '1 equipo' : found.length + ' equipos';
  grid.replaceChildren(...found.map(product => productCard(product, expanded)));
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

function focusCartControl(item, delta) {
  const matching = itemsList.querySelector('[data-item="' + item + '"][data-delta="' + delta + '"]:not(:disabled)');
  const next = matching ?? itemsList.querySelector('button:not(:disabled)')
    ?? dialog.querySelector('.icon-button');
  next.focus({ preventScroll: next === matching });
}

catalog.addEventListener('change', (event) => {
  if (event.target.matches('input[type="radio"]')) renderProducts();
});
search.addEventListener('input', renderProducts);
sort.addEventListener('change', renderProducts);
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
  status.textContent = product.name + ' añadido al carrito. Unidades: ' + cart.get(product.id) + '.';
  button.textContent = 'Añadido';
  clearTimeout(feedbackTimers.get(button));
  feedbackTimers.set(button, setTimeout(() => { button.textContent = 'Añadir'; }, 1100));
});

cartTrigger.addEventListener('click', () => {
  summary.hidden = true;
  renderCart();
  dialog.showModal();
});

dialog.addEventListener('close', () => {
  cartTrigger.focus({ preventScroll: true });
});

itemsList.addEventListener('click', (event) => {
  const button = event.target.closest('[data-item]');
  if (!button) return;
  const { item, delta } = button.dataset;
  if (!changeQuantity(item, Number(delta))) return;
  focusCartControl(item, delta);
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
    const focused = dialog.open && itemsList.contains(document.activeElement)
      ? document.activeElement.dataset
      : null;
    cart = loadCart();
    renderCart();
    if (focused?.item) focusCartControl(focused.item, focused.delta);
  }
});

renderProducts();
renderCart();
catalog.hidden = false;
cartTrigger.hidden = false;
