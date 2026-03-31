const menuItems = [
  { id: 1,  name: "Tap Silog",             desc: "Sweet beef tapa + sinangag + itlog. A Filipino breakfast classic.", price: 129, cat: "silog", image: "images/tap_silog.jpg" },
  { id: 2,  name: "Hot Silog",             desc: "Juicy hotdog + garlic rice + egg. A kids' favorite!", price: 99,  cat: "silog", image: "images/hot_silog.jpg" },
  { id: 3,  name: "Long Silog",            desc: "Skinless longganisa + garlic rice + fried egg.", price: 109, cat: "silog", image: "images/long_silog.jpg" },
  { id: 4,  name: "Tu Silog",              desc: "Crispy dried fish + garlic rice + egg + tomatoes.", price: 129, cat: "silog", image: "images/tu_silog.jpg" },
  { id: 5,  name: "Bang Silog",            desc: "Crispy boneless bangus (milkfish) + sinangag + egg.", price: 139, cat: "silog", image: "images/bang_silog.jpg" },
  { id: 6,  name: "Corn Silog",            desc: "Corned beef saute + garlic fried rice + egg.", price: 115, cat: "silog", image: "images/corn_silog.jpg" },
  { id: 7,  name: "FriChik Silog",         desc: "Crispy fried chicken + sinangag + sunny-side-up egg.", price: 125, cat: "silog", image: "images/frichik_silog.jpg" },
  { id: 8,  name: "Ham Silog",             desc: "Savory ham + garlic fried rice + egg.", price: 119, cat: "silog", image: "images/ham_silog.jpg" },
  { id: 9,  name: "Spam Silog",            desc: "Pan-fried Spam + sinangag + egg. Ultimate comfort food.", price: 149, cat: "silog", image: "images/spam_silog.jpg" },
  { id: 10, name: "Pork Silog",            desc: "Savory marinated pork + garlic fried rice + egg.", price: 119, cat: "silog", image: "images/pork_silog.jpg" },
  { id: 11, name: "Orange Juice",          desc: "Fresh and chilled orange juice.", price: 49,  cat: "drinks", image: "images/orange_juice.jpg" },
  { id: 12, name: "Iced Tea",              desc: "Refreshing iced tea served cold.", price: 39,  cat: "drinks", image: "images/ice_tea.jpg" },
  { id: 13, name: "Coke",                  desc: "Ice-cold classic Coca-Cola.", price: 39,  cat: "drinks", image: "images/coke.jpg" },
  { id: 14, name: "Rice",                  desc: "Extra garlic sinangag rice serving.", price: 30,  cat: "extras", image: "images/rice.jpg" },
  { id: 15, name: "Egg",                   desc: "Fried egg, sunny-side-up or scrambled.", price: 20,  cat: "extras", image: "images/egg.jpg" },
  { id: 16, name: "Tomato & Cucumber",     desc: "Fresh tomato and cucumber side dish.", price: 25,  cat: "extras", image: "images/cucu_toma.jpg" },
];
        
let cart = {};        
let currentCat = 'all';      
const CATEGORY_STORAGE_KEY = 'selectedCategory';
const CART_STORAGE_KEY = 'savedCart';
const validCategories = new Set(['all', 'silog', 'extras', 'drinks']);
       
function renderMenu() {
  const catLabels = { silog: 'Silog Meal', extras: 'Add-On', drinks: 'Drink' };
  document.getElementById('menu-grid').innerHTML = menuItems.map(item => `
    <div class="menu-item${currentCat !== 'all' && item.cat !== currentCat ? ' hidden' : ''}" id="mi-${item.id}">
      <div class="item-img">
        <img src="${item.image}" alt="${item.name}" loading="lazy" />
        <div class="item-cat-tag">${catLabels[item.cat]}</div>
      </div>
      <div class="qty-badge" id="badge-${item.id}">0</div>
      <div class="item-body">
        <div class="item-name">${item.name}</div>
        <div class="item-desc">${item.desc}</div>
        <div class="item-footer">
          <div class="item-price">₱${item.price}.00</div>
          <button class="add-btn" onclick="addToCart(${item.id})">+</button>
        </div>
      </div>
    </div>
  `).join('');
}

function filterCat(cat, el) {
  if (!validCategories.has(cat)) cat = 'all';
  currentCat = cat;
  localStorage.setItem(CATEGORY_STORAGE_KEY, cat);
  document.querySelectorAll('.cat-btn').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  menuItems.forEach(item => {
    const el2 = document.getElementById('mi-' + item.id);
    if (el2) el2.classList.toggle('hidden', cat !== 'all' && item.cat !== cat);
  });
}

function initializeCategory() {
  const savedCat = localStorage.getItem(CATEGORY_STORAGE_KEY);
  currentCat = validCategories.has(savedCat) ? savedCat : 'all';

  const activeBtn = document.querySelector(`.cat-btn[data-cat="${currentCat}"]`) ||
    document.querySelector('.cat-btn[data-cat="all"]');
  if (activeBtn) {
    filterCat(currentCat, activeBtn);
  }
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  updateBadge(id);
  updateCartUI();
  persistCart();
  showToast('✓ Added to order!');
}

function removeFromCart(id) {
  if (!cart[id]) return;
  cart[id]--;
  if (cart[id] === 0) delete cart[id];
  updateBadge(id);
  updateCartUI();
  persistCart();
}

function updateBadge(id) {
  const badge = document.getElementById('badge-' + id);
  if (!badge) return;
  const qty = cart[id] || 0;
  badge.textContent = qty;
  badge.classList.toggle('show', qty > 0);
}

function updateCartUI() {
  const keys = Object.keys(cart);
  document.getElementById('cart-count').textContent = keys.reduce((s,k) => s + cart[k], 0);
  const body = document.getElementById('cart-body');
  if (!keys.length) {
    body.innerHTML = `<div class="cart-empty">
      <div class="empty-icon">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.8"/>
          <path d="M9 9.5h6M8 12h8M10 14.5h4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
      </div>
      <p>Your order is empty.<br>Add a silog meal!</p>
    </div>`;
    setTotals(0);
    document.getElementById('place-btn').disabled = true;
    return;
  }
  body.innerHTML = keys.map(id => {
    const item = menuItems.find(m => m.id == id);
    return `<div class="cart-item">
      <div class="ci-emoji"><img src="${item.image}" alt="${item.name}" /></div>
      <div class="ci-info">
        <div class="ci-name">${item.name}</div>
        <div class="ci-price">₱${(item.price * cart[id]).toLocaleString('en',{minimumFractionDigits:2})}</div>
      </div>
      <div class="ci-controls">
        <button class="ctrl-btn" onclick="removeFromCart(${id})">−</button>
        <div class="ci-qty">${cart[id]}</div>
        <button class="ctrl-btn" onclick="addToCart(${id})">+</button>
      </div>
    </div>`;
  }).join('');
  setTotals(keys.reduce((s,k) => s + menuItems.find(m=>m.id==k).price * cart[k], 0));
  document.getElementById('place-btn').disabled = false;
}

function setTotals(subtotal) {
  document.getElementById('sub-total').textContent = `₱${subtotal.toLocaleString('en',{minimumFractionDigits:2})}`;
  document.getElementById('grand-total').textContent = `₱${subtotal.toLocaleString('en',{minimumFractionDigits:2})}`;
}

function toggleCart() {
  document.getElementById('cart-panel').classList.toggle('open');
  document.getElementById('overlay').classList.toggle('open');
}

function placeOrder() {
  const keys = Object.keys(cart);
  if (!keys.length) return;
  const name = document.getElementById('cust-name').value.trim() || 'Guest';
  const address = document.getElementById('cust-address').value.trim() || 'N/A';
  const now = new Date();
  const orderNo = 'SH' + now.getFullYear().toString().slice(-2) + String(now.getMonth()+1).padStart(2,'0') + String(now.getDate()).padStart(2,'0') + '-' + String(Math.floor(Math.random()*9000)+1000);
  document.getElementById('r-order-no').textContent = orderNo;
  document.getElementById('r-order-big').textContent = orderNo;
  document.getElementById('r-date').textContent = now.toLocaleDateString('en-PH',{month:'long',day:'numeric',year:'numeric'});
  document.getElementById('r-time').textContent = now.toLocaleTimeString('en-PH',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
  document.getElementById('r-customer').textContent = name.toUpperCase();
  document.getElementById('r-address').textContent = address.toUpperCase();

  const subtotal = keys.reduce((s,k) => s + menuItems.find(m=>m.id==k).price * cart[k], 0);
  document.getElementById('r-sub').textContent = `₱${subtotal.toLocaleString('en',{minimumFractionDigits:2})}`;
  document.getElementById('r-total').textContent = `₱${subtotal.toLocaleString('en',{minimumFractionDigits:2})}`;

  document.getElementById('r-items').innerHTML = keys.map(id => {
    const item = menuItems.find(m=>m.id==id);
    return `<div class="r-item">
      <span class="r-item-name">${item.name}</span>
      <span class="r-item-qty">x${cart[id]}</span>
      <span class="r-item-price">₱${(item.price*cart[id]).toLocaleString('en',{minimumFractionDigits:2})}</span>
    </div>`;
  }).join('');

  const bc = document.getElementById('r-barcode');
  const contactLink = 'https://www.facebook.com/ecommvajessa';
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(contactLink)}`;
  bc.innerHTML = `<img src="${qrUrl}" alt="Scan to contact Jessa Leah Cortes on Facebook" loading="lazy" />`;

  document.getElementById('cart-panel').classList.remove('open');
  document.getElementById('overlay').classList.remove('open');
  document.getElementById('receipt-overlay').classList.add('show');
}

function downloadReceipt() {
  const btn = document.querySelector('.dl-btn');
  const receiptCard = document.getElementById('receipt-card');
  btn.textContent = 'Generating...';
  btn.disabled = true;

  // Capture a full-height clone so downloaded image always includes receipt header/logo.
  const captureCard = receiptCard.cloneNode(true);
  captureCard.id = 'receipt-card-capture';
  captureCard.style.position = 'fixed';
  captureCard.style.left = '-99999px';
  captureCard.style.top = '0';
  captureCard.style.margin = '0';
  captureCard.style.width = `${receiptCard.clientWidth}px`;
  captureCard.style.maxHeight = 'none';
  captureCard.style.height = 'auto';
  captureCard.style.overflow = 'visible';
  captureCard.style.transform = 'none';
  captureCard.style.opacity = '1';
  document.body.appendChild(captureCard);

  html2canvas(captureCard, { scale: 2.5, backgroundColor: '#ffffff', useCORS: true, logging: false })
    .then(canvas => {
      const link = document.createElement('a');
      link.download = `JLCHOUSE-Receipt-${document.getElementById('r-order-no').textContent}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      clearOrderData();
      document.getElementById('receipt-overlay').classList.remove('show');
      btn.textContent = 'Downloaded!';
      setTimeout(() => { btn.textContent = 'Download Receipt'; btn.disabled = false; }, 2500);
      showToast('Receipt downloaded!');
    })
    .catch(() => {
      btn.textContent = 'Download Receipt';
      btn.disabled = false;
    })
    .finally(() => {
      captureCard.remove();
    });
}

function closeReceipt() { document.getElementById('receipt-overlay').classList.remove('show'); }

function clearOrderData() {
  cart = {};
  menuItems.forEach(item => updateBadge(item.id));
  updateCartUI();
  persistCart();
  document.getElementById('cust-name').value = '';
  document.getElementById('cust-address').value = '';
}

function newOrder() {
  clearOrderData();
  document.getElementById('receipt-overlay').classList.remove('show');
  showToast('Ready for a new order!');
}

function persistCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function restoreCart() {
  const savedCartRaw = localStorage.getItem(CART_STORAGE_KEY);
  if (!savedCartRaw) return;

  try {
    const parsed = JSON.parse(savedCartRaw);
    const restoredCart = {};
    const validItemIds = new Set(menuItems.map(item => String(item.id)));

    Object.entries(parsed).forEach(([id, qty]) => {
      const safeQty = Number(qty);
      if (validItemIds.has(id) && Number.isInteger(safeQty) && safeQty > 0) {
        restoredCart[id] = safeQty;
      }
    });

    cart = restoredCart;
  } catch {
    cart = {};
  }
}

let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2000);
}

renderMenu();
initializeCategory();
restoreCart();
menuItems.forEach(item => updateBadge(item.id));
updateCartUI();
