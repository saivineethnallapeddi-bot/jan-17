/* =========================
   NOVA Mart - FINAL app.js
   ✅ Works: index/shop/product/cart/checkout/success
   ✅ Images: Safe + Fallback (no broken)
   ✅ Cart: localStorage
   ✅ Checkout: demo payment select + success
========================= */

const qs = (s, p = document) => p.querySelector(s);
const qsa = (s, p = document) => Array.from(p.querySelectorAll(s));
const getParam = (k) => new URL(location.href).searchParams.get(k);
const formatINR = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

/* ---------- IMAGE FALLBACK (always works) ---------- */
function svgFallback(title = "IMAGE") {
  const safe = String(title).slice(0, 18).toUpperCase();
  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#7cf0ff" stop-opacity=".22"/>
        <stop offset=".5" stop-color="#be78ff" stop-opacity=".18"/>
        <stop offset="1" stop-color="#ffaa78" stop-opacity=".16"/>
      </linearGradient>
    </defs>
    <rect width="100%" height="100%" fill="#0b0c16"/>
    <rect x="40" y="40" width="1120" height="720" rx="42" fill="url(#g)" stroke="rgba(255,255,255,.20)"/>
    <text x="50%" y="50%" fill="rgba(255,255,255,.85)" font-family="Arial" font-size="66" text-anchor="middle">
      ${safe}
    </text>
    <text x="50%" y="60%" fill="rgba(255,255,255,.55)" font-family="Arial" font-size="26" text-anchor="middle">
      Fallback image (offline-safe)
    </text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
function safeImg(src, alt, fallbackTitle) {
  const fb = svgFallback(fallbackTitle || alt || "IMAGE");
  const a = (alt || "").replace(/"/g, "&quot;");
  const s = (src || "").replace(/"/g, "%22");
  return `<img src="${s}" alt="${a}" loading="lazy" onerror="this.onerror=null;this.src='${fb}'">`;
}

/* ---------- PRODUCTS (stable images from Unsplash CDN) ---------- */
const PRODUCTS = [
  {
    id: "w1",
    name: "ROLEX • Submariner (Demo)",
    price: 4999,
    category: "watch",
    badge: "Luxury Pick",
    desc: "Premium dive-watch style. Clean dial & strap. Office look perfect.",
    img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=1600"
  },
  {
    id: "w2",
    name: "APPLE WATCH • Series (Demo)",
    price: 6999,
    category: "watch",
    badge: "Smart Watch",
    desc: "Modern smartwatch vibe. Sleek body and premium feel.",
    img: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&q=80&w=1600"
  },
  {
    id: "a1",
    name: "SONY • Headphones (Demo)",
    price: 8999,
    category: "audio",
    badge: "Top Rated",
    desc: "Comfort fit, deep bass and clean design.",
    img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=1600"
  },
  {
    id: "a2",
    name: "JBL • Mini Speaker (Demo)",
    price: 2999,
    category: "audio",
    badge: "Compact",
    desc: "Small size, big sound. Premium matte look.",
    img: "https://images.unsplash.com/photo-1608156639585-b3a032ef9689?auto=format&fit=crop&q=80&w=1600"
  },
  {
    id: "b1",
    name: "NIKE • Urban Backpack (Demo)",
    price: 3499,
    category: "bag",
    badge: "Trending",
    desc: "Clean silhouette, laptop-friendly and premium texture.",
    img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=1600"
  },
  {
    id: "x1",
    name: "RAY-BAN • Sunglasses (Demo)",
    price: 1999,
    category: "accessory",
    badge: "Classic",
    desc: "Minimal frame, strong vibe. Clean and stylish.",
    img: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&q=80&w=1600"
  }
];

/* ---------- TOAST ---------- */
let toastEl = null, toastTimer = null;
function toast(msg) {
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.className = "toast";
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1300);
}

/* ---------- CART ---------- */
const CART_KEY = "nova_cart_v1";
function loadCart() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } }
function saveCart(items) { localStorage.setItem(CART_KEY, JSON.stringify(items)); updateCartCount(); }
function updateCartCount() {
  const count = loadCart().reduce((sum, it) => sum + (it.qty || 0), 0);
  qsa("[data-cart-count]").forEach(el => el.textContent = String(count));
}
function addToCart(id, qty = 1) {
  const cart = loadCart();
  const found = cart.find(x => x.id === id);
  if (found) found.qty += qty;
  else cart.push({ id, qty });
  saveCart(cart);
  const p = PRODUCTS.find(x => x.id === id);
  toast((p ? p.name : "Item") + " added ✓");
}
function setQty(id, qty) {
  const cart = loadCart();
  const it = cart.find(x => x.id === id);
  if (!it) return;
  it.qty = Math.max(1, Number(qty || 1));
  saveCart(cart);
}
function removeItem(id) {
  saveCart(loadCart().filter(x => x.id !== id));
  toast("Removed");
}
function clearCart() {
  localStorage.removeItem(CART_KEY);
  updateCartCount();
}

/* ---------- TOTALS ---------- */
function totals() {
  const cart = loadCart();
  let subtotal = 0, items = 0;
  cart.forEach(it => {
    const p = PRODUCTS.find(x => x.id === it.id);
    if (!p) return;
    subtotal += p.price * it.qty;
    items += it.qty;
  });
  return { subtotal, total: subtotal, items };
}

/* ---------- UI: PRODUCT CARD ---------- */
function productCard(p) {
  return `
  <article class="card">
    <a class="thumb" href="product.html?id=${encodeURIComponent(p.id)}">
      ${safeImg(p.img, p.name, p.category)}
    </a>
    <div class="meta">
      <h3>${p.name}</h3>
      <p>${p.badge} • ${p.category.toUpperCase()}</p>
      <div class="priceRow">
        <div class="money">${formatINR(p.price)}</div>
        <button class="smallBtn" data-add="${p.id}">Add</button>
      </div>
    </div>
  </article>`;
}
function bindAdd(root = document) {
  qsa("[data-add]", root).forEach(btn => {
    btn.onclick = () => addToCart(btn.dataset.add, 1);
  });
}

/* ---------- PAGE INITS ---------- */
function initHome() {
  const grid = qs("[data-home-grid]");
  if (!grid) return;
  grid.innerHTML = PRODUCTS.slice(0, 3).map(productCard).join("");
  bindAdd(grid);
}

function initShop() {
  const grid = qs("[data-shop-grid]");
  if (!grid) return;

  const search = qs("[data-search]");
  const sort = qs("[data-sort]");
  const filter = qs("[data-filter]");

  function render() {
    let list = [...PRODUCTS];
    const q = (search?.value || "").trim().toLowerCase();
    const cat = (filter?.value || "all");
    const s = (sort?.value || "featured");

    if (cat !== "all") list = list.filter(p => p.category === cat);
    if (q) list = list.filter(p => (p.name + " " + p.desc + " " + p.category).toLowerCase().includes(q));

    if (s === "low") list.sort((a, b) => a.price - b.price);
    if (s === "high") list.sort((a, b) => b.price - a.price);
    if (s === "name") list.sort((a, b) => a.name.localeCompare(b.name));

    grid.innerHTML = list.map(productCard).join("");
    bindAdd(grid);
  }

  [search, sort, filter].forEach(el => el && el.addEventListener("input", render));
  render();
}

function initProduct() {
  const holder = qs("[data-product]");
  if (!holder) return;

  const id = getParam("id") || PRODUCTS[0].id;
  const p = PRODUCTS.find(x => x.id === id) || PRODUCTS[0];

  holder.innerHTML = `
    <div class="productGrid">
      <div class="gallery">${safeImg(p.img, p.name, p.category)}</div>

      <div class="pPanel">
        <span class="badge">${p.badge}</span>
        <h1 class="pTitle">${p.name}</h1>
        <p class="pDesc">${p.desc}</p>
        <div class="bigPrice">${formatINR(p.price)} <span style="font-size:12px;color:rgba(255,255,255,.7);font-weight:900">Rate</span></div>

        <div class="buyRow">
          <div class="qty">
            <button type="button" data-qminus>-</button>
            <input type="number" min="1" value="1" data-qty>
            <button type="button" data-qplus>+</button>
          </div>

          <button class="btn primary" type="button" data-add="${p.id}">Add to Cart</button>
          <a class="btn ghost" href="cart.html">Go to Cart</a>
        </div>
      </div>
    </div>
  `;

  const qty = qs("[data-qty]", holder);
  qs("[data-qminus]", holder).onclick = () => qty.value = String(Math.max(1, Number(qty.value || 1) - 1));
  qs("[data-qplus]", holder).onclick = () => qty.value = String(Math.max(1, Number(qty.value || 1) + 1));

  qs(`[data-add="${p.id}"]`, holder).onclick = () => addToCart(p.id, Math.max(1, Number(qty.value || 1)));
}

function initCart() {
  const list = qs("[data-cart]");
  if (!list) return;

  function render() {
    const cart = loadCart();

    if (cart.length === 0) {
      list.innerHTML = `
        <div class="card" style="padding:16px">
          <h3>Your cart is empty</h3>
          <p class="muted" style="margin-top:8px">Add items from shop.</p>
          <div style="margin-top:12px">
            <a class="btn primary" href="shop.html">Open shop</a>
          </div>
        </div>`;
    } else {
      list.innerHTML = cart.map(it => {
        const p = PRODUCTS.find(x => x.id === it.id);
        if (!p) return "";
        return `
          <div class="cartItem">
            <a class="cImg" href="product.html?id=${encodeURIComponent(p.id)}">
              ${safeImg(p.img, p.name, p.category)}
            </a>
            <div>
              <div class="cTitle">${p.name}</div>
              <div class="cMeta">${p.badge} • ${formatINR(p.price)} each</div>

              <div class="qty" style="margin-top:10px">
                <button type="button" data-minus="${p.id}">-</button>
                <input type="number" min="1" value="${it.qty}" data-qty="${p.id}">
                <button type="button" data-plus="${p.id}">+</button>
              </div>
            </div>

            <div class="cRight">
              <div class="money">${formatINR(p.price * it.qty)}</div>
              <button class="remove" type="button" data-remove="${p.id}">Remove</button>
            </div>
          </div>
        `;
      }).join("");

      // qty handlers
      qsa("[data-minus]").forEach(b => b.onclick = () => {
        const id = b.dataset.minus;
        const inp = qs(`[data-qty="${id}"]`);
        const v = Math.max(1, Number(inp.value || 1) - 1);
        inp.value = String(v);
        setQty(id, v);
        render();
      });

      qsa("[data-plus]").forEach(b => b.onclick = () => {
        const id = b.dataset.plus;
        const inp = qs(`[data-qty="${id}"]`);
        const v = Math.max(1, Number(inp.value || 1) + 1);
        inp.value = String(v);
        setQty(id, v);
        render();
      });

      qsa("[data-qty]").forEach(inp => inp.onchange = () => {
        const id = inp.dataset.qty;
        const v = Math.max(1, Number(inp.value || 1));
        inp.value = String(v);
        setQty(id, v);
        render();
      });

      qsa("[data-remove]").forEach(b => b.onclick = () => {
        removeItem(b.dataset.remove);
        render();
      });
    }

    const { subtotal, total } = totals();
    qs("[data-subtotal]") && (qs("[data-subtotal]").textContent = formatINR(subtotal));
    qs("[data-total]") && (qs("[data-total]").textContent = formatINR(total));
  }

  render();
}

function initCheckout() {
  const form = qs("[data-checkout]");
  if (!form) return;

  const { subtotal, total, items } = totals();
  qs("[data-items]") && (qs("[data-items]").textContent = String(items));
  qs("[data-subtotal]") && (qs("[data-subtotal]").textContent = formatINR(subtotal));
  qs("[data-total]") && (qs("[data-total]").textContent = formatINR(total));

  const payMode = qs("#payMode");

  // select payment
  qsa("[data-demo-pay]").forEach(btn => {
    btn.onclick = () => {
      qsa("[data-demo-pay]").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      if (payMode) payMode.value = btn.dataset.demoPay || "UPI";
      toast("Selected: " + (btn.dataset.demoPay || "UPI"));
    };
  });

  // submit
  form.onsubmit = (e) => {
    e.preventDefault();

    const mode = payMode?.value || "UPI";
    localStorage.setItem("nova_last_paymode", mode);

    clearCart();
    location.href = "success.html";
  };
}

function initSuccess() {
  const mode = localStorage.getItem("nova_last_paymode") || "UPI";
  const el = qs("#paidMode");
  if (el) el.textContent = mode;
}

/* ---------- NAV ACTIVE ---------- */
function setActiveNav() {
  const page = document.body.getAttribute("data-page") || "";
  qsa(`[data-nav="${page}"]`).forEach(a => a.classList.add("active"));
}

/* ---------- YEAR ---------- */
function setYear() {
  const y = qs("#year");
  if (y) y.textContent = String(new Date().getFullYear());
}

/* ---------- BOOT ---------- */
function boot() {
  setYear();
  updateCartCount();
  setActiveNav();

  const page = document.body.getAttribute("data-page");
  if (page === "home") initHome();
  if (page === "shop") initShop();
  if (page === "product") initProduct();
  if (page === "cart") initCart();
  if (page === "checkout") initCheckout();
  if (page === "success") initSuccess();
}
boot();
