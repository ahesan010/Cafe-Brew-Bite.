/* ==========================================================================
   Brew & Bite Café — Core App Logic & Role-Tailored UIs
   Customer · Chef KDS · Owner Operations Workspace
   Preserves Firebase Firestore/Auth, UPI QR, Notifications & Demo Mode
   ========================================================================== */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const inr = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

const ls = {
  get: (k) => {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  },
  set: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch (e) {}
  },
};
const ss = {
  get: (k) => {
    try {
      return sessionStorage.getItem(k);
    } catch (e) {
      return null;
    }
  },
  set: (k, v) => {
    try {
      sessionStorage.setItem(k, v);
    } catch (e) {}
  },
};

/* Inline Crisp SVG Icons (no external icon library needed) */
const IC = {
  search: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  clock: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  receipt: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3h16v18l-3-2-3 2-2-2-2 2-3-2-3 2z"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>`,
  check: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7"/></svg>`,
  x: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
  arrowRight: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>`,
  lock: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
  bell: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`,
  bellOff: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.7 3A6 6 0 0 1 18 8a21.3 21.3 0 0 0 .6 5"/><path d="M17 17H3s3-2 3-9a4.67 4.67 0 0 1 .3-1.7"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/><path d="m2 2 20 20"/></svg>`,
  sun: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>`,
  moon: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
  grid: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>`,
  orders: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg>`,
  coffee: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v3M10 2v3M14 2v3"/></svg>`,
  flame: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
  wallet: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>`,
  trending: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/></svg>`,
  qr: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM18 14h3M14 18v3"/></svg>`,
  printer: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`,
  note: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
  copy: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  trash: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
  ext: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>`,
};

/* Menu Catalog & Generated Photography Map */
const CATS = ["All", "Coffee", "Food", "Dessert", "Coolers"];
const ST = [
  ["s1", "Cappuccino", 160, "Coffee", "☕", "Velvety espresso, steamed milk, cocoa dust"],
  ["s2", "Cold Coffee", 180, "Coffee", "🧋", "Chilled, creamy and just sweet enough"],
  ["s3", "Masala Chai", 80, "Coffee", "🍵", "Ginger, cardamom and slow-simmered tea"],
  ["s4", "Filter Coffee", 90, "Coffee", "☕", "South Indian decoction with frothy milk"],
  ["s5", "Veg Club Sandwich", 140, "Food", "🥪", "Toasted triple-decker with mint chutney"],
  ["s6", "Paneer Tikka Wrap", 190, "Food", "🌯", "Smoky paneer, onions and tangy sauce"],
  ["s7", "Pasta Alfredo", 260, "Food", "🍝", "Creamy white sauce with herbs and garlic"],
  ["s8", "Margherita Pizza", 280, "Food", "🍕", "Stone-baked, fresh basil and mozzarella"],
  ["s9", "Peri Peri Fries", 120, "Food", "🍟", "Crisp, spicy and addictive"],
  ["s10", "Choco Brownie", 150, "Dessert", "🍫", "Warm, fudgy, with a scoop of vanilla"],
  ["s11", "Blueberry Cheesecake", 210, "Dessert", "🍰", "Baked slow, finished with berry compote"],
  ["s12", "Mint Mojito", 140, "Coolers", "🍹", "Lime, mint and sparkling soda"],
  ["s13", "Lemon Iced Tea", 120, "Coolers", "🧊", "Black tea, lemon and a hint of honey"],
].map(([id, name, price, cat, e, desc]) => ({ id, name, price, cat, e, desc }));

const ITEM_PHOTO = {
  s1: "assets/item-cappuccino.jpg",
  s2: "assets/item-cold-coffee.jpg",
  s3: "assets/item-masala-chai.jpg",
  s4: "assets/item-filter-coffee.jpg",
  s5: "assets/item-sandwich.jpg",
  s6: "assets/item-paneer-wrap.jpg",
  s7: "assets/item-pasta.jpg",
  s8: "assets/item-pizza.jpg",
  s9: "assets/item-fries.jpg",
  s10: "assets/item-brownie.jpg",
  s11: "assets/item-cheesecake.jpg",
  s12: "assets/item-mojito.jpg",
  s13: "assets/item-iced-tea.jpg",
};
const NAME_PHOTO = {
  cappuccino: "assets/item-cappuccino.jpg",
  "cold coffee": "assets/item-cold-coffee.jpg",
  "masala chai": "assets/item-masala-chai.jpg",
  "filter coffee": "assets/item-filter-coffee.jpg",
  "veg club sandwich": "assets/item-sandwich.jpg",
  "paneer tikka wrap": "assets/item-paneer-wrap.jpg",
  "pasta alfredo": "assets/item-pasta.jpg",
  "margherita pizza": "assets/item-pizza.jpg",
  "peri peri fries": "assets/item-fries.jpg",
  "choco brownie": "assets/item-brownie.jpg",
  "blueberry cheesecake": "assets/item-cheesecake.jpg",
  "mint mojito": "assets/item-mojito.jpg",
  "lemon iced tea": "assets/item-iced-tea.jpg",
};
const photoFor = (item) =>
  item.img ||
  ITEM_PHOTO[item.id] ||
  NAME_PHOTO[String(item.name || "").trim().toLowerCase()] ||
  null;

/* Curated Badges, Value Combos & Quick Customizations */
const BADGE_DEFAULTS = {
  s1: "Bestseller",
  s2: "Bestseller",
  s6: "Chef's Special",
  s8: "Bestseller",
  s11: "New",
};
const badgeFor = (item) =>
  item.badge !== undefined && item.badge !== ""
    ? item.badge
    : BADGE_DEFAULTS[item.id] || "";

const COMBOS = [
  { id: "c1", name: "Cappuccino + Brownie", desc: "Hot espresso pairing with warm fudgy brownie", price: 279, mrp: 310, itemIds: ["s1", "s10"] },
  { id: "c2", name: "Cold Coffee + Fries", desc: "Chilled creamy cold coffee & crisp peri peri fries", price: 269, mrp: 300, itemIds: ["s2", "s9"] },
  { id: "c3", name: "Chai + Club Sandwich", desc: "Slow-simmered masala chai & toasted veg sandwich", price: 199, mrp: 220, itemIds: ["s3", "s5"] },
];

const CUSTOM_OPTS = {
  Coffee: {
    sizes: [
      { id: "reg", label: "Regular", add: 0 },
      { id: "lg", label: "Large", add: 40 },
    ],
    addons: [
      { id: "shot", label: "Extra Shot", add: 40 },
      { id: "oat", label: "Oat Milk", add: 50 },
      { id: "less", label: "Less Sugar", add: 0 },
    ],
  },
  Coolers: {
    sizes: [
      { id: "reg", label: "Regular", add: 0 },
      { id: "lg", label: "Large", add: 40 },
    ],
    addons: [
      { id: "mint", label: "Extra Mint", add: 15 },
      { id: "noice", label: "Less Ice", add: 0 },
    ],
  },
  Food: {
    sizes: [],
    addons: [
      { id: "cheese", label: "Extra Cheese", add: 35 },
      { id: "dip", label: "Side Dip", add: 25 },
      { id: "spicy", label: "Make it Spicy", add: 0 },
    ],
  },
  Dessert: {
    sizes: [],
    addons: [
      { id: "scoop", label: "Vanilla Scoop", add: 40 },
      { id: "choco", label: "Hot Choco Drizzle", add: 20 },
    ],
  },
};

/* Application State */
const S = {
  menu: [],
  orders: [],
  requests: [],
  stock: {},
  cart: {},
  cartMeta: {},
  cat: "All",
  search: "",
  pay: "counter",
  mine: ls.get("cafe_mine"),
  mineIds: [],
  hours: null,
  ownerTab: "overview",
  ownerRange: "today",
  orderFilter: "all",
  orderSearch: "",
  menuCat: "All",
  stockSearch: "",
  cashRecv: "",
  soundMuted: ls.get("cafe_muted") === "1",
  menuReady: false,
};
const readMineIds = () => {
  try {
    const arr = JSON.parse(ls.get("cafe_my_orders") || "[]");
    if (Array.isArray(arr) && arr.length) return arr.filter(Boolean);
  } catch (e) {}
  return S.mine ? [S.mine] : [];
};
const writeMineIds = (ids) => {
  const uniq = [...new Set((ids || []).filter(Boolean))].slice(-20);
  S.mineIds = uniq;
  ls.set("cafe_my_orders", JSON.stringify(uniq));
  S.mine = uniq[uniq.length - 1] || null;
  ls.set("cafe_mine", S.mine || "");
};
S.mineIds = readMineIds();

let B,
  seen = null,
  seenReq = null;
const menuList = () => (S.menu.length ? S.menu : ST);
const isOut = (i) => !!(S.stock[i.id] && S.stock[i.id].out);
const cartEntry = (key) => {
  if (S.cartMeta[key]) return S.cartMeta[key];
  const combo = COMBOS.find((c) => "combo_" + c.id === key);
  if (combo) return { name: combo.name + " (Combo)", price: combo.price, baseId: key };
  const i = menuList().find((x) => x.id === key);
  return i ? { name: i.name, price: i.price, baseId: i.id } : null;
};
const cartSub = () =>
  Object.entries(S.cart).reduce((a, [k, q]) => {
    const e = cartEntry(k);
    return a + (e ? e.price * q : 0);
  }, 0);
const baseQtyInCart = (itemId) =>
  Object.entries(S.cart).reduce((a, [k, q]) => {
    const e = cartEntry(k);
    return a + (k === itemId || (e && e.baseId === itemId) ? q : 0);
  }, 0);
const route = () => window.PAGE || "customer";
const qrTable = () => {
  const tb = +new URLSearchParams(location.search).get("table");
  return tb >= 1 && tb <= 20 ? String(tb) : "1";
};

/* Running Table Bill Aggregation (merges all unpaid non-cancelled orders for a table) */
function groupTableBill(orders, table) {
  const list = (orders || [])
    .filter((o) => String(o.table || "1") === String(table) && !o.paid && o.status !== "cancelled")
    .sort((a, b) => (a.ts || 0) - (b.ts || 0));
  const merged = new Map();
  let sub = 0;
  const notes = [];
  list.forEach((o) => {
    if (o.note && String(o.note).trim()) notes.push({ id: o.id, text: String(o.note).trim() });
    (o.items || []).forEach((it) => {
      if (!it || typeof it !== "object") return;
      const p = Number(it.p);
      const q = Number(it.q);
      if (!Number.isFinite(p) || p < 0 || !Number.isFinite(q) || q <= 0) return;
      const key = `${it.n}|${p}`;
      const prev = merged.get(key);
      if (prev) prev.q += q;
      else merged.set(key, { n: String(it.n || "Item"), p, q });
      sub += p * q;
    });
  });
  const gst = Math.round(sub * 0.05);
  return {
    table: String(table),
    orders: list,
    rounds: list.length,
    items: Array.from(merged.values()),
    sub,
    gst,
    total: sub + gst,
    notes,
    activeKitchen: list.filter((o) => o.status !== "served").length,
    hasPendingUpi: list.some((o) => o.status === "pending"),
    firstTs: list[0] ? list[0].ts : Date.now(),
    lastTs: list[list.length - 1] ? list[list.length - 1].ts : Date.now(),
  };
}

function openTableTabs() {
  const tables = new Set();
  S.orders.forEach((o) => {
    if (!o.paid && o.status !== "cancelled") tables.add(String(o.table || "1"));
  });
  return Array.from(tables)
    .sort((a, b) => Number(a) - Number(b))
    .map((t) => groupTableBill(S.orders, t))
    .filter((tab) => tab.rounds > 0);
}

/* Combined Settled Bill (for customer post-payment receipt across all rounds) */
function groupSettledBill(orders, table) {
  const list = (orders || [])
    .filter((o) => o.paid && String(o.table || "1") === String(table))
    .sort((a, b) => (a.ts || 0) - (b.ts || 0));
  const merged = new Map();
  let sub = 0;
  list.forEach((o) => {
    (o.items || []).forEach((it) => {
      if (!it || typeof it !== "object") return;
      const p = Number(it.p), q = Number(it.q);
      if (!Number.isFinite(p) || p < 0 || !Number.isFinite(q) || q <= 0) return;
      const key = `${it.n}|${p}`;
      const prev = merged.get(key);
      if (prev) prev.q += q;
      else merged.set(key, { n: String(it.n || "Item"), p, q });
      sub += p * q;
    });
  });
  const gst = Math.round(sub * 0.05);
  const last = list[list.length - 1];
  return {
    table: String(table),
    orders: list,
    rounds: list.length,
    items: Array.from(merged.values()),
    sub,
    gst,
    total: sub + gst,
    paid: true,
    pay: last ? last.pay : "counter",
    lastTs: last ? last.ts : Date.now(),
  };
}

/* Date-Range Filtering (India Standard Time) & Prep-Time Analytics */
const istDayKey = (ts) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(ts || Date.now()));

function filterByRange(orders, range) {
  if (!range || range === "all") return orders;
  const now = Date.now();
  const today = istDayKey(now);
  if (range === "today") return orders.filter((o) => istDayKey(o.ts) === today);
  if (range === "week") return orders.filter((o) => now - (o.ts || 0) <= 7 * 86400000);
  return orders;
}

const prepMinutes = (o) => {
  if (!o.readyAt) return null;
  const start = o.startedAt || o.ts;
  if (!start || o.readyAt < start) return null;
  return Math.max(1, Math.round((o.readyAt - start) / 60000));
};

function avgPrepMinutes(orders) {
  const vals = orders.map(prepMinutes).filter((v) => v !== null);
  if (!vals.length) return null;
  return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
}

function exportOrdersCsv(orders, range) {
  const escCsv = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [
    ["Order ID", "Date/Time (IST)", "Table", "Items", "Subtotal", "GST (5%)", "Total", "Payment", "Paid", "Status", "Prep Mins"],
  ];
  [...orders]
    .sort((a, b) => (b.ts || 0) - (a.ts || 0))
    .forEach((o) => {
      const dt = new Date(o.ts || Date.now()).toLocaleString("en-IN", { timeZone: TZ });
      const items = (o.items || []).map((x) => `${x.q}x ${x.n}`).join("; ");
      const pm = prepMinutes(o);
      rows.push([
        "#" + String(o.id || "").slice(-4).toUpperCase(),
        dt,
        o.table,
        items,
        o.sub || 0,
        o.gst || 0,
        o.total || 0,
        o.pay === "counter" ? "Cash" : String(o.pay || "").toUpperCase(),
        o.paid ? "Yes" : "No",
        o.status,
        pm !== null ? pm : "",
      ]);
    });
  const csv = rows.map((r) => r.map(escCsv).join(",")).join("\n");
  try {
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `brew-bite-sales-${range}-${istDayKey(Date.now())}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("Sales CSV exported");
  } catch (e) {
    toast("Could not export CSV");
  }
}

/* Theme Management (persists user preference; Chef defaults to dark KDS) */
function applyTheme(t) {
  if (t) {
    document.documentElement.setAttribute("data-theme", t);
    document.body.setAttribute("data-theme", t);
  } else {
    document.documentElement.removeAttribute("data-theme");
    document.body.removeAttribute("data-theme");
  }
  const btn = $("#themebtn");
  if (btn) {
    const isDark =
      t === "dark" || (!t && route() === "chef");
    btn.innerHTML = isDark ? IC.sun : IC.moon;
    btn.title = isDark ? "Switch to light theme" : "Switch to dark theme";
    btn.setAttribute("aria-label", btn.title);
  }
}
function toggleTheme() {
  const cur =
    document.body.getAttribute("data-theme") ||
    document.documentElement.getAttribute("data-theme") ||
    (route() === "chef" ? "dark" : "light");
  const next = cur === "dark" ? "light" : "dark";
  ls.set("cafe_theme_" + route(), next);
  applyTheme(next);
}

/* Toast & Audio Alerts */
function toast(m) {
  const t = $("#toast");
  if (!t) return;
  t.textContent = m;
  t.classList.add("s");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => t.classList.remove("s"), 2600);
}
let AC;
function ping() {
  if (S.soundMuted) return;
  try {
    const c =
      AC || (AC = new (window.AudioContext || window.webkitAudioContext)());
    if (c.state === "suspended") c.resume();
    const o = c.createOscillator(),
      g = c.createGain();
    o.connect(g);
    g.connect(c.destination);
    o.type = "triangle";
    o.frequency.setValueAtTime(784, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(1046, c.currentTime + 0.14);
    g.gain.setValueAtTime(0.14, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.48);
    o.start();
    o.stop(c.currentTime + 0.48);
  } catch (e) {}
}

function syncNotifBtn() {
  const b = $("#notifbtn");
  if (!b) return;
  const granted =
    window.Notification && Notification.permission === "granted";
  const active = granted && !S.soundMuted;
  const justSound = !granted && !S.soundMuted;
  b.classList.toggle("is-on", active);
  b.classList.toggle("is-muted", S.soundMuted);
  b.innerHTML = `${S.soundMuted ? IC.bellOff : IC.bell} <span class="hide-sm">${
    S.soundMuted ? "Muted" : active ? "Alerts on" : justSound ? "Alerts" : "Alerts"
  }</span>`;
}

function updateHeaderDecor() {
  const tb = $("#tablepill");
  if (tb && route() === "customer") {
    tb.textContent = "Table " + qrTable();
    tb.hidden = false;
  }
  syncNotifBtn();
}

/* Data layer: live Firestore / shared db, else localStorage sync across tabs */
function local() {
  const subs = {},
    rd = (c) => {
      try {
        return JSON.parse(ls.get("cafe_" + c) || "{}");
      } catch (e) {
        return {};
      }
    },
    wr = (c, o) => ls.set("cafe_" + c, JSON.stringify(o)),
    emit = (c) => (subs[c] || []).forEach((f) => f(Object.values(rd(c))));
  addEventListener("storage", (e) => {
    if (e.key && e.key.startsWith("cafe_")) emit(e.key.slice(5));
  });
  return {
    mode: "demo",
    sub(c, f) {
      (subs[c] = subs[c] || []).push(f);
      f(Object.values(rd(c)));
      return () => {
        subs[c] = subs[c].filter((x) => x !== f);
      };
    },
    set(c, id, d) {
      const o = rd(c);
      o[id] = { ...d, id };
      wr(c, o);
      emit(c);
    },
    upd(c, id, p) {
      const o = rd(c);
      if (o[id]) {
        Object.assign(o[id], p);
        wr(c, o);
        emit(c);
      }
    },
    del(c, id) {
      const o = rd(c);
      delete o[id];
      wr(c, o);
      emit(c);
    },
  };
}
function remote(db) {
  return {
    mode: "live",
    sub: (c, f) =>
      db.collection(c).onSnapshot(
        (s) => f(s.docs.map((d) => ({ ...d.data(), id: d.id }))),
        (e) => console.warn(e),
      ),
    set: (c, id, d) => db.collection(c).doc(id).set(d),
    upd: (c, id, p) => db.collection(c).doc(id).update(p),
    del: (c, id) => db.collection(c).doc(id).delete(),
  };
}
const W = async (fn) => {
  try {
    await fn();
  } catch (e) {
    toast("Could not save. Please try again.");
    console.warn(e);
  }
};

/* Café Hours (IST) */
const TZ = "Asia/Kolkata";
const within = (n, o, c) => (o <= c ? n >= o && n < c : n >= o || n < c);
const nowMin = () => {
  const p = new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  return (
    +p.find((x) => x.type === "hour").value * 60 +
    +p.find((x) => x.type === "minute").value
  );
};
const mins = (t) => {
  const [h, m] = String(t || "0:0")
    .split(":")
    .map(Number);
  return h * 60 + (m || 0);
};
const fmtT = (t) => {
  const [h, m] = String(t || "0:0")
    .split(":")
    .map(Number);
  return (
    (h % 12 || 12) +
    ":" +
    String(m || 0).padStart(2, "0") +
    " " +
    (h < 12 ? "AM" : "PM")
  );
};
function openState() {
  const h = S.hours;
  if (!h || h.mode === "open") return { open: true };
  if (h.mode === "closed")
    return { open: false, text: "We are closed right now." };
  const open = within(nowMin(), mins(h.open), mins(h.close));
  return {
    open,
    text: open
      ? ""
      : "We are closed right now. We open at " + fmtT(h.open) + ".",
  };
}
const istClockText = () =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(new Date());

/* UPI Helpers (reads window.UPI from upi-config.js) */
const UPI = () =>
  window.UPI && window.UPI.id && !/yourname/i.test(window.UPI.id)
    ? window.UPI
    : null;
const upiLink = (amt, note = "Brew & Bite Café Bill") => {
  const u = UPI();
  return u
    ? "upi://pay?pa=" +
        encodeURIComponent(u.id) +
        "&pn=" +
        encodeURIComponent(u.name || "Brew & Bite Café") +
        "&am=" +
        Number(amt || 0) +
        "&cu=INR&tn=" +
        encodeURIComponent(note)
    : "";
};

/* WhatsApp Helper (preserved for historical/opted-in orders) */
const waLink = (o) => {
  const L = (o.items || [])
    .map((x) => x.q + "× " + x.n + " – " + inr(x.p * x.q))
    .join("\n");
  const t =
    "Hi " +
    o.name +
    "! Thank you for visiting Brew & Bite Café.\n\nReceipt – Order #" +
    o.id.slice(-4) +
    " (Table " +
    o.table +
    ")\n" +
    L +
    "\nSubtotal: " +
    inr(o.sub) +
    "\nGST (5%): " +
    inr(o.gst) +
    "\nTotal: " +
    inr(o.total) +
    "\nPayment: " +
    (o.pay === "upi" ? "Paid via UPI" : "Paid at counter") +
    "\n\nWe hope to see you again soon!";
  return (
    "https://wa.me/91" +
    String(o.phone || "")
      .replace(/\D/g, "")
      .slice(-10) +
    "?text=" +
    encodeURIComponent(t)
  );
};
const waBtn = (x) =>
  x.waOptIn && x.status === "served"
    ? `<button class="wa sm" data-act="wa" data-id="${x.id}">${x.waSent ? "Resend WA" : "WhatsApp"}</button>`
    : "";

/* ==========================================================================
   CUSTOMER VIEW
   ========================================================================== */
const STEPS = ["new", "preparing", "ready", "served"],
  LBL = ["Received", "Preparing", "Ready", "Served"];

function filteredMenu() {
  const q = S.search.trim().toLowerCase();
  return menuList().filter((i) => {
    const okCat = S.cat === "All" || i.cat === S.cat;
    const okQ =
      !q ||
      String(i.name || "").toLowerCase().includes(q) ||
      String(i.desc || "").toLowerCase().includes(q) ||
      String(i.cat || "").toLowerCase().includes(q);
    return okCat && okQ;
  });
}

function closedBanner() {
  const s = openState();
  return s.open
    ? ""
    : `<div class="closed-banner">${IC.clock}<div><b>${esc(s.text)}</b><span>You can browse our menu anytime. Live table ordering resumes during café hours.</span></div></div>`;
}

function statusChip(st) {
  return (
    {
      pending: `<span class="tag w">Awaiting check</span>`,
      cancelled: `<span class="tag b">Cancelled</span>`,
      new: `<span class="tag i">Sent to kitchen</span>`,
      preparing: `<span class="tag w">Preparing</span>`,
      ready: `<span class="tag g">Ready!</span>`,
      served: `<span class="tag g">Served</span>`,
    }[st] || `<span class="tag">${esc(st)}</span>`
  );
}

function runningTabCard(tab) {
  const latestActive = [...tab.orders].reverse().find((o) => o.status !== "served") || tab.orders[tab.orders.length - 1];
  const k = STEPS.indexOf(latestActive.status);
  const isReady = latestActive.status === "ready";
  const msg =
    latestActive.status === "ready"
      ? `Order #${esc(latestActive.id.slice(-4).toUpperCase())} is ready — bringing it to Table ${esc(tab.table)}.`
      : latestActive.status === "served"
        ? `Everything ordered so far is served. Order more anytime — it adds to this same bill!`
        : latestActive.status === "preparing"
          ? `Freshly brewing and plating your latest order.`
          : latestActive.status === "pending"
            ? `Waiting for our counter to confirm.`
            : `We received your order and queued it for our kitchen.`;

  return `<section class="track-card ix-tilt ${isReady ? "is-ready" : ""}" aria-live="polite">
    <div class="track-head">
      <div class="track-title">
        <b>Table ${esc(tab.table)} · Open Tab</b>
        <span class="tag">${tab.rounds} order${tab.rounds > 1 ? "s" : ""}</span>
        ${statusChip(latestActive.status)}
      </div>
      <div class="cust-service-btns">
        <button type="button" class="subtle sm" data-act="ping-staff" data-type="bill" data-table="${esc(tab.table)}" data-total="${tab.total}">${IC.receipt} Request Bill</button>
        <button type="button" class="ghost sm" data-act="ping-staff" data-type="waiter" data-table="${esc(tab.table)}" data-total="0">${IC.bell} Call Waiter</button>
        <button type="button" class="ghost sm" data-act="table-bill" data-table="${esc(tab.table)}">${IC.receipt} Bill</button>
      </div>
    </div>
    <p class="track-msg">${msg}</p>
    <div class="track-rail">
      ${LBL.map((l, i) => {
        const cls = i < k ? "done" : i === k ? "current" : "";
        return `<div class="track-step ${cls}"><div class="track-dot">${i <= k ? IC.check : `<span class="mono" style="font-size:11px;font-weight:700">${i + 1}</span>`}</div><span>${l}</span></div>`;
      }).join("")}
    </div>
    ${
      tab.rounds > 1 || tab.orders.some((o) => o.status === "served")
        ? `<div class="cust-rounds">
            ${tab.orders
              .map(
                (o, idx) => `<div class="cust-round-row">
                  <span><b class="mono">#${esc(o.id.slice(-4).toUpperCase())}</b> · Round ${idx + 1}: ${(o.items || []).map((x) => `${x.q}× ${esc(x.n)}`).join(", ")}</span>
                  ${statusChip(o.status)}
                </div>`,
              )
              .join("")}
          </div>`
        : ""
    }
    <div class="cust-tab-foot">
      <div>
        <span style="color:var(--mut)">Running bill (incl. 5% GST): </span>
        <b class="mono" style="font-size:16px;color:var(--ink)">${inr(tab.total)}</b>
      </div>
      <span class="tag">Pay Cash / QR at counter when done</span>
    </div>
  </section>`;
}

function settledCard(o) {
  const paidOrders = S.orders.filter((x) => x.paid && (S.mineIds.includes(x.id) || String(x.table) === qrTable()));
  const settled = groupSettledBill(paidOrders, o.table);
  const pm = settled.pay === "upi" ? "UPI / QR" : settled.pay === "card" ? "Card" : "Cash";
  const revUrl = String(window.GOOGLE_REVIEW_URL || "").trim();
  const safeRev = /^https?:\/\//i.test(revUrl) ? revUrl : "";
  return `<section class="track-card is-ready" aria-live="polite">
    <div class="track-head">
      <div class="track-title">
        <b>Table ${esc(o.table)} · Bill Settled</b>
        <span class="tag g">Paid · ${esc(pm)}</span>
        <span class="tag mono">${inr(settled.total)}</span>
      </div>
      <div class="row-wrap">
        <button type="button" class="ghost sm" data-act="settled-bill" data-table="${esc(o.table)}">${IC.receipt} Full Receipt</button>
        <button type="button" class="subtle sm" data-act="clear">Dismiss</button>
      </div>
    </div>
    <p class="track-msg" style="margin-bottom:0">Thank you for visiting Brew &amp; Bite Café! Hope to see you again soon.</p>
    ${safeRev ? `<a class="review-cta" href="${esc(safeRev)}" target="_blank" rel="noopener">★ Rate us on Google</a>` : ""}
  </section>`;
}

function menuCard(i) {
  const q = baseQtyInCart(i.id);
  const out = isOut(i);
  const cl = !openState().open;
  const img = photoFor(i);
  const badge = badgeFor(i);
  const badgeCls = /special/i.test(badge) ? "special" : /new/i.test(badge) ? "new" : "";
  const hasOpts = !!CUSTOM_OPTS[i.cat];
  const media = img
    ? `<img src="${esc(img)}" alt="${esc(i.name)}" loading="lazy" onerror="this.outerHTML='<div class=&quot;item-fallback&quot;>${esc(i.e || "☕")}</div>'">`
    : `<div class="item-fallback">${esc(i.e || "☕")}</div>`;
  const cta = cl
    ? `<span class="sold-label">Closed</span>`
    : out
      ? `<span class="sold-label">Sold out</span>`
      : q
        ? `<div class="qty"><button type="button" aria-label="Decrease quantity" data-act="dec" data-id="${i.id}">−</button><b>${q}</b><button type="button" aria-label="Increase quantity" data-act="inc" data-id="${i.id}">+</button></div>`
        : `<button type="button" class="sm ix-mag" data-mag-pull="3.5" data-act="inc" data-id="${i.id}">Add +</button>`;
  const heart = window.CafeIX ? CafeIX.LiquidHeart.markup(i.id, i.name) : "";
  return `<article class="item-card ${out ? "is-out" : ""}">
    <div class="item-media">
      ${media}
      <span class="item-cat-tag">${esc(i.cat)}</span>
      ${badge && !out ? `<span class="item-badge ${badgeCls}">${esc(badge)}</span>` : ""}
      ${out ? `<span class="item-out-badge">Sold out</span>` : ""}
    </div>
    <div class="item-body">
      <div class="item-head">
        <h3><span class="veg-mark" title="Vegetarian"></span>${esc(i.name)}</h3>
        ${heart}
      </div>
      <p class="item-desc">${esc(i.desc || "House special crafted fresh to order.")}</p>
      <div class="item-foot">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="price">${inr(i.price)}</span>
          ${hasOpts && !out && !cl ? `<button type="button" class="cust-link-btn" data-act="customize" data-id="${i.id}" aria-haspopup="dialog" aria-expanded="false">+ Customize</button>` : ""}
        </div>
        ${cta}
      </div>
    </div>
  </article>`;
}

function combosSectionHtml() {
  if (S.cat !== "All" || S.search.trim() || !openState().open) return "";
  return `<section class="combos-section" aria-label="Café Combos">
    <div class="combos-head">
      <h2>Value Combos</h2>
      <span>Tap once to add both items &amp; save</span>
    </div>
    <div class="combos-strip">
      ${COMBOS.map((c) => {
        const key = "combo_" + c.id;
        const q = S.cart[key] || 0;
        const anyOut = c.itemIds.some((id) => S.stock[id] && S.stock[id].out);
        return `<article class="combo-card ix-tilt">
          <div class="combo-top">
            <span class="tag" style="font-size:10.5px;background:var(--surface)">COMBO</span>
            <span class="combo-save">Save ${inr(c.mrp - c.price)}</span>
          </div>
          <h3>${esc(c.name)}</h3>
          <p>${esc(c.desc)}</p>
          <div class="combo-foot">
            <span class="price combo-price">${inr(c.price)} <s>${inr(c.mrp)}</s></span>
            ${
              anyOut
                ? `<span class="sold-label">Unavailable</span>`
                : q
                  ? `<div class="qty"><button type="button" data-act="dec" data-id="${key}">−</button><b>${q}</b><button type="button" data-act="inc" data-id="${key}">+</button></div>`
                  : `<button type="button" class="sm ix-mag" data-mag-pull="3.5" data-act="inc" data-id="${key}">Add Combo +</button>`
            }
          </div>
        </article>`;
      }).join("")}
    </div>
  </section>`;
}

function menuGridHtml() {
  if (!S.menuReady && window.CafeIX) {
    return CafeIX.SkeletonHandoff.skeletons(6);
  }
  const items = filteredMenu();
  if (!items.length) {
    return `<div class="empty-state">${IC.search}<b>No matching dishes</b><p>Try a different search term or switch back to All items.</p><button class="ghost sm" data-act="reset-search" style="margin-top:6px">Show all items</button></div>`;
  }
  return items.map(menuCard).join("");
}

function customerOpenOrders() {
  const tb = qrTable();
  return S.orders.filter(
    (o) =>
      !o.paid &&
      o.status !== "cancelled" &&
      (S.mineIds.includes(o.id) || String(o.table || "1") === tb),
  );
}

function vCust() {
  const open = openState().open;
  const n = Object.values(S.cart).reduce((a, b) => a + b, 0);
  const sub = cartSub();
  const tb = qrTable();
  const myOpen = customerOpenOrders();
  const tab = myOpen.length ? groupTableBill(myOpen, tb) : null;
  const latestMine = S.orders.find((o) => o.id === S.mine);
  const topCard =
    tab && tab.rounds > 0
      ? runningTabCard(tab)
      : latestMine && latestMine.paid
        ? settledCard(latestMine)
        : "";
  const counts = { All: menuList().length };
  menuList().forEach((i) => (counts[i.cat] = (counts[i.cat] || 0) + 1));

  return `${topCard}${closedBanner()}
  <section class="hero-banner" aria-label="Brew & Bite Café">
    <img src="assets/cafe-hero.jpg" alt="Fresh latte art poured at Brew & Bite Café" />
    <div class="hero-scrim"></div>
    <div class="hero-content">
      <div class="hero-meta">
        <span class="hero-status ${open ? "open" : "closed"}">${open ? "Open for orders" : "Currently closed"}</span>
        <span class="hero-status">Table ${esc(tb)}</span>
      </div>
      <h1>Crafted fresh, poured warm.</h1>
      <p>${tab && tab.rounds ? "Want something else? Add more items anytime — everything goes onto one single bill at the counter." : "Order from your table and pay cash or scan QR at the counter when you're done."}</p>
    </div>
  </section>

  ${combosSectionHtml()}

  <div class="menu-toolbar">
    <div class="chips" role="tablist" aria-label="Menu categories" data-ix-tabs="cust-cats">
      ${CATS.map((c) => `<button type="button" role="tab" aria-selected="${c === S.cat}" class="chip ${c === S.cat ? "on" : ""}" data-act="cat" data-v="${c}">${c} <span class="chip-count">${counts[c] || 0}</span></button>`).join("")}
    </div>
    ${
      window.CafeIX
        ? CafeIX.SearchExpand.markup({
            id: "msearch",
            placeholder: "Search coffee, pizza…",
            value: S.search,
            ariaLabel: "Search menu items",
            iconSvg: IC.search,
            slot: true,
          })
        : `<div class="search-wrap">${IC.search}<input id="msearch" type="search" placeholder="Search coffee, pizza…" value="${esc(S.search)}" aria-label="Search menu items" /></div>`
    }
  </div>

  <div class="menu-grid" id="cust-grid">${menuGridHtml()}</div>

  ${
    n && open
      ? `<button type="button" class="cart-dock ix-mag" data-mag-pull="4" data-act="checkout" id="cart-dock">
          <div class="cart-dock-left">
            <span class="cart-count">${n}</span>
            <div>
              <strong>${inr(sub)} <span style="opacity:.7;font-weight:500;font-size:12px">+ GST</span></strong>
              <small>${n} item${n > 1 ? "s" : ""} · ${tab && tab.rounds ? "Adds to Table " + esc(tb) + " tab" : "Table " + esc(tb)}</small>
            </div>
          </div>
          <span class="cart-dock-cta">View order ${IC.arrowRight}</span>
        </button>`
      : ""
  }`;
}

/* ==========================================================================
   CHEF KITCHEN DISPLAY SYSTEM (KDS)
   ========================================================================== */
function ticketCard(o) {
  const m = Math.max(0, Math.floor((Date.now() - o.ts) / 60000));
  const timerCls =
    m >= 10 && o.status !== "ready" ? "late" : m >= 5 && o.status !== "ready" ? "mid" : "";
  const isLate = m >= 10 && o.status !== "ready";
  const nx = {
    new: "Start cooking →",
    preparing: "Mark ready →",
    ready: "Mark served ✓",
  }[o.status];
  const btnCls =
    o.status === "ready" ? "ok-btn ix-mag" : "ix-mag";
  return `<article class="ticket ix-tilt ${isLate ? "late" : ""}">
    <div class="ticket-head">
      <div>
        <span class="ticket-num">#${esc(o.id.slice(-4).toUpperCase())}</span>
        <span class="ticket-table">TBL ${esc(o.table)}</span>
      </div>
      <span class="ticket-timer ${timerCls}">${m < 1 ? "NEW" : m + "m"}</span>
    </div>
    <ul class="ticket-items">
      ${(o.items || []).map((x) => `<li><span class="ticket-qty">${x.q}×</span><span>${esc(x.n)}</span></li>`).join("")}
    </ul>
    ${o.note ? `<div class="ticket-note">${IC.note}<span>${esc(o.note)}</span></div>` : ""}
    <div class="ticket-meta">
      <span>${esc(o.name || "Guest")}</span>
      <span class="tag ${o.paid ? "g" : o.pay === "upi" ? "w" : ""}">${
        o.paid
          ? "Paid " + (o.pay === "counter" ? "CASH" : esc(String(o.pay || "").toUpperCase()))
          : o.pay === "upi"
            ? "Verify UPI"
            : "Open tab · T" + esc(o.table)
      }</span>
    </div>
    <div class="ticket-actions">
      ${o.pay === "upi" && !o.paid ? `<button type="button" class="ok-btn ix-mag" data-act="paid" data-id="${o.id}">${IC.check} Payment received</button>` : ""}
      <button type="button" class="${btnCls}" data-act="adv" data-id="${o.id}">${nx}</button>
    </div>
  </article>`;
}

function stockGridHtml() {
  const q = S.stockSearch.trim().toLowerCase();
  const list = menuList().filter(
    (i) => !q || String(i.name || "").toLowerCase().includes(q) || String(i.cat || "").toLowerCase().includes(q),
  );
  if (!list.length)
    return `<p style="color:var(--mut);font-size:13px;grid-column:1/-1;margin:8px 0">No items match “${esc(q)}”.</p>`;
  return list
    .map(
      (i) => `<button type="button" class="stock-chip ${isOut(i) ? "is-out" : ""}" data-act="stock" data-id="${i.id}" role="switch" aria-checked="${!isOut(i)}" title="Tap to toggle availability">
        <span class="stock-name">${esc(i.e || "")} ${esc(i.name)}</span>
        ${window.CafeIX ? CafeIX.ToggleSquash.switchHtml(!isOut(i), { sm: true, tone: "ok" }) : `<span class="stock-dot" aria-label="${isOut(i) ? "Sold out" : "Available"}"></span>`}
      </button>`,
    )
    .join("");
}

function vChef() {
  const active = S.orders.filter((o) => ["new", "preparing", "ready"].includes(o.status));
  const cNew = active.filter((o) => o.status === "new").length;
  const cPrep = active.filter((o) => o.status === "preparing").length;
  const cReady = active.filter((o) => o.status === "ready").length;
  const avgWait = active.length
    ? Math.round(active.reduce((a, o) => a + Math.max(0, (Date.now() - o.ts) / 60000), 0) / active.length)
    : 0;
  const lateCount = active.filter((o) => o.status !== "ready" && (Date.now() - o.ts) / 60000 >= 10).length;
  const soldOutCount = menuList().filter(isOut).length;

  const col = (st, t) => {
    const l = S.orders
      .filter((o) => o.status === st)
      .sort((a, b) => a.ts - b.ts);
    return `<section class="col" data-col="${st}">
      <div class="col-head">
        <span class="col-title"><span class="col-dot"></span>${t}</span>
        <span class="badge">${l.length}</span>
      </div>
      ${
        l.map(ticketCard).join("") ||
        `<div class="empty-state" style="padding:48px 12px">${IC.coffee}<b>All clear</b><p>No tickets in ${t.toLowerCase()} right now.</p></div>`
      }
    </section>`;
  };

  return `<div class="kds-top">
    <div>
      <h1>Kitchen Display</h1>
      <p>Tickets update live and sort oldest first. Orders waiting over 10 minutes highlight in red.</p>
    </div>
    <div class="row-wrap">
      ${lateCount ? `<span class="tag b">${lateCount} overdue</span>` : `<span class="tag g">On pace</span>`}
      <span class="kds-clock" id="kds-clock">${istClockText()}</span>
    </div>
  </div>

  <section class="kds-stats" aria-label="Kitchen summary">
    <div class="kds-stat warn"><div><span>New Queue</span><b>${cNew}</b></div></div>
    <div class="kds-stat"><div><span>Cooking</span><b>${cPrep}</b></div></div>
    <div class="kds-stat ok"><div><span>Ready</span><b>${cReady}</b></div></div>
    <div class="kds-stat ${avgWait >= 10 ? "bad" : ""}"><div><span>Avg Wait</span><b>${avgWait}<small style="font-size:14px;font-weight:500">m</small></b></div></div>
  </section>

  <div class="kan">
    ${col("new", "New")}
    ${col("preparing", "Cooking")}
    ${col("ready", "Ready to serve")}
  </div>

  <section class="stock-panel">
    <div class="row" style="flex-wrap:wrap;gap:10px">
      <div>
        <h3 style="font-size:19px">Item Availability</h3>
        <p class="panel-sub">Tap any dish to mark it sold out. Changes sync to customer menus instantly. (${menuList().length - soldOutCount} in stock · ${soldOutCount} sold out)</p>
      </div>
      ${
        window.CafeIX
          ? CafeIX.SearchExpand.markup({
              id: "stocksearch",
              placeholder: "Filter menu…",
              value: S.stockSearch,
              ariaLabel: "Filter stock items",
              iconSvg: IC.search,
            })
          : `<div class="search-wrap" style="width:220px">${IC.search}<input id="stocksearch" type="search" placeholder="Filter menu…" value="${esc(S.stockSearch)}" aria-label="Filter stock items" /></div>`
      }
    </div>
    <div class="stock-grid" id="chef-stock-grid">${stockGridHtml()}</div>
  </section>`;
}

/* ==========================================================================
   OWNER OPERATIONS WORKSPACE
   ========================================================================== */
function pendingUpiBox() {
  const p = S.orders
    .filter((o) => o.status === "pending")
    .sort((a, b) => a.ts - b.ts);
  if (!p.length) return "";
  return `<section class="pending-alert" aria-live="polite">
    <div class="row">
      <div class="row-wrap">
        <h3 style="font-size:19px">UPI payments to confirm</h3>
        <span class="badge">${p.length}</span>
      </div>
      <span class="tag w">Action needed</span>
    </div>
    <p class="panel-sub">Verify the exact amount in your UPI / FamPay app before sending the order to the kitchen.</p>
    ${p
      .map(
        (o) => `<div class="pending-item">
          <div class="row" style="flex-wrap:wrap">
            <div>
              <b class="mono" style="font-size:15px">#${esc(o.id.slice(-4).toUpperCase())}</b>
              <span style="margin:0 6px;color:var(--mut)">·</span>
              <b>${esc(o.name || "Guest")}</b>
              <span class="tag" style="margin-left:6px">Table ${esc(o.table)}</span>
            </div>
            <b style="font-size:17px;color:var(--acc)" class="tabular">${inr(o.total)}</b>
          </div>
          <div style="font-size:13px;color:var(--mut)">${(o.items || []).map((x) => `${x.q}× ${esc(x.n)}`).join(", ")}${o.phone ? ` · ${esc(o.phone)}` : ""}</div>
          <div class="row-wrap" style="margin-top:4px">
            <button type="button" class="ok-btn ix-mag" style="flex:1" data-act="paid" data-id="${o.id}">${IC.check} Payment received</button>
            <button type="button" class="ghost ix-hold" data-hold="1200" data-hold-style="linear" data-hold-tone="bad" data-hold-label="Hold 1.2s to cancel" data-hold-hint="Press &amp; hold 1.2s to cancel order" data-act="payno" data-id="${o.id}">Not received</button>
          </div>
        </div>`,
      )
      .join("")}
  </section>`;
}

function hoursCard() {
  const h = S.hours || { open: "09:00", close: "22:00", mode: "auto" };
  const s = openState();
  return `<section class="panel-card">
    <div class="row" style="flex-wrap:wrap;gap:10px">
      <div>
        <h3>Café hours</h3>
        <p class="panel-sub">Automatic mode opens &amp; closes ordering daily on India time (IST). Active orders continue uninterrupted.</p>
      </div>
      <span class="tag ${s.open ? "g" : "b"}">${s.open ? "Open now" : "Closed now"}</span>
    </div>
    <div class="hours-grid">
      <div>
        <label class="field-lbl" for="hopen">Opens</label>
        <input id="hopen" type="time" value="${esc(h.open)}" />
      </div>
      <div>
        <label class="field-lbl" for="hclose">Closes</label>
        <input id="hclose" type="time" value="${esc(h.close)}" />
      </div>
      <div>
        <label class="field-lbl" for="hmode">Mode</label>
        <select id="hmode">
          <option value="auto" ${h.mode === "auto" ? "selected" : ""}>Automatic (by timing)</option>
          <option value="open" ${h.mode === "open" ? "selected" : ""}>Open now (override)</option>
          <option value="closed" ${h.mode === "closed" ? "selected" : ""}>Closed now (override)</option>
        </select>
      </div>
      <button type="button" class="ix-mag" data-act="hours" style="height:42px">Save hours</button>
    </div>
  </section>`;
}

function paymentDonutSvg(pays) {
  const entries = [
    { k: "counter", label: "Cash", count: pays.counter || 0, color: "#a94f1e" },
    { k: "upi", label: "UPI / QR", count: pays.upi || 0, color: "#2e6b46" },
    { k: "open", label: "Open tab", count: pays.open || 0, color: "#d49a3a" },
    ...(pays.card ? [{ k: "card", label: "Card", count: pays.card, color: "#4b6b8a" }] : []),
  ];
  const total = entries.reduce((a, e) => a + e.count, 0);
  const r = 42,
    circ = 2 * Math.PI * r;
  let offset = 0;
  const rings = total
    ? entries
        .filter((e) => e.count > 0)
        .map((e) => {
          const dash = (e.count / total) * circ;
          const el = `<circle cx="56" cy="56" r="${r}" fill="none" stroke="${e.color}" stroke-width="14" stroke-dasharray="${dash} ${circ - dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 56 56)"/>`;
          offset += dash;
          return el;
        })
        .join("")
    : `<circle cx="56" cy="56" r="${r}" fill="none" stroke="var(--bg-elev)" stroke-width="14"/>`;

  return `<div class="pay-donut-wrap">
    <svg width="112" height="112" viewBox="0 0 112 112" aria-label="Payment split chart">
      ${rings}
      <text x="56" y="53" text-anchor="middle" fill="var(--ink)" font-family="var(--font-display)" font-size="20" font-weight="600">${total}</text>
      <text x="56" y="69" text-anchor="middle" fill="var(--mut)" font-size="10" font-weight="600">ORDERS</text>
    </svg>
    <div class="pay-legend">
      ${entries
        .map(
          (e) => `<div class="pay-leg-row">
            <span class="pay-leg-name"><span class="pay-swatch" style="background:${e.color}"></span>${e.label}</span>
            <span class="tabular"><b>${e.count}</b> <small style="color:var(--mut)">(${total ? Math.round((e.count / total) * 100) : 0}%)</small></span>
          </div>`,
        )
        .join("")}
    </div>
  </div>`;
}

function hourlyActivityHtml(orders) {
  const startH = 9;
  const buckets = Array(12).fill(0);
  orders.forEach((o) => {
    const h = Number(
      new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", hourCycle: "h23" }).format(
        new Date(o.ts || Date.now()),
      ),
    );
    const idx = h - startH;
    if (idx >= 0 && idx < 12) buckets[idx]++;
  });
  const max = Math.max(1, ...buckets);
  return `<div class="hourly-chart" aria-label="Orders by hour (IST)">
    ${buckets
      .map((c, i) => {
        const hr = startH + i;
        const lbl = hr === 12 ? "12p" : hr > 12 ? hr - 12 + "p" : hr + "a";
        const pct = Math.max(6, Math.round((c / max) * 100));
        return `<div class="h-col" title="${lbl}: ${c} order${c === 1 ? "" : "s"}">
          <div class="h-bar ${c ? "active" : ""}" style="height:${c ? pct : 6}%"></div>
          <span class="h-lbl">${lbl}</span>
        </div>`;
      })
      .join("")}
  </div>`;
}

function ownerOrdersTableHtml() {
  const q = S.orderSearch.trim().toLowerCase();
  const baseList = filterByRange(S.orders, S.ownerRange);
  const list = [...baseList]
    .filter((o) => {
      if (S.orderFilter === "open" && ["served", "cancelled", "pending"].includes(o.status)) return false;
      if (S.orderFilter === "unpaid" && (o.paid || o.status === "cancelled")) return false;
      if (S.orderFilter === "pending" && o.status !== "pending") return false;
      if (S.orderFilter === "served" && o.status !== "served") return false;
      if (S.orderFilter === "cancelled" && o.status !== "cancelled") return false;
      if (!q) return true;
      return (
        String(o.id).toLowerCase().includes(q) ||
        String(o.name || "").toLowerCase().includes(q) ||
        String(o.table || "").includes(q) ||
        String(o.phone || "").includes(q)
      );
    })
    .sort((a, b) => b.ts - a.ts)
    .slice(0, S.ownerTab === "orders" ? 100 : 12);

  if (!list.length) {
    return `<tr><td colspan="7"><div class="empty-state" style="padding:26px">${IC.orders}<b>No orders in this range</b><p>Try switching to 7 Days or All Time, or wait for new incoming orders.</p></div></td></tr>`;
  }
  return list
    .map((x) => {
      const stCls = {
        new: "i",
        preparing: "w",
        ready: "g",
        served: "g",
        pending: "w",
        cancelled: "b",
      }[x.status] || "";
      const payLabel = x.paid
        ? `Paid · ${x.pay === "counter" ? "CASH" : String(x.pay || "").toUpperCase()}`
        : x.status === "cancelled"
          ? "Cancelled"
          : x.pay === "upi"
            ? "Pending UPI"
            : "Open tab";
      const pm = prepMinutes(x);
      return `<tr>
        <td class="mono"><b>#${esc(x.id.slice(-4).toUpperCase())}</b></td>
        <td>${esc(x.name || "Guest")}${x.phone ? `<div style="font-size:11.5px;color:var(--mut)">${esc(x.phone)}</div>` : ""}</td>
        <td><span class="tag">T${esc(x.table)}</span></td>
        <td class="tabular"><b>${inr(x.total)}</b></td>
        <td>
          <span class="tag ${x.paid ? "g" : x.status === "cancelled" ? "b" : "w"}">${esc(payLabel)}</span>
          ${!x.paid && x.status !== "cancelled" ? ` <button type="button" class="subtle sm" data-act="settle-qr" data-table="${esc(x.table)}" style="margin-left:4px">QR Pay</button>` : ""}
        </td>
        <td><span class="tag ${stCls}">${esc(x.status)}</span>${pm !== null ? ` <small style="color:var(--mut);font-family:var(--font-mono)">${pm}m</small>` : ""}</td>
        <td>
          <div class="row-wrap">
            ${!x.paid && x.status !== "cancelled" ? `<button type="button" class="ghost sm" data-act="table-bill" data-table="${esc(x.table)}">${IC.receipt} Table Bill</button>` : `<button type="button" class="ghost sm" data-act="receipt" data-id="${x.id}">${IC.receipt} Bill</button>`}
            ${waBtn(x)}
          </div>
        </td>
      </tr>`;
    })
    .join("");
}

function ownerOrdersSection(showFullControls = true) {
  const filters = [
    ["all", "All"],
    ["unpaid", "Open tabs"],
    ["open", "In kitchen"],
    ["served", "Served"],
    ["cancelled", "Cancelled"],
  ];
  return `<section class="panel-card">
    <div class="row" style="flex-wrap:wrap;gap:12px">
      <div>
        <h3>${showFullControls ? "Orders log" : "Recent orders"}</h3>
        <p class="panel-sub">${showFullControls ? "Filter, confirm payments, and open printable bills." : "Latest orders in selected date range."}</p>
      </div>
      ${
        showFullControls
          ? `<div class="row-wrap">${
              window.CafeIX
                ? CafeIX.SearchExpand.markup({
                    id: "osearch",
                    placeholder: "Search #, table, name…",
                    value: S.orderSearch,
                    ariaLabel: "Search orders",
                    iconSvg: IC.search,
                  })
                : `<div class="search-wrap" style="width:210px">${IC.search}<input id="osearch" type="search" placeholder="Search #, table, name…" value="${esc(S.orderSearch)}" aria-label="Search orders" /></div>`
            }<button type="button" class="ghost sm" data-act="export-csv">Export CSV</button></div>`
          : `<button type="button" class="ghost sm" data-act="otab" data-v="orders">View all ${IC.arrowRight}</button>`
      }
    </div>
    ${
      showFullControls
        ? `<div class="chips" style="margin-top:12px" role="tablist" aria-label="Order filter" data-ix-tabs="owner-ofilters">${filters.map(([k, l]) => `<button type="button" role="tab" aria-selected="${S.orderFilter === k}" class="chip ${S.orderFilter === k ? "on" : ""}" data-act="ofilter" data-v="${k}">${l}</button>`).join("")}</div>`
        : ""
    }
    <div class="table-wrap">
      <table class="ops-table">
        <thead><tr><th>Order</th><th>Guest</th><th>Table</th><th>Total</th><th>Payment</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody id="owner-orders-body">${ownerOrdersTableHtml()}</tbody>
      </table>
    </div>
  </section>`;
}

function ownerMenuSection() {
  const cats = ["All", ...CATS.slice(1)];
  const list = S.menu.filter((i) => S.menuCat === "All" || i.cat === S.menuCat);
  return `<section class="panel-card">
    <div class="row" style="flex-wrap:wrap;gap:10px">
      <div>
        <h3>Menu manager</h3>
        <p class="panel-sub">Edit names, prices, categories, or availability. Changes save immediately on blur/change.</p>
      </div>
      ${S.menu.length ? "" : `<button type="button" class="ix-mag" data-act="seed">Load starter menu</button>`}
    </div>

    ${
      S.menu.length
        ? `<div class="chips" style="margin-top:14px" role="tablist" aria-label="Menu manager categories" data-ix-tabs="owner-mcats">${cats.map((c) => `<button type="button" role="tab" aria-selected="${S.menuCat === c}" class="chip ${S.menuCat === c ? "on" : ""}" data-act="mcat" data-v="${c}">${c}</button>`).join("")}</div>
           <div class="mgr-list">
             ${list
               .map((i) => {
                 const p = photoFor(i);
                 const thumb = p
                   ? `<img class="mgr-thumb" src="${esc(p)}" alt="" loading="lazy" onerror="this.outerHTML='<div class=&quot;mgr-thumb-fb&quot;>${esc(i.e || "🍽️")}</div>'">`
                   : `<div class="mgr-thumb-fb">${esc(i.e || "🍽️")}</div>`;
                 return `<div class="mgr-row">
                   ${thumb}
                   <input data-f="e" data-id="${i.id}" value="${esc(i.e)}" aria-label="Emoji" style="text-align:center" />
                   <input data-f="name" data-id="${i.id}" value="${esc(i.name)}" aria-label="Item name" />
                   <input type="number" min="0" data-f="price" data-id="${i.id}" value="${i.price}" aria-label="Price in rupees" />
                   <select data-f="cat" data-id="${i.id}" aria-label="Category">${CATS.slice(1).map((c) => `<option ${c === i.cat ? "selected" : ""}>${c}</option>`).join("")}</select>
                   <button type="button" class="${isOut(i) ? "bad-btn" : "ghost"} sm" data-act="stock" data-id="${i.id}" role="switch" aria-checked="${!isOut(i)}" style="gap:8px">${window.CafeIX ? CafeIX.ToggleSquash.switchHtml(!isOut(i), { sm: true, tone: "ok" }) : ""}<span>${isOut(i) ? "Sold out" : "In stock"}</span></button>
                   <button type="button" class="ghost sm ix-hold" data-hold="1200" data-hold-style="radial" data-hold-tone="bad" data-hold-label="Hold 1.2s to delete" data-hold-hint="Press &amp; hold 1.2s to delete ${esc(i.name)}" data-act="del" data-id="${i.id}" aria-label="Delete ${esc(i.name)}" style="color:var(--bad)">${IC.trash}</button>
                 </div>`;
               })
               .join("")}
           </div>`
        : `<div class="empty-state" style="padding:26px">${IC.coffee}<b>Using starter menu</b><p>Customers currently see the built-in 13-item starter menu. Load it into your database to edit prices or toggle items.</p></div>`
    }

    <div style="margin-top:20px">
      <h4 style="font-size:16px">Add a new item</h4>
      <div class="mgr-add-form">
        <input id="ne" placeholder="🍩" maxlength="4" style="text-align:center" aria-label="New item emoji" />
        <input id="nn" placeholder="Item name (e.g. Hazelnut Latte)" aria-label="New item name" />
        <input id="np" type="number" min="0" placeholder="₹ Price" aria-label="New item price" />
        <select id="nc" aria-label="New item category">${CATS.slice(1).map((c) => `<option>${c}</option>`).join("")}</select>
        <button type="button" class="ix-mag" data-act="add">Add item</button>
      </div>
    </div>
  </section>`;
}

function requestsBanner() {
  const active = (S.requests || []).filter((r) => !r.resolved).sort((a, b) => (a.ts || 0) - (b.ts || 0));
  if (!active.length) return "";
  return `<section class="req-alert" aria-live="polite">
    <div class="row">
      <div class="row-wrap">${IC.bell}<b style="font-size:15.5px">Table Requests</b><span class="badge">${active.length}</span></div>
      <span class="tag i">Live alerts</span>
    </div>
    ${active
      .map(
        (r) => `<div class="req-item">
          <div>
            <b>Table ${esc(r.table)}</b> — ${r.type === "bill" ? `requested the bill <b class="mono">(${inr(r.total)})</b>` : "called for a waiter"}
            <div style="font-size:11.5px;color:var(--mut)">${Math.max(0, Math.floor((Date.now() - (r.ts || Date.now())) / 60000)) < 1 ? "just now" : Math.floor((Date.now() - (r.ts || Date.now())) / 60000) + "m ago"}</div>
          </div>
          <div class="row-wrap">
            ${r.type === "bill" ? `<button type="button" class="sm" data-act="settle-qr" data-table="${esc(r.table)}">${IC.qr} Show QR</button>` : ""}
            <button type="button" class="ghost sm" data-act="req-done" data-id="${r.id}">${IC.check} Done</button>
          </div>
        </div>`,
      )
      .join("")}
  </section>`;
}

function ownerTableTabsSection() {
  const tabs = openTableTabs();
  if (!tabs.length) {
    return `<section class="panel-card">
      <div class="empty-state" style="padding:48px 20px">
        ${IC.check}
        <b>All tables settled!</b>
        <p>When a guest places an order from any table, their combined running bill appears here ready for Cash or UPI QR payment.</p>
      </div>
    </section>`;
  }
  const totalDue = tabs.reduce((a, t) => a + t.total, 0);
  const totalRounds = tabs.reduce((a, t) => a + t.rounds, 0);
  const unserved = tabs.reduce((a, t) => a + t.activeKitchen, 0);

  return `
    <section class="stats-grid" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr))">
      <div class="stat-card">
        <div class="stat-label"><span>Open tables</span><span class="stat-icon">${IC.coffee}</span></div>
        <div class="stat-val">${tabs.length}</div>
        <div class="stat-sub">${totalRounds} combined round${totalRounds > 1 ? "s" : ""}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label"><span>Pending collection</span><span class="stat-icon">${IC.wallet}</span></div>
        <div class="stat-val">${inr(totalDue)}</div>
        <div class="stat-sub">Incl. 5% GST across tabs</div>
      </div>
      <div class="stat-card">
        <div class="stat-label"><span>Still in kitchen</span><span class="stat-icon">${IC.flame}</span></div>
        <div class="stat-val">${unserved}</div>
        <div class="stat-sub">${unserved ? "Rounds being prepared" : "All rounds served"}</div>
      </div>
    </section>

    <div class="tab-grid">
      ${tabs
        .map(
          (tab) => `<article class="tab-card ix-tilt">
            <div class="tab-card-head">
              <div>
                <div class="tab-title">Table ${esc(tab.table)}</div>
                <div style="font-size:12px;color:var(--mut);margin-top:3px">
                  ${tab.rounds} order${tab.rounds > 1 ? "s" : ""} · Since ${new Date(tab.firstTs).toLocaleTimeString("en-IN", { timeZone: TZ, hour: "2-digit", minute: "2-digit" })}
                </div>
              </div>
              <span class="tag ${tab.activeKitchen ? "w" : "g"}">${tab.activeKitchen ? tab.activeKitchen + " in kitchen" : "All served"}</span>
            </div>

            <div class="tab-rounds">
              ${tab.orders
                .map(
                  (o, idx) => `<span class="tag" style="font-size:11px">R${idx + 1} #${esc(o.id.slice(-4).toUpperCase())} · ${esc(o.status)}</span>`,
                )
                .join("")}
            </div>

            <ul class="tab-items">
              ${tab.items
                .map(
                  (it) => `<li>
                    <span class="tab-item-left"><span class="tab-qty">${it.q}×</span><span>${esc(it.n)}</span></span>
                    <span class="tabular" style="font-weight:600">${inr(it.p * it.q)}</span>
                  </li>`,
                )
                .join("")}
            </ul>

            ${tab.notes.length ? `<div class="ticket-note" style="font-size:12px">${IC.note}<span>${tab.notes.map((n) => esc(n.text)).join(" · ")}</span></div>` : ""}

            <div class="tab-totals">
              <div class="ln"><span style="color:var(--mut)">Subtotal</span><span class="tabular">${inr(tab.sub)}</span></div>
              <div class="ln"><span style="color:var(--mut)">GST (5%)</span><span class="tabular">${inr(tab.gst)}</span></div>
              <div class="ln tot"><span>Total Bill</span><span class="tabular">${inr(tab.total)}</span></div>
            </div>

            <div class="tab-actions-3">
              <button type="button" class="ok-btn ix-mag" data-act="settle-cash-modal" data-table="${esc(tab.table)}">${IC.wallet} Cash Paid</button>
              <button type="button" class="ix-mag" data-act="settle-qr" data-table="${esc(tab.table)}">${IC.qr} Generate QR</button>
              <div class="sm-row">
                <button type="button" class="ghost sm" data-act="edit-tab" data-table="${esc(tab.table)}">Edit</button>
                <button type="button" class="ghost sm" data-act="move-tab" data-table="${esc(tab.table)}">Move</button>
                <button type="button" class="ghost sm" data-act="table-bill" data-table="${esc(tab.table)}">Bill</button>
              </div>
            </div>
          </article>`,
        )
        .join("")}
    </div>
  `;
}

function ownerRangeToggle() {
  const ranges = [["today", "Today"], ["week", "7 Days"], ["all", "All Time"]];
  return `<div class="seg-filter" role="tablist" aria-label="Date range" data-ix-tabs="owner-range">
    ${ranges.map(([k, l]) => `<button type="button" role="tab" aria-selected="${S.ownerRange === k}" class="${S.ownerRange === k ? "on" : ""}" data-act="orange" data-v="${k}">${l}</button>`).join("")}
  </div>`;
}

function vOwner() {
  const o = filterByRange(S.orders, S.ownerRange);
  const tabs = openTableTabs();
  const activeReqs = (S.requests || []).filter((r) => !r.resolved).length;
  const rev = o.filter((x) => x.paid).reduce((a, x) => a + (x.total || 0), 0);
  const due = tabs.reduce((a, t) => a + t.total, 0);
  const all = o.filter((x) => x.status !== "cancelled").reduce((a, x) => a + (x.total || 0), 0);
  const avgPrep = avgPrepMinutes(o);
  const pendCount = S.orders.filter((x) => x.status === "pending").length;
  const tally = {};
  const revByItem = {};
  const pays = { counter: 0, upi: 0, open: 0, card: 0 };
  o.forEach((x) => {
    if (x.status === "cancelled") return;
    if (!x.paid) pays.open++;
    else pays[x.pay] = (pays[x.pay] || 0) + 1;
    (x.items || []).forEach((i) => {
      tally[i.n] = (tally[i.n] || 0) + i.q;
      revByItem[i.n] = (revByItem[i.n] || 0) + i.p * i.q;
    });
  });
  const top = Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const mx = top.length ? top[0][1] : 1;

  const navItems = [
    ["overview", "Overview", IC.grid, 0],
    ["tables", "Table Bills", IC.qr, tabs.length + activeReqs],
    ["orders", "Orders", IC.orders, pendCount],
    ["menu", "Menu Manager", IC.coffee, 0],
    ["hours", "Hours & QR", IC.clock, 0],
  ];

  let body = "";
  if (S.ownerTab === "overview") {
    body = `
      <div class="page-head">
        <div>
          <h1>Overview</h1>
          <p>Live snapshot of open table bills, revenue, prep speed, and service pings.</p>
        </div>
        <div class="row-wrap">
          ${ownerRangeToggle()}
          <button type="button" class="ghost sm" data-act="day-summary">Closing Summary</button>
          <button type="button" class="ghost sm" data-act="export-csv">CSV</button>
        </div>
      </div>
      ${requestsBanner()}
      ${
        tabs.length
          ? `<section class="panel-card" style="padding:16px 18px">
              <div class="row" style="margin-bottom:10px;flex-wrap:wrap">
                <div>
                  <h3 style="font-size:17px">Active Table Tabs</h3>
                  <p class="panel-sub">Tap a table to auto-generate its combined UPI QR bill or settle in Cash.</p>
                </div>
                <button type="button" class="ghost sm" data-act="otab" data-v="tables">Manage all ${IC.arrowRight}</button>
              </div>
              <div class="overview-tabs-strip">
                ${tabs
                  .map(
                    (t) => `<button type="button" class="mini-tab-pill" data-act="settle-qr" data-table="${esc(t.table)}">
                      <div style="text-align:left"><b>Table ${esc(t.table)}</b><small>${t.rounds} order${t.rounds > 1 ? "s" : ""} · ${t.activeKitchen ? t.activeKitchen + " cooking" : "Ready to pay"}</small></div>
                      <span class="mini-tab-amt">${inr(t.total)}</span>
                    </button>`,
                  )
                  .join("")}
              </div>
            </section>`
          : ""
      }
      ${pendingUpiBox()}
      <section class="stats-grid" aria-label="Key metrics">
        <div class="stat-card">
          <div class="stat-label"><span>Collected revenue</span><span class="stat-icon">${IC.wallet}</span></div>
          <div class="stat-val">${inr(rev)}</div>
          <div class="stat-sub">Open tabs: ${inr(due)}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label"><span>Open table tabs</span><span class="stat-icon">${IC.qr}</span></div>
          <div class="stat-val">${tabs.length}</div>
          <div class="stat-sub">${inr(due)} due at counter</div>
        </div>
        <div class="stat-card">
          <div class="stat-label"><span>Orders (${S.ownerRange === "today" ? "today" : S.ownerRange === "week" ? "7d" : "all"})</span><span class="stat-icon">${IC.orders}</span></div>
          <div class="stat-val">${o.length}</div>
          <div class="stat-sub">Avg: ${inr(o.length ? Math.round(all / o.length) : 0)}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label"><span>Avg prep time</span><span class="stat-icon">${IC.clock}</span></div>
          <div class="stat-val">${avgPrep !== null ? avgPrep + "m" : "—"}</div>
          <div class="stat-sub">${avgPrep !== null ? "Kitchen ready speed" : "Tracks on ready orders"}</div>
        </div>
      </section>
      <div class="charts-grid">
        <section class="panel-card">
          <h3>Top sellers</h3>
          <p class="panel-sub">Highest volume dishes in selected range</p>
          ${
            top.length
              ? `<div class="rank-list">${top
                  .map(
                    ([n, q]) => `<div>
                      <div class="rank-item-top">
                        <span>${esc(n)}</span>
                        <span class="tabular">${q} sold <small style="color:var(--mut);font-weight:500">· ${inr(revByItem[n])}</small></span>
                      </div>
                      <div class="rank-track"><div class="rank-fill" style="width:${Math.round((q / mx) * 100)}%"></div></div>
                    </div>`,
                  )
                  .join("")}</div>`
              : `<div class="empty-state" style="padding:26px">${IC.coffee}<p>Sales rankings will appear once orders roll in.</p></div>`
          }
        </section>
        <section class="panel-card">
          <h3>Payment mix</h3>
          <p class="panel-sub">Settled Cash vs UPI / QR vs open tabs</p>
          ${paymentDonutSvg(pays)}
        </section>
      </div>
      <section class="panel-card">
        <div class="row">
          <div>
            <h3>Hourly order volume</h3>
            <p class="panel-sub">Peak café hours (9 AM – 8 PM IST)</p>
          </div>
        </div>
        ${hourlyActivityHtml(o)}
      </section>
      ${ownerOrdersSection(false)}
    `;
  } else if (S.ownerTab === "tables") {
    body = `
      <div class="page-head">
        <div>
          <h1>Table Bills</h1>
          <p>Edit items, shift tables, calculate cash change, or generate an instant UPI QR at the counter.</p>
        </div>
      </div>
      ${requestsBanner()}
      ${ownerTableTabsSection()}
    `;
  } else if (S.ownerTab === "orders") {
    body = `
      <div class="page-head">
        <div>
          <h1>Orders</h1>
          <p>Filter orders by date range, export CSV, and open combined table bills.</p>
        </div>
        <div class="row-wrap">
          ${ownerRangeToggle()}
          <button type="button" class="sm" data-act="otab" data-v="tables">${IC.qr} Table Bills (${tabs.length})</button>
        </div>
      </div>
      ${pendingUpiBox()}
      ${ownerOrdersSection(true)}
    `;
  } else if (S.ownerTab === "menu") {
    body = `
      <div class="page-head">
        <div>
          <h1>Menu Manager</h1>
          <p>Update prices, add new specials, or mark items sold out instantly.</p>
        </div>
      </div>
      ${ownerMenuSection()}
    `;
  } else if (S.ownerTab === "hours") {
    body = `
      <div class="page-head">
        <div>
          <h1>Hours &amp; Table QRs</h1>
          <p>Control café opening hours and generate printable QR table cards.</p>
        </div>
      </div>
      ${hoursCard()}
      <section class="panel-card">
        <div class="row" style="flex-wrap:wrap;gap:14px">
          <div>
            <h3>Printable Table QR Studio</h3>
            <p class="panel-sub">Generate crisp, print-ready table tents linking directly to each table number (1–20).</p>
          </div>
          <a href="qr.html" class="btn ix-mag">${IC.qr} Open QR Studio</a>
        </div>
      </section>
    `;
  }

  return `<div class="owner-layout">
    <aside class="owner-sidebar" aria-label="Owner navigation">
      ${navItems
        .map(
          ([id, lbl, ic, b]) => `<button type="button" class="owner-nav-btn ${S.ownerTab === id ? "on" : ""}" data-act="otab" data-v="${id}">
            <span class="owner-nav-left">${ic}<span>${lbl}</span></span>
            ${b ? `<span class="badge">${b}</span>` : ""}
          </button>`,
        )
        .join("")}
      <div class="owner-side-divider"></div>
      <a class="owner-side-link" href="chef.html">${IC.flame} Kitchen Display ${IC.ext}</a>
      <a class="owner-side-link" href="customer.html">${IC.coffee} Customer Menu ${IC.ext}</a>
      <a class="owner-side-link" href="qr.html">${IC.qr} Table QR Studio ${IC.ext}</a>
    </aside>
    <div class="owner-content">${body}</div>
  </div>`;
}

/* ==========================================================================
   STAFF AUTH / LOCK SCREEN
   ========================================================================== */
const PINS = { chef: "1234", owner: "4321" };
const authed = () => {
  const r = route();
  if (!PINS[r]) return true;
  if (FB) {
    const u = FB.auth.currentUser,
      E = window.STAFF_EMAILS || {};
    return !!u && (u.email === E[r] || u.email === E.owner);
  }
  return (
    ss.get("cafe_auth_" + r) === "1" ||
    (r === "chef" && ss.get("cafe_auth_owner") === "1")
  );
};
const vLock = () => {
  const r = route();
  const staffEmail = (window.STAFF_EMAILS || {})[r] || "";
  return `<div class="lock-shell">
  <div class="lock-card">
    <div class="lock-emblem">${IC.lock}</div>
    <h1>${r === "chef" ? "Kitchen Display" : "Owner Dashboard"}</h1>
    <p>${FB ? `Sign in as <strong>${esc(staffEmail)}</strong> to access live orders.` : "Enter your staff PIN to continue."}</p>
    <input id="pin" type="password" ${FB ? "" : 'inputmode="numeric"'} maxlength="64" placeholder="${FB ? "Password" : "••••"}" autocomplete="current-password" />
    <button type="button" class="ix-mag" style="width:100%;padding:12px" data-act="unlock">Unlock workspace</button>
    <a class="lock-back" href="index.html">← Back to Brew &amp; Bite Portal</a>
  </div>
</div>`;
};

/* Render Orchestrator */
function render() {
  const r = route();
  const a = document.activeElement;
  if (a && /INPUT|SELECT|TEXTAREA/.test(a.tagName) && $("#view").contains(a))
    return;
  if (window.CafeIX) CafeIX.beforeRender();
  const lb = $("#lockbtn");
  if (lb) lb.hidden = !PINS[r] || !authed();
  $("#view").innerHTML = authed()
    ? { customer: vCust, chef: vChef, owner: vOwner }[r]()
    : vLock();
  updateHeaderDecor();
  if (window.CafeIX) CafeIX.afterRender($("#view"), { animateTabs: true });
}

/* ==========================================================================
   RECEIPT & CHECKOUT MODALS
   ========================================================================== */
function receipt(o) {
  const pm =
    o.pay === "upi" ? "UPI / QR" : o.pay === "card" ? "Card" : "Cash";
  const L = (a, b, c = "") =>
    `<div class="ln ${c}"><span>${a}</span><span class="tabular">${b}</span></div>`;
  const paidTag = o.paid
    ? `<span class="receipt-stamp tag g">Paid · ${esc(pm)}</span>`
    : `<span class="receipt-stamp tag">Added to Table ${esc(o.table)} tab</span>`;
  $("#modal").innerHTML = `<div class="sheet">
    <div class="sheet-handle"></div>
    <div class="receipt-card" id="receipt">
      <div class="receipt-brand">
        <h2>Brew &amp; Bite Café</h2>
        <span>Order Receipt</span>
        <div>${paidTag}</div>
      </div>
      ${L("Order #" + esc(o.id.slice(-4).toUpperCase()), new Date(o.ts).toLocaleString("en-IN"))}
      <div style="font-size:13px;color:var(--mut);margin-bottom:10px">${esc(o.name || "Guest")}${o.phone ? " · " + esc(o.phone) : ""} · Table ${esc(o.table)}</div>
      <div style="border-top:1px dashed var(--line-strong);padding-top:8px">
        ${(o.items || []).map((x) => L(`${x.q} × ${esc(x.n)}`, inr(x.p * x.q))).join("")}
      </div>
      <div style="border-top:1px dashed var(--line-strong);margin-top:8px;padding-top:8px">
        ${L("Subtotal", inr(o.sub))}
        ${L("GST (5%)", inr(o.gst))}
        ${L("This Round", inr(o.total), "tot")}
      </div>
      ${o.note ? `<p style="font-size:12.5px;color:var(--mut);margin:10px 0 0"><b>Note:</b> ${esc(o.note)}</p>` : ""}
      ${!o.paid ? `<p style="text-align:center;color:var(--mut);font-size:12.5px;margin:12px 0 0">Pay Cash or scan QR at the counter when you finish. Extra orders add to this same table bill.</p>` : `<p style="text-align:center;color:var(--mut);font-size:12.5px;margin:12px 0 0">Thank you for visiting!</p>`}
    </div>
    <div class="row noprint" style="margin-top:16px">
      <button type="button" class="ghost" data-act="close">Close</button>
      <button type="button" data-act="print">${IC.printer} Print / Save PDF</button>
    </div>
  </div>`;
  $("#modal").classList.add("open");
}

function combinedReceipt(tab, isSettled = false) {
  const L = (a, b, c = "") =>
    `<div class="ln ${c}"><span>${a}</span><span class="tabular">${b}</span></div>`;
  const pm = tab.pay === "upi" ? "UPI / QR" : tab.pay === "card" ? "Card" : "Cash";
  const stamp = isSettled
    ? `<span class="receipt-stamp tag g">Paid · ${esc(pm)} · ${tab.rounds} order${tab.rounds > 1 ? "s" : ""}</span>`
    : `<span class="receipt-stamp tag w">Due at counter · ${tab.rounds} order${tab.rounds > 1 ? "s" : ""}</span>`;
  $("#modal").innerHTML = `<div class="sheet">
    <div class="sheet-handle"></div>
    <div class="receipt-card" id="receipt">
      <div class="receipt-brand">
        <h2>Brew &amp; Bite Café</h2>
        <span>${isSettled ? "Final Settled Bill" : "Combined Table Bill"} · Table ${esc(tab.table)}</span>
        <div>${stamp}</div>
      </div>
      ${L("Table " + esc(tab.table), new Date(tab.lastTs || Date.now()).toLocaleString("en-IN"))}
      <div style="font-size:12.5px;color:var(--mut);margin-bottom:10px">Includes rounds: ${tab.orders.map((o) => "#" + esc(o.id.slice(-4).toUpperCase())).join(", ")}</div>
      <div style="border-top:1px dashed var(--line-strong);padding-top:8px">
        ${tab.items.map((x) => L(`${x.q} × ${esc(x.n)}`, inr(x.p * x.q))).join("")}
      </div>
      <div style="border-top:1px dashed var(--line-strong);margin-top:8px;padding-top:8px">
        ${L("Subtotal", inr(tab.sub))}
        ${L("GST (5%)", inr(tab.gst))}
        ${L("Combined Total", inr(tab.total), "tot")}
      </div>
      <p style="text-align:center;color:var(--mut);font-size:12.5px;margin:12px 0 0">${isSettled ? "Thank you for visiting Brew & Bite Café!" : "Pay Cash or scan QR at the counter · Thank you!"}</p>
    </div>
    <div class="row noprint" style="margin-top:16px">
      <button type="button" class="ghost" data-act="close">Close</button>
      ${route() === "owner" && !isSettled ? `<button type="button" data-act="settle-qr" data-table="${esc(tab.table)}">${IC.qr} Generate QR</button>` : ""}
      <button type="button" class="ghost" data-act="print">${IC.printer} Print</button>
    </div>
  </div>`;
  $("#modal").classList.add("open");
}

function settleQrModal(tab) {
  const u = UPI();
  const note = `Table ${tab.table} Bill`;
  const link = upiLink(tab.total, note);
  $("#modal").innerHTML = `<div class="sheet">
    <div class="sheet-handle"></div>
    <div class="row">
      <div class="row-wrap">
        <h2 style="font-size:22px">Table ${esc(tab.table)} · Counter Pay</h2>
        <span class="tag">${tab.rounds} order${tab.rounds > 1 ? "s" : ""}</span>
      </div>
      <button type="button" class="icon-btn" data-act="close" aria-label="Close payment QR">${IC.x}</button>
    </div>
    <div class="qr-settle-head">
      <div style="font-size:12.5px;color:var(--mut);text-transform:uppercase;letter-spacing:0.06em;font-weight:700">Combined bill total (incl. 5% GST)</div>
      <div class="qr-settle-amt">${inr(tab.total)}</div>
      <div style="font-size:12.5px;color:var(--mut)">${tab.items.map((x) => `${x.q}× ${esc(x.n)}`).join(" · ")}</div>
    </div>
    <div class="pay-panel" style="margin-top:12px">
      ${
        !u
          ? `<p style="margin:6px 0">UPI ID is not configured in <code>upi-config.js</code> yet. Collect cash or update your UPI ID.</p>`
          : `<div style="font-weight:600;margin-bottom:4px">Show this QR to customer to scan &amp; pay</div>
             <div class="upi-qr-box lg" id="owner-upiqr"></div>
             <div style="font-size:13px;font-weight:700">${esc(u.name || "Brew & Bite Café")}</div>
             <div class="row-wrap" style="justify-content:center;margin-top:6px">
               <span class="tag mono" style="font-size:12px">${esc(u.id)}</span>
               <button type="button" class="ghost sm" data-act="copy-upi">${IC.copy} Copy UPI ID</button>
             </div>`
      }
    </div>
    <div class="tab-actions noprint" style="margin-top:14px">
      <button type="button" class="ok-btn ix-hold" data-hold="1200" data-hold-style="linear" data-hold-tone="ok" data-hold-label="Hold 1.2s to confirm UPI" data-hold-hint="Press &amp; hold 1.2s to confirm Online Paid (UPI)" data-act="confirm-table-pay" data-table="${esc(tab.table)}" data-method="upi">${IC.check} Online Paid (UPI)</button>
      <button type="button" class="ghost" data-act="settle-cash-modal" data-table="${esc(tab.table)}">${IC.wallet} Cash Calculator</button>
      <button type="button" class="ghost sm full" data-act="table-bill" data-table="${esc(tab.table)}">${IC.receipt} View / Print Combined Bill</button>
    </div>
  </div>`;
  $("#modal").classList.add("open");
  if (window.CafeIX) CafeIX.afterRender($("#modal"), { animateTabs: false });
  if (u && typeof QRCode !== "undefined" && $("#owner-upiqr")) {
    new QRCode($("#owner-upiqr"), {
      text: link,
      width: 210,
      height: 210,
      colorDark: "#241710",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.M,
    });
  }
}

/* Cash Change Calculator Modal */
function cashChangeHtml(total, recvVal) {
  const recv = recvVal === "" || recvVal === null ? total : Number(recvVal);
  if (isNaN(recv) || recv < 0) return "";
  const diff = recv - total;
  return diff >= 0
    ? `<div class="change-readout"><span>Change to return</span><b>${inr(diff)}</b></div>`
    : `<div class="change-readout short"><span>Amount still short</span><b>${inr(-diff)}</b></div>`;
}
function cashSettleModal(tab) {
  S.cashRecv = String(tab.total);
  $("#modal").innerHTML = `<div class="sheet">
    <div class="sheet-handle"></div>
    <div class="row">
      <div class="row-wrap">
        <h2 style="font-size:22px">Cash Payment · Table ${esc(tab.table)}</h2>
        <span class="tag mono">${inr(tab.total)}</span>
      </div>
      <button type="button" class="icon-btn" data-act="close" aria-label="Close cash modal">${IC.x}</button>
    </div>
    <div style="margin-top:12px">
      <label class="field-lbl" for="cash-recv">Cash received (₹)</label>
      <input id="cash-recv" type="number" min="0" inputmode="numeric" value="${tab.total}" data-total="${tab.total}" style="font-family:var(--font-mono);font-size:22px;font-weight:700;text-align:center" />
      <div class="denom-row">
        <button type="button" data-act="cash-preset" data-v="${tab.total}">Exact</button>
        <button type="button" data-act="cash-preset" data-v="500">₹500</button>
        <button type="button" data-act="cash-preset" data-v="1000">₹1000</button>
        <button type="button" data-act="cash-preset" data-v="2000">₹2000</button>
      </div>
      <div id="cash-change-box">${cashChangeHtml(tab.total, tab.total)}</div>
    </div>
    <div class="tab-actions noprint" style="margin-top:16px">
      <button type="button" class="ghost" data-act="settle-qr" data-table="${esc(tab.table)}">${IC.qr} Switch to QR</button>
      <button type="button" class="ok-btn ix-hold" data-hold="1200" data-hold-style="linear" data-hold-tone="ok" data-hold-label="Hold 1.2s to confirm cash" data-hold-hint="Press &amp; hold 1.2s to confirm Cash Paid" data-act="confirm-table-pay" data-table="${esc(tab.table)}" data-method="counter">${IC.check} Confirm Cash Paid</button>
    </div>
  </div>`;
  $("#modal").classList.add("open");
  if (window.CafeIX) CafeIX.afterRender($("#modal"), { animateTabs: false });
}

/* Move Table Modal (1–20) */
function moveTableModal(tab) {
  const busyMap = {};
  openTableTabs().forEach((t) => (busyMap[t.table] = t.total));
  $("#modal").innerHTML = `<div class="sheet">
    <div class="sheet-handle"></div>
    <div class="row">
      <h2 style="font-size:22px">Move Table ${esc(tab.table)}</h2>
      <button type="button" class="icon-btn" data-act="close" aria-label="Close move modal">${IC.x}</button>
    </div>
    <p class="panel-sub" style="margin-top:4px">Pick the new table. If that table already has an open bill, both tabs merge automatically.</p>
    <div class="tbl-pick-grid">
      ${Array.from({ length: 20 }, (_, i) => {
        const n = String(i + 1);
        const cur = n === String(tab.table);
        const busy = !cur && busyMap[n];
        return `<button type="button" class="tbl-pick-btn ${cur ? "cur" : busy ? "busy" : ""}" ${cur ? "disabled" : `data-act="do-move-tab" data-from="${esc(tab.table)}" data-to="${n}"`}>
          <span>T${n}</span>
          <small>${cur ? "Current" : busy ? inr(busy) : "Free"}</small>
        </button>`;
      }).join("")}
    </div>
  </div>`;
  $("#modal").classList.add("open");
}

/* Edit Open Tab Items Modal */
function editTabModal(tab) {
  const rows = [];
  tab.orders.forEach((o) => {
    (o.items || []).forEach((it, idx) => {
      rows.push({ orderId: o.id, idx, n: it.n, p: it.p, q: it.q, status: o.status });
    });
  });
  $("#modal").innerHTML = `<div class="sheet">
    <div class="sheet-handle"></div>
    <div class="row">
      <div class="row-wrap">
        <h2 style="font-size:22px">Edit Table ${esc(tab.table)} Tab</h2>
        <span class="tag mono">${inr(tab.total)}</span>
      </div>
      <button type="button" class="icon-btn" data-act="close" aria-label="Close edit modal">${IC.x}</button>
    </div>
    <p class="panel-sub" style="margin:4px 0 12px">Adjust quantities or remove mistaken items. Totals recalculate instantly.</p>
    <div id="edit-tab-list">
      ${rows
        .map(
          (r) => `<div class="edit-tab-item">
            <div style="min-width:0">
              <div style="font-weight:600;font-size:13.5px">${esc(r.n)}</div>
              <small style="color:var(--mut)">${inr(r.p)} each · #${esc(r.orderId.slice(-4).toUpperCase())} (${esc(r.status)})</small>
            </div>
            <div class="row-wrap" style="gap:6px">
              <div class="qty">
                <button type="button" data-act="tab-item-qty" data-table="${esc(tab.table)}" data-oid="${r.orderId}" data-idx="${r.idx}" data-delta="-1">−</button>
                <b>${r.q}</b>
                <button type="button" data-act="tab-item-qty" data-table="${esc(tab.table)}" data-oid="${r.orderId}" data-idx="${r.idx}" data-delta="1">+</button>
              </div>
              <button type="button" class="ghost sm ix-hold" data-hold="1200" data-hold-style="radial" data-hold-tone="bad" data-hold-label="Hold 1.2s to remove" data-hold-hint="Press &amp; hold 1.2s to remove item" style="color:var(--bad);padding:6px 8px" data-act="tab-item-del" data-table="${esc(tab.table)}" data-oid="${r.orderId}" data-idx="${r.idx}" aria-label="Remove ${esc(r.n)}">${IC.trash}</button>
            </div>
          </div>`,
        )
        .join("")}
    </div>
    <div class="row" style="margin-top:14px">
      <button type="button" class="ghost" data-act="close">Done</button>
      <button type="button" class="ix-mag" data-act="settle-qr" data-table="${esc(tab.table)}">${IC.qr} Proceed to QR (${inr(tab.total)})</button>
    </div>
  </div>`;
  $("#modal").classList.add("open");
  if (window.CafeIX) CafeIX.afterRender($("#modal"), { animateTabs: false });
}

/* Day-End Closing Summary Modal */
function dayClosingModal() {
  const o = filterByRange(S.orders, S.ownerRange);
  const label = S.ownerRange === "today" ? "Today (" + istDayKey(Date.now()) + ")" : S.ownerRange === "week" ? "Last 7 Days" : "All Time";
  const valid = o.filter((x) => x.status !== "cancelled");
  const cashTotal = valid.filter((x) => x.paid && x.pay === "counter").reduce((a, x) => a + (x.total || 0), 0);
  const upiTotal = valid.filter((x) => x.paid && x.pay === "upi").reduce((a, x) => a + (x.total || 0), 0);
  const cardTotal = valid.filter((x) => x.paid && x.pay === "card").reduce((a, x) => a + (x.total || 0), 0);
  const openTotal = valid.filter((x) => !x.paid).reduce((a, x) => a + (x.total || 0), 0);
  const gstTotal = valid.filter((x) => x.paid).reduce((a, x) => a + (x.gst || 0), 0);
  const collected = cashTotal + upiTotal + cardTotal;
  const avgPrep = avgPrepMinutes(valid);
  const tally = {};
  valid.forEach((x) => (x.items || []).forEach((i) => (tally[i.n] = (tally[i.n] || 0) + i.q)));
  const top3 = Object.entries(tally).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const L = (a, b, c = "") => `<div class="ln ${c}"><span>${a}</span><span class="tabular">${b}</span></div>`;
  $("#modal").innerHTML = `<div class="sheet">
    <div class="sheet-handle"></div>
    <div class="receipt-card" id="receipt">
      <div class="receipt-brand">
        <h2>Brew &amp; Bite Café</h2>
        <span>Sales Closing Summary · ${esc(label)}</span>
      </div>
      ${L("Total orders", valid.length)}
      ${L("Collected Revenue", inr(collected), "tot")}
      <div style="border-top:1px dashed var(--line-strong);margin-top:8px;padding-top:8px">
        ${L("Cash collected", inr(cashTotal))}
        ${L("UPI / QR collected", inr(upiTotal))}
        ${cardTotal ? L("Card collected", inr(cardTotal)) : ""}
        ${L("GST (5%) included", inr(gstTotal))}
        ${L("Open / unpaid tabs", inr(openTotal))}
        ${L("Avg prep time", avgPrep !== null ? avgPrep + " min" : "—")}
      </div>
      ${
        top3.length
          ? `<div style="border-top:1px dashed var(--line-strong);margin-top:8px;padding-top:8px">
              <div style="font-size:12px;color:var(--mut);font-weight:700;margin-bottom:4px">TOP SELLERS</div>
              ${top3.map(([n, q]) => L(esc(n), q + " sold")).join("")}
            </div>`
          : ""
      }
    </div>
    <div class="row noprint" style="margin-top:16px">
      <button type="button" class="ghost" data-act="close">Close</button>
      <button type="button" class="ghost" data-act="export-csv">Export CSV</button>
      <button type="button" data-act="print">${IC.printer} Print</button>
    </div>
  </div>`;
  $("#modal").classList.add("open");
}

/* Customer Item Customization — Origin-Aware Menu + Toggle Squash Switches */
let _custDraft = null;
function _commitCustDraft() {
  if (!_custDraft) return;
  const { item, size, addons } = _custDraft;
  const opts = CUSTOM_OPTS[item.cat] || { sizes: [], addons: [] };
  const szObj = opts.sizes.find((s) => s.id === size);
  const chosen = opts.addons.filter((x) => addons.has(x.id));
  const labels = [];
  if (szObj && szObj.id !== "reg") labels.push(szObj.label);
  chosen.forEach((x) => labels.push(x.label));
  const addPrice = (szObj ? szObj.add : 0) + chosen.reduce((s, x) => s + x.add, 0);
  const key = labels.length
    ? `${item.id}__${size || "base"}__${chosen.map((x) => x.id).sort().join("_")}`
    : item.id;
  const fullName = labels.length ? `${item.name} (${labels.join(", ")})` : item.name;
  if (labels.length) S.cartMeta[key] = { name: fullName, price: item.price + addPrice, baseId: item.id };
  S.cart[key] = (S.cart[key] || 0) + 1;
  _custDraft = null;
  if (window.CafeIX) CafeIX.OriginMenu.close({ restoreFocus: true });
  $("#modal").classList.remove("open");
  render();
  toast(`Added ${fullName}`);
}

function openVariantOriginMenu(item, trigger, originEvent) {
  const opts = CUSTOM_OPTS[item.cat] || { sizes: [], addons: [] };
  if (!window.CafeIX) return customizeModal(item);
  _custDraft = {
    item,
    size: opts.sizes[0] ? opts.sizes[0].id : "",
    addons: new Set(),
  };
  const calcTotal = () => {
    const szObj = opts.sizes.find((s) => s.id === _custDraft.size);
    const addSum = opts.addons.filter((a) => _custDraft.addons.has(a.id)).reduce((s, a) => s + a.add, 0);
    return item.price + (szObj ? szObj.add : 0) + addSum;
  };
  const html = `
    <div class="ix-origin-head">
      <div>
        <h3>${esc(item.name)}</h3>
        <p>Pick variant &amp; preferences</p>
      </div>
      <button type="button" class="icon-btn sm" data-ix-origin-close aria-label="Close options">${IC.x}</button>
    </div>
    ${
      opts.sizes.length
        ? `<div class="ix-origin-lbl">Size</div>
           <div class="ix-size-seg" role="tablist" aria-label="Select size" data-ix-tabs="ix-origin-sizes">
             ${opts.sizes
               .map(
                 (s) => `<button type="button" role="tab" aria-selected="${s.id === _custDraft.size}" class="${s.id === _custDraft.size ? "on" : ""}" data-ix-size="${s.id}">
                   <span>${esc(s.label)}</span>
                   <small>${s.add ? "+" + inr(s.add) : "Base"}</small>
                 </button>`,
               )
               .join("")}
           </div>`
        : ""
    }
    ${
      opts.addons.length
        ? `<div class="ix-origin-lbl">Add-ons &amp; preferences</div>
           <div class="ix-origin-list">
             ${opts.addons
               .map(
                 (a) => `<button type="button" class="ix-addon-row" role="switch" aria-checked="false" data-ix-addon="${a.id}">
                   <span class="ix-addon-meta"><span>${esc(a.label)}</span><small>${a.add ? "+" + inr(a.add) : "Free"}</small></span>
                   ${CafeIX.ToggleSquash.switchHtml(false)}
                 </button>`,
               )
               .join("")}
           </div>`
        : ""
    }
    <button type="button" class="ix-origin-cta ix-mag" data-ix-origin-add>Add to order · ${inr(calcTotal())}</button>
  `;

  CafeIX.OriginMenu.open({
    trigger,
    originEvent,
    html,
    ariaLabel: `Customize ${item.name}`,
    onMount(menu) {
      const updateCta = () => {
        const cta = menu.querySelector("[data-ix-origin-add]");
        if (!cta) return;
        const lbl = cta.querySelector(".ix-mag-label") || cta;
        lbl.textContent = `Add to order · ${inr(calcTotal())}`;
      };
      menu.addEventListener("click", (ev) => {
        if (ev.target.closest("[data-ix-origin-close]")) {
          CafeIX.OriginMenu.close();
          return;
        }
        const szBtn = ev.target.closest("[data-ix-size]");
        if (szBtn && _custDraft) {
          CafeIX.TabPillGlide.capture(menu);
          _custDraft.size = szBtn.dataset.ixSize;
          menu.querySelectorAll("[data-ix-size]").forEach((b) => {
            const on = b.dataset.ixSize === _custDraft.size;
            b.classList.toggle("on", on);
            b.setAttribute("aria-selected", on ? "true" : "false");
          });
          CafeIX.TabPillGlide.hydrate(menu, { animate: true });
          updateCta();
          return;
        }
        const adBtn = ev.target.closest("[data-ix-addon]");
        if (adBtn && _custDraft) {
          const id = adBtn.dataset.ixAddon;
          const next = !_custDraft.addons.has(id);
          if (next) _custDraft.addons.add(id);
          else _custDraft.addons.delete(id);
          adBtn.classList.toggle("is-on", next);
          adBtn.setAttribute("aria-checked", next ? "true" : "false");
          CafeIX.ToggleSquash.animate(adBtn.querySelector(".ix-switch"), next);
          updateCta();
          return;
        }
        if (ev.target.closest("[data-ix-origin-add]")) {
          _commitCustDraft();
        }
      });
    },
  });
}

function customizeModal(item) {
  const opts = CUSTOM_OPTS[item.cat] || { sizes: [], addons: [] };
  _custDraft = {
    item,
    size: opts.sizes[0] ? opts.sizes[0].id : "",
    addons: new Set(),
  };
  renderCustomizeModal();
  $("#modal").classList.add("open");
}
function renderCustomizeModal() {
  if (!_custDraft) return;
  const { item, size, addons } = _custDraft;
  const opts = CUSTOM_OPTS[item.cat] || { sizes: [], addons: [] };
  const szObj = opts.sizes.find((s) => s.id === size);
  const addSum = opts.addons.filter((a) => addons.has(a.id)).reduce((s, a) => s + a.add, 0);
  const total = item.price + (szObj ? szObj.add : 0) + addSum;
  $("#modal").innerHTML = `<div class="sheet">
    <div class="sheet-handle"></div>
    <div class="row">
      <div>
        <h2 style="font-size:21px">${esc(item.name)}</h2>
        <div style="font-size:13px;color:var(--mut)">Customize your preparation</div>
      </div>
      <button type="button" class="icon-btn" data-act="close" aria-label="Close">${IC.x}</button>
    </div>
    ${
      opts.sizes.length
        ? `<div class="opt-group"><div class="field-lbl">Size</div><div class="ix-size-seg" role="tablist" data-ix-tabs="modal-sizes">
            ${opts.sizes.map((s) => `<button type="button" role="tab" aria-selected="${s.id === size}" class="${s.id === size ? "on" : ""}" data-act="opt-size" data-v="${s.id}"><span>${esc(s.label)}</span><small>${s.add ? "+" + inr(s.add) : "Base"}</small></button>`).join("")}
          </div></div>`
        : ""
    }
    ${
      opts.addons.length
        ? `<div class="opt-group"><div class="field-lbl">Add-ons &amp; preferences</div><div class="ix-origin-list">
            ${opts.addons.map((a) => `<button type="button" class="ix-addon-row ${addons.has(a.id) ? "is-on" : ""}" role="switch" aria-checked="${addons.has(a.id)}" data-act="opt-addon" data-v="${a.id}"><span class="ix-addon-meta"><span>${esc(a.label)}</span><small>${a.add ? "+" + inr(a.add) : "Free"}</small></span>${window.CafeIX ? CafeIX.ToggleSquash.switchHtml(addons.has(a.id)) : ""}</button>`).join("")}
          </div></div>`
        : ""
    }
    <button type="button" class="ix-mag" style="width:100%;margin-top:14px;padding:13px;font-size:15px" data-act="opt-add">Add to order · ${inr(total)}</button>
  </div>`;
  if (window.CafeIX) CafeIX.afterRender($("#modal"), { animateTabs: true });
}

function mcart() {
  const box = $("#mcart");
  if (!box) return;
  const sub = cartSub();
  const gst = Math.round(sub * 0.05);
  const tb = qrTable();
  const openTab = groupTableBill(customerOpenOrders(), tb);
  const newCombined = openTab.sub + sub + Math.round((openTab.sub + sub) * 0.05);
  box.innerHTML =
    Object.entries(S.cart)
      .map(([id, q]) => {
        const e = cartEntry(id);
        return e
          ? `<div class="ln">
              <span style="font-weight:600">${esc(e.name)}</span>
              <div class="row-wrap" style="gap:10px">
                <div class="qty"><button type="button" data-act="dec" data-id="${esc(id)}">−</button><b>${q}</b><button type="button" data-act="inc" data-id="${esc(id)}">+</button></div>
                <span class="tabular" style="min-width:60px;text-align:right;font-weight:600">${inr(e.price * q)}</span>
              </div>
            </div>`
          : "";
      })
      .join("") +
    `<div class="ln" style="color:var(--mut);border-top:1px dashed var(--line);margin-top:6px;padding-top:8px"><span>GST (5%)</span><span class="tabular">${inr(gst)}</span></div>
     <div class="ln tot"><span>This order</span><span class="tabular">${inr(sub + gst)}</span></div>` +
    (openTab.rounds
      ? `<div style="margin-top:8px;padding:7px 10px;border-radius:8px;background:var(--acc-soft);font-size:12.5px;color:var(--ink)">Adds to open Table ${esc(tb)} bill (<b>${inr(openTab.total)}</b> → combined <b>${inr(newCombined)}</b>)</div>`
      : "");
  const b = $("#pbtn");
  if (b) {
    if (window.CafeIX) CafeIX.ButtonToProgress.reset(b, `Place order · ${inr(sub + gst)}`);
    else b.textContent = `Place order · ${inr(sub + gst)}`;
  }
}

function checkout() {
  if (!Object.keys(S.cart).length) return;
  if (!openState().open) return toast("Sorry, we are closed right now.");
  S.pay = "counter";
  const tb = qrTable();
  const quickNotes = ["Less sugar", "Extra hot", "Less spicy", "No onion", "No ice"];
  $("#modal").innerHTML = `<div class="sheet">
    <div class="sheet-handle"></div>
    <div class="row">
      <div class="row-wrap">
        <h2 style="font-size:22px">Your order</h2>
        <span class="tag">Table ${esc(tb)}</span>
      </div>
      <button type="button" class="icon-btn" data-act="close" aria-label="Close checkout">${IC.x}</button>
    </div>
    <div class="sheet-items" id="mcart"></div>
    <label class="field-lbl" for="cnote">Notes for the chef (optional)</label>
    <textarea id="cnote" rows="2" maxlength="140" placeholder="Any preferences or allergies…"></textarea>
    <div class="quick-notes">
      ${quickNotes.map((t) => `<button type="button" class="quick-note-chip" data-act="qnote" data-v="${t}">${t}</button>`).join("")}
    </div>
    <div class="pay-counter-note">
      ${IC.wallet}
      <div><b>Pay at counter when finished</b><div style="font-size:12px;color:var(--mut)">All orders from Table ${esc(tb)} combine into one bill. Pay Cash or scan QR at the counter.</div></div>
    </div>
    <button type="button" id="pbtn" class="ix-prog-btn ix-mag" style="width:100%;margin-top:14px;padding:13px;font-size:15px" data-act="place"><span class="ix-prog-bar" aria-hidden="true"></span><span class="ix-prog-content">Place order</span></button>
  </div>`;
  $("#modal").classList.add("open");
  mcart();
  if (window.CafeIX) CafeIX.afterRender($("#modal"), { animateTabs: false });
}

function hex32() {
  if (crypto.randomUUID) return crypto.randomUUID().replace(/-/g, "").toLowerCase();
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}

async function ensureCustomerAuth() {
  if (!FB) return "demo";
  if (FB.auth.currentUser) return FB.auth.currentUser.uid;
  const cred = await FB.U.signInAnonymously(FB.auth);
  return cred.user.uid;
}

async function place() {
  if (!openState().open) return toast("Sorry, we are closed right now.");
  const items = Object.entries(S.cart)
    .map(([k, q]) => {
      const e = cartEntry(k);
      const qty = Math.floor(Number(q));
      if (!e || !(qty >= 1 && qty <= 50)) return null;
      return { n: String(e.name || "Item").trim().slice(0, 120), p: Math.max(0, Number(e.price) || 0), q: qty };
    })
    .filter(Boolean);
  if (!items.length) return toast("Your cart is empty.");
  if (items.length > 15) return toast("Max 15 distinct items per round — place this round first, then add more.");
  if (items.some((x) => !(x.p > 0))) return toast("One of the selected items has an invalid price.");
  const sub = items.reduce((a, x) => a + x.p * x.q, 0);
  if (!(sub > 0 && sub <= 100000)) return toast("Order subtotal must be between ₹1 and ₹1,00,000.");

  const b = $("#pbtn");
  const ix = window.CafeIX;
  const prog = (pct, txt) => (ix ? ix.ButtonToProgress.set(b, pct, txt) : ((b.disabled = true), (b.textContent = txt)));
  prog(0.28, "Securing table…");
  await sleep(ix && !ix.reduced() ? 220 : 20);
  let uid = "demo";
  try {
    uid = await ensureCustomerAuth();
  } catch (e) {
    if (ix) {
      ix.ButtonToProgress.error(b, "Sign-in unavailable");
      setTimeout(() => { if ($("#pbtn")) mcart(); }, 1500);
    } else {
      b.disabled = false;
      mcart();
    }
    return toast("Enable Anonymous Sign-In in Firebase Auth to place live orders.");
  }
  prog(0.68, "Sending to kitchen…");
  await sleep(ix && !ix.reduced() ? 240 : 20);
  const gst = Math.round(sub * 0.05),
    tb = qrTable(),
    id = "o" + hex32();
  const order = {
    uid,
    name: "Guest",
    phone: "",
    waOptIn: false,
    table: tb,
    note: (($("#cnote") && $("#cnote").value.trim()) || "").slice(0, 200),
    pay: "counter",
    paid: false,
    status: "new",
    ts: Math.floor(Date.now()),
    sub,
    gst,
    total: sub + gst,
    items,
  };
  try {
    await B.set("orders", id, order);
  } catch (e) {
    if (ix) {
      ix.ButtonToProgress.error(b, "Failed · Retry");
      setTimeout(() => { if ($("#pbtn")) mcart(); }, 1500);
    } else {
      b.disabled = false;
      mcart();
    }
    return toast("Could not place the order. Please try again.");
  }
  if (ix) ix.ButtonToProgress.done(b, "Order sent!");
  await sleep(ix && !ix.reduced() ? 480 : 60);
  writeMineIds([...readMineIds(), id]);
  S.cart = {};
  S.cartMeta = {};
  startOrders();
  render();
  receipt({ ...order, id });
  toast(`Order sent to kitchen! Added to Table ${tb} bill.`);
}

/* ==========================================================================
   EVENT DELEGATION
   ========================================================================== */
document.addEventListener("click", async (e) => {
  if (e.target.id === "modal") return $("#modal").classList.remove("open");

  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === "suspended") AC.resume();
  } catch (x) {}

  const t = e.target.closest("[data-act]");
  if (!t) return;
  const a = t.dataset.act,
    id = t.dataset.id,
    m = menuList().find((x) => x.id === id);

  if (a === "toggle-theme") {
    toggleTheme();
  } else if (a === "toggle-notif" || a === "notif") {
    if (window.Notification && Notification.permission === "default") {
      Notification.requestPermission().then((p) => {
        if (p === "granted") {
          S.soundMuted = false;
          ls.set("cafe_muted", "0");
          toast("Notifications & sound alerts on");
        } else {
          toast("Browser alerts blocked — sound alerts stay active");
        }
        syncNotifBtn();
      });
    } else {
      S.soundMuted = !S.soundMuted;
      ls.set("cafe_muted", S.soundMuted ? "1" : "0");
      toast(S.soundMuted ? "Alerts muted" : "Sound alerts enabled");
      syncNotifBtn();
      if (!S.soundMuted) ping();
    }
  } else if (a === "cat") {
    S.cat = t.dataset.v;
    render();
    if (window.CafeIX) CafeIX.SkeletonHandoff.markHandoff($("#cust-grid"));
  } else if (a === "reset-search") {
    S.search = "";
    S.cat = "All";
    render();
    if (window.CafeIX) CafeIX.SkeletonHandoff.markHandoff($("#cust-grid"));
  } else if (a === "inc" || a === "dec") {
    const q = Math.max(0, (S.cart[id] || 0) + (a === "inc" ? 1 : -1));
    if (q) S.cart[id] = q;
    else {
      delete S.cart[id];
      if (a === "dec" && S.cartMeta[id]) delete S.cartMeta[id];
      // If pressing - on base item card when customized variants exist, reduce last matching variant
      if (a === "dec" && !S.cart[id]) {
        const variantKey = Object.keys(S.cart).find((k) => S.cartMeta[k] && S.cartMeta[k].baseId === id);
        if (variantKey) {
          const vq = S.cart[variantKey] - 1;
          if (vq > 0) S.cart[variantKey] = vq;
          else { delete S.cart[variantKey]; delete S.cartMeta[variantKey]; }
        }
      }
    }
    render();
    if ($("#mcart") && $("#modal").classList.contains("open")) {
      Object.keys(S.cart).length
        ? mcart()
        : $("#modal").classList.remove("open");
    }
  } else if (a === "customize" && m) {
    openVariantOriginMenu(m, t, e);
  } else if (a === "opt-size" && _custDraft) {
    _custDraft.size = t.dataset.v;
    renderCustomizeModal();
  } else if (a === "opt-addon" && _custDraft) {
    const v = t.dataset.v;
    const nextOn = !_custDraft.addons.has(v);
    if (nextOn) _custDraft.addons.add(v);
    else _custDraft.addons.delete(v);
    renderCustomizeModal();
    if (window.CafeIX) {
      const sw = $(`#modal [data-act="opt-addon"][data-v="${v}"] .ix-switch`);
      CafeIX.ToggleSquash.animate(sw, nextOn);
    }
  } else if (a === "opt-add" && _custDraft) {
    const { item, size, addons } = _custDraft;
    const opts = CUSTOM_OPTS[item.cat] || { sizes: [], addons: [] };
    const szObj = opts.sizes.find((s) => s.id === size);
    const chosen = opts.addons.filter((x) => addons.has(x.id));
    const labels = [];
    if (szObj && szObj.id !== "reg") labels.push(szObj.label);
    chosen.forEach((x) => labels.push(x.label));
    const addPrice = (szObj ? szObj.add : 0) + chosen.reduce((s, x) => s + x.add, 0);
    const key = labels.length
      ? `${item.id}__${size || "base"}__${chosen.map((x) => x.id).sort().join("_")}`
      : item.id;
    const fullName = labels.length ? `${item.name} (${labels.join(", ")})` : item.name;
    if (labels.length) S.cartMeta[key] = { name: fullName, price: item.price + addPrice, baseId: item.id };
    S.cart[key] = (S.cart[key] || 0) + 1;
    _custDraft = null;
    $("#modal").classList.remove("open");
    render();
    toast(`Added ${fullName}`);
  } else if (a === "checkout") checkout();
  else if (a === "close") $("#modal").classList.remove("open");
  else if (a === "qnote") {
    const ta = $("#cnote");
    if (ta) {
      const val = t.dataset.v;
      const cur = ta.value.trim();
      if (!cur.toLowerCase().includes(val.toLowerCase())) {
        ta.value = cur ? cur + ", " + val : val;
      }
      ta.focus();
    }
  } else if (a === "copy-upi") {
    const u = UPI();
    if (u && navigator.clipboard) {
      navigator.clipboard.writeText(u.id).then(() => toast("UPI ID copied"));
    }
  } else if (a === "place") place();
  else if (a === "clear") {
    writeMineIds([]);
    startOrders();
    render();
  } else if (a === "receipt") {
    const o = S.orders.find((x) => x.id === (id || S.mine));
    if (o) receipt(o);
  } else if (a === "table-bill") {
    const tb = t.dataset.table || qrTable();
    const src = route() === "customer" ? customerOpenOrders() : S.orders;
    const tab = groupTableBill(src, tb);
    if (tab.rounds) combinedReceipt(tab, false);
    else toast("No unpaid items on Table " + tb);
  } else if (a === "settled-bill") {
    const tb = t.dataset.table || qrTable();
    const paidOrders = S.orders.filter((x) => x.paid && (S.mineIds.includes(x.id) || String(x.table) === String(tb)));
    const settled = groupSettledBill(paidOrders, tb);
    if (settled.rounds) combinedReceipt(settled, true);
    else toast("No settled receipt found");
  } else if (a === "ping-staff") {
    const tb = String(t.dataset.table || qrTable());
    const type = t.dataset.type === "bill" ? "bill" : "waiter";
    const total = type === "waiter" ? 0 : Math.min(105001, Math.max(0, Number(t.dataset.total || 0)));
    const reqId = "r" + hex32();
    t.disabled = true;
    ensureCustomerAuth()
      .then((uid) =>
        B.set("requests", reqId, {
          uid,
          table: tb,
          type,
          total,
          resolved: false,
          ts: Math.floor(Date.now()),
        }),
      )
      .then(() => {
        toast(type === "bill" ? `Bill requested for Table ${tb}! Counter alerted.` : `Waiter called for Table ${tb}!`);
        setTimeout(() => { t.disabled = false; }, 12000);
      })
      .catch(() => {
        t.disabled = false;
        toast("Please wave at our counter staff (enable Anonymous Auth & updated firestore.rules for live bell).");
      });
  } else if (a === "req-done") {
    W(() => B.upd("requests", id, { resolved: true })).then(() => toast("Request cleared"));
  } else if (a === "settle-qr") {
    const tb = t.dataset.table;
    const tab = groupTableBill(S.orders, tb);
    if (tab.rounds) settleQrModal(tab);
    else toast("Table " + tb + " is already settled");
  } else if (a === "settle-cash-modal") {
    const tb = t.dataset.table;
    const tab = groupTableBill(S.orders, tb);
    if (tab.rounds) cashSettleModal(tab);
    else toast("Table " + tb + " is already settled");
  } else if (a === "cash-preset") {
    const inp = $("#cash-recv");
    if (inp) {
      inp.value = t.dataset.v;
      const tot = Number(inp.dataset.total || 0);
      const out = $("#cash-change-box");
      if (out) out.innerHTML = cashChangeHtml(tot, t.dataset.v);
    }
  } else if (a === "move-tab") {
    const tb = t.dataset.table;
    const tab = groupTableBill(S.orders, tb);
    if (tab.rounds) moveTableModal(tab);
  } else if (a === "do-move-tab") {
    const from = t.dataset.from, to = t.dataset.to;
    const tab = groupTableBill(S.orders, from);
    if (!tab.rounds) return $("#modal").classList.remove("open");
    W(async () => {
      for (const o of tab.orders) await B.upd("orders", o.id, { table: String(to) });
    }).then(() => {
      $("#modal").classList.remove("open");
      toast(`Moved Table ${from} → Table ${to}`);
    });
  } else if (a === "edit-tab") {
    const tb = t.dataset.table;
    const tab = groupTableBill(S.orders, tb);
    if (tab.rounds) editTabModal(tab);
  } else if (a === "tab-item-qty" || a === "tab-item-del") {
    const oid = t.dataset.oid;
    const idx = Number(t.dataset.idx);
    const tb = t.dataset.table;
    const o = S.orders.find((x) => x.id === oid);
    if (!o || !o.items || !o.items[idx]) return;
    const items = o.items.map((x) => ({ ...x }));
    if (a === "tab-item-del") items.splice(idx, 1);
    else {
      const nq = items[idx].q + Number(t.dataset.delta || 0);
      if (nq > 50) return toast("Max 50 qty per item line");
      if (nq <= 0) items.splice(idx, 1);
      else items[idx].q = nq;
    }
    const sub = items.reduce((s, x) => s + x.p * x.q, 0);
    if (sub > 100000) return toast("Order subtotal cannot exceed ₹1,00,000");
    const gst = Math.round(sub * 0.05);
    const patch = items.length ? { items, sub, gst, total: sub + gst } : { items: [], sub: 0, gst: 0, total: 0, status: "cancelled" };
    W(() => B.upd("orders", oid, patch)).then(() => {
      toast(items.length ? "Bill updated" : "Order cancelled (no items left)");
      setTimeout(() => {
        const refreshed = groupTableBill(S.orders, tb);
        if (refreshed.rounds) editTabModal(refreshed);
        else $("#modal").classList.remove("open");
      }, 60);
    });
  } else if (a === "orange") {
    S.ownerRange = t.dataset.v;
    render();
  } else if (a === "export-csv") {
    exportOrdersCsv(filterByRange(S.orders, S.ownerRange), S.ownerRange);
  } else if (a === "day-summary") {
    dayClosingModal();
  } else if (a === "settle-cash" || a === "confirm-table-pay") {
    const tb = t.dataset.table;
    const method = a === "settle-cash" ? "counter" : (t.dataset.method || "upi");
    const tab = groupTableBill(S.orders, tb);
    if (!tab.rounds) return toast("Table " + tb + " is already settled");
    t.disabled = true;
    W(async () => {
      for (const o of tab.orders) {
        const patch = { paid: true, pay: method };
        if (o.status === "pending") patch.status = "new";
        await B.upd("orders", o.id, patch);
      }
    }).then(() => {
      $("#modal").classList.remove("open");
      toast(
        `Table ${tb} settled · ${method === "upi" ? "UPI / QR" : "Cash"} (${inr(tab.total)})`,
      );
    });
  } else if (a === "print") window.print();
  else if (a === "adv") {
    const o = S.orders.find((x) => x.id === id);
    if (!o) return;
    const n = STEPS[STEPS.indexOf(o.status) + 1];
    if (n) {
      if (o.waOptIn && o.status === "ready" && !o.waSent) {
        window.open(waLink(o), "_blank", "noopener");
        toast("WhatsApp opened. Tap Send.");
      }
      // Track actual kitchen prep timestamps; keep paid=false until settled at counter.
      const patch = { status: n };
      if (n === "preparing" && !o.startedAt) patch.startedAt = Date.now();
      if (n === "ready" && !o.readyAt) patch.readyAt = Date.now();
      if (n === "served" && !o.servedAt) patch.servedAt = Date.now();
      W(() => B.upd("orders", id, patch));
    }
  } else if (a === "wa") {
    const o = S.orders.find((x) => x.id === id);
    if (o && o.waOptIn) {
      window.open(waLink(o), "_blank", "noopener");
      toast("WhatsApp opened. Tap Send.");
      W(() => B.upd("orders", o.id, { waSent: true }));
    }
  } else if (a === "paid") {
    const o = S.orders.find((x) => x.id === id);
    W(() =>
      B.upd(
        "orders",
        id,
        o && o.status === "pending"
          ? { paid: true, status: "new" }
          : { paid: true },
      ),
    ).then(() => toast("Payment marked as received"));
  } else if (a === "payno") {
    W(() => B.upd("orders", id, { status: "cancelled" })).then(() =>
      toast("Order cancelled"),
    );
  } else if (a === "stock" && m) {
    const nextAvail = isOut(m);
    W(() => B.set("stock", id, { out: !isOut(m) })).then(() => {
      if (window.CafeIX) {
        const sw = $(`[data-act="stock"][data-id="${id}"] .ix-switch`);
        CafeIX.ToggleSquash.animate(sw, nextAvail);
      }
    });
  } else if (a === "seed") {
    W(async () => {
      for (const i of ST) await B.set("menu", i.id, i);
    }).then(() => toast("Starter menu loaded"));
  } else if (a === "del") {
    W(() => B.del("menu", id)).then(() => toast("Item removed"));
  } else if (a === "add") {
    const n = $("#nn").value.trim(),
      p = Number($("#np").value);
    if (!n || n.length > 80 || !Number.isFinite(p) || !(p > 0 && p <= 50000))
      return toast("Enter a valid item name (max 80 chars) and price (₹1–₹50,000)");
    const k = "m" + Date.now();
    W(() =>
      B.set("menu", k, {
        name: n,
        price: p,
        cat: $("#nc").value,
        e: $("#ne").value || "🍽️",
        desc: "House special crafted fresh to order",
      }),
    ).then(() => {
      $("#nn").value = "";
      $("#np").value = "";
      $("#ne").value = "";
      toast("Item added");
    });
  } else if (a === "hours") {
    const o = $("#hopen").value || "09:00",
      c = $("#hclose").value || "22:00",
      mode = $("#hmode").value;
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(o) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(c))
      return toast("Please enter valid opening and closing times (HH:MM)");
    W(() => B.set("settings", "hours", { open: o, close: c, mode })).then(() =>
      toast("Café hours saved"),
    );
  } else if (a === "otab") {
    S.ownerTab = t.dataset.v;
    render();
  } else if (a === "ofilter") {
    S.orderFilter = t.dataset.v;
    render();
  } else if (a === "mcat") {
    S.menuCat = t.dataset.v;
    render();
  } else if (a === "unlock") {
    const r = route(),
      k = "cafe_auth_" + r,
      v = $("#pin").value;
    if (!v) return toast(FB ? "Enter your password" : "Enter your PIN");
    if (FB) {
      const email = (window.STAFF_EMAILS || {})[r] || "";
      FB.U.signInWithEmailAndPassword(FB.auth, email, v).catch((err) => {
        const code = (err && err.code) || "";
        const msg =
          code === "auth/user-not-found"
            ? `No account for ${email} in Firebase Auth.`
            : code === "auth/operation-not-allowed"
              ? "Enable Email/Password in Firebase Auth."
              : code === "auth/too-many-requests"
                ? "Too many attempts — wait a minute and try again."
                : code === "auth/unauthorized-domain"
                  ? "Add this site domain in Firebase Auth settings."
                  : code === "auth/wrong-password" || code === "auth/invalid-credential"
                    ? `Wrong password for ${email}`
                    : "Sign-in failed (" + (code || "unknown error") + ")";
        toast(msg);
        $("#pin").value = "";
      });
    } else if (v === PINS[r]) {
      ss.set(k, "1");
      render();
    } else {
      toast("Wrong PIN");
      $("#pin").value = "";
    }
  } else if (a === "lock") {
    const r = route(),
      k = "cafe_auth_" + r;
    if (FB) FB.U.signOut(FB.auth);
    else {
      ss.set(k, "");
      render();
    }
  }
});

/* Live Search Inputs (update list container directly to keep cursor focus) */
document.addEventListener("input", (e) => {
  if (e.target.id === "msearch") {
    S.search = e.target.value;
    const g = $("#cust-grid");
    if (g) {
      g.innerHTML = menuGridHtml();
      if (window.CafeIX) {
        CafeIX.afterRender(g, { animateTabs: false });
        CafeIX.SkeletonHandoff.markHandoff(g);
      }
    }
  } else if (e.target.id === "osearch") {
    S.orderSearch = e.target.value;
    const b = $("#owner-orders-body");
    if (b) {
      b.innerHTML = ownerOrdersTableHtml();
      if (window.CafeIX) CafeIX.afterRender(b, { animateTabs: false });
    }
  } else if (e.target.id === "stocksearch") {
    S.stockSearch = e.target.value;
    const g = $("#chef-stock-grid");
    if (g) {
      g.innerHTML = stockGridHtml();
      if (window.CafeIX) CafeIX.afterRender(g, { animateTabs: false });
    }
  } else if (e.target.id === "cash-recv") {
    const tot = Number(e.target.dataset.total || 0);
    const out = $("#cash-change-box");
    if (out) out.innerHTML = cashChangeHtml(tot, e.target.value);
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.id === "pin") {
    const btn = $("[data-act=unlock]");
    if (btn) btn.click();
  } else if (e.key === "Escape") {
    const m = $("#modal");
    if (m && m.classList.contains("open")) m.classList.remove("open");
  }
});

document.addEventListener("change", (e) => {
  const t = e.target,
    f = t.dataset.f;
  if (!f) return;
  const i = S.menu.find((x) => x.id === t.dataset.id);
  if (!i) return;
  const v = f === "price" ? Math.max(0, Number(t.value) || 0) : t.value;
  W(() => B.set("menu", i.id, { ...i, [f]: v })).then(() => {
    toast("Saved");
    t.blur();
    render();
  });
});

/* ==========================================================================
   FIREBASE & BOOTSTRAP
   ========================================================================== */
let FB = null,
  unOrd = null,
  lastSt = null;

async function initFB(cfg) {
  const u = "https://www.gstatic.com/firebasejs/10.12.2/",
    [A, F, U] = await Promise.all([
      import(u + "firebase-app.js"),
      import(u + "firebase-firestore.js"),
      import(u + "firebase-auth.js"),
    ]),
    app = A.initializeApp(cfg),
    db = F.getFirestore(app),
    auth = U.getAuth(app);
  FB = { U, auth };
  if (route() === "customer" && !auth.currentUser) {
    try {
      await U.signInAnonymously(auth);
    } catch (e) {
      console.warn("Anonymous auth not enabled yet:", e);
    }
  }
  const un = (c) => c.docs.map((d) => ({ ...d.data(), id: d.id }));
  return {
    mode: "live",
    sub: (c, f, id) =>
      id
        ? F.onSnapshot(
            F.doc(db, c, id),
            (s) => f(s.exists() ? [{ ...s.data(), id: s.id }] : []),
            (e) => console.warn(e),
          )
        : F.onSnapshot(
            F.collection(db, c),
            (s) => f(un(s)),
            (e) => console.warn(e),
          ),
    set: (c, id, d) => F.setDoc(F.doc(db, c, id), d),
    upd: (c, id, p) => F.updateDoc(F.doc(db, c, id), p),
    del: (c, id) => F.deleteDoc(F.doc(db, c, id)),
  };
}

function notify(title, body, tag) {
  ping();
  toast(title);
  try {
    navigator.vibrate && navigator.vibrate([200, 100, 200]);
  } catch (e) {}
  if (
    !document.hidden ||
    !window.Notification ||
    Notification.permission !== "granted" ||
    S.soundMuted
  )
    return;
  const o = { body, tag: tag || "cafe", data: { url: location.pathname } },
    fb = () => {
      try {
        new Notification(title, o);
      } catch (e) {}
    };
  if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) {
    navigator.serviceWorker
      .getRegistration()
      .then((r) => (r ? r.showNotification(title, o) : fb()))
      .catch(fb);
  } else fb();
}

let unOrds = [];
let custOrdMap = {};
let lastStMap = {};

function trackMine(l) {
  if (route() !== "customer") return;
  const mineSet = new Set(S.mineIds || []);
  const tb = qrTable();
  const mineOrders = l.filter(
    (o) => mineSet.has(o.id) || String(o.table || "1") === tb,
  );
  if (!mineOrders.length) {
    lastStMap = {};
    return;
  }
  mineOrders.forEach((m) => {
    const prev = lastStMap[m.id];
    const n = "#" + m.id.slice(-4).toUpperCase();
    if (prev && prev.status !== m.status) {
      if (m.status === "ready")
        notify("Your order is ready!", "Order " + n + " is on its way to Table " + m.table + ".", m.id);
      else if (m.status === "new" && prev.status === "pending")
        notify("Order confirmed", "Order " + n + " is now with the kitchen.", m.id);
      else if (m.status === "cancelled")
        notify("Order cancelled", "Please check with the counter.", m.id);
    }
    if (prev && !prev.paid && m.paid && m.id === S.mine) {
      notify("Bill settled!", "Table " + m.table + " payment received. Thank you!", "paid-" + m.table);
    }
    lastStMap[m.id] = { status: m.status, paid: !!m.paid };
  });
}

let unReq = null;

function startOrders() {
  if (unOrd) {
    unOrd();
    unOrd = null;
  }
  if (unReq) {
    unReq();
    unReq = null;
  }
  unOrds.forEach((fn) => {
    try {
      fn();
    } catch (e) {}
  });
  unOrds = [];
  custOrdMap = {};
  seen = null;
  seenReq = null;
  lastStMap = {};
  const staff = !!PINS[route()],
    live = B.mode === "live" && FB;
  if (live && staff && !authed()) {
    S.orders = [];
    S.requests = [];
    return;
  }
  if (live && !staff) {
    if (!FB.auth.currentUser) {
      S.orders = [];
      render();
      return;
    }
    const ids = readMineIds();
    S.mineIds = ids;
    if (!ids.length) {
      S.orders = [];
      render();
      return;
    }
    ids.forEach((ordId) => {
      const un = B.sub(
        "orders",
        (arr) => {
          if (arr && arr[0]) custOrdMap[ordId] = arr[0];
          else delete custOrdMap[ordId];
          S.orders = Object.values(custOrdMap);
          trackMine(S.orders);
          render();
        },
        ordId,
      );
      if (typeof un === "function") unOrds.push(un);
    });
    return;
  }
  unOrd = B.sub("orders", (l) => {
    const want = { chef: "new", owner: "new" }[route()];
    if (seen && want && l.some((o) => !seen.has(o.id) && o.status === want)) {
      notify(
        route() === "owner" ? "New table order!" : "New kitchen order!",
        "Tap to view ticket details.",
        "new-order",
      );
    }
    seen = new Set(l.map((o) => o.id));
    S.orders = l;
    trackMine(l);
    render();
  });
  if (route() === "owner") {
    unReq = B.sub("requests", (l) => {
      const active = l.filter((r) => !r.resolved);
      const fresh = seenReq && active.find((r) => !seenReq.has(r.id));
      if (fresh) {
        notify(
          fresh.type === "bill"
            ? `Table ${fresh.table} requested the bill!`
            : `Table ${fresh.table} called a waiter!`,
          fresh.type === "bill" ? `Total ${inr(fresh.total)}` : "Check Table Bills tab.",
          "req-" + fresh.id,
        );
      }
      seenReq = new Set(active.map((r) => r.id));
      S.requests = l;
      render();
    });
  }
}

if ("serviceWorker" in navigator)
  navigator.serviceWorker.register("sw.js").catch(() => {});

applyTheme(ls.get("cafe_theme_" + route()) || (route() === "chef" ? "dark" : "light"));

(async () => {
  if (window.FIREBASE_CONFIG) {
    try {
      B = await initFB(window.FIREBASE_CONFIG);
    } catch (e) {
      console.warn(e);
      toast("Firebase connect failed. Using demo mode.");
    }
  }
  if (!B) {
    let db = null;
    try {
      if (window.claude)
        db = await Promise.race([
          claude.use("db"),
          sleep(3000).then(() => null),
        ]);
    } catch (e) {}
    B = db ? remote(db) : local();
  }
  const mp = $("#mode");
  if (mp) {
    mp.className = "mode-pill " + (B.mode === "live" ? "live" : "demo");
    mp.innerHTML = `<span class="mode-dot"></span><span>${B.mode === "live" ? "Live" : "Demo"}</span>`;
  }
  let _menuHandoffStarted = false;
  B.sub("menu", (l) => {
    S.menu = l;
    if (route() === "customer" && !S.menuReady && window.CafeIX && !_menuHandoffStarted) {
      _menuHandoffStarted = true;
      render();
      const delay = CafeIX.reduced() ? 0 : 380;
      const g = $("#cust-grid");
      if (g) {
        setTimeout(() => {
          S.menuReady = true;
          const liveGrid = $("#cust-grid");
          if (liveGrid) {
            CafeIX.SkeletonHandoff.handoff(liveGrid, menuGridHtml(), {
              delayMs: CafeIX.reduced() ? 0 : 180,
              onDone() {
                CafeIX.afterRender(liveGrid, { animateTabs: false });
              },
            });
          } else {
            render();
          }
        }, delay);
      } else {
        S.menuReady = true;
        render();
      }
      return;
    }
    S.menuReady = true;
    render();
  });
  B.sub("stock", (l) => {
    S.stock = Object.fromEntries(l.map((x) => [x.id, x]));
    render();
  });
  B.sub("settings", (l) => {
    S.hours = l.find((x) => x.id === "hours") || null;
    render();
  });
  if (FB)
    FB.U.onAuthStateChanged(FB.auth, () => {
      startOrders();
      render();
    });
  else startOrders();

  addEventListener("hashchange", render);

  /* Tick Chef KDS clock every second without clobbering DOM */
  setInterval(() => {
    const ck = $("#kds-clock");
    if (ck) ck.textContent = istClockText();
  }, 1000);

  /* Refresh elapsed timers / open-closed state periodically */
  setInterval(() => {
    if (route() === "chef") render();
    else if (route() === "customer") {
      const o = openState().open;
      if (o !== window._wasOpen) {
        window._wasOpen = o;
        render();
      }
    }
  }, 30000);
})();
