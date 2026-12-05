// طبقة التعامل مع LocalStorage - كل الفريق يستخدمها ومحدش يكتب localStorage مباشرة
const DB = {
  init() {
    Object.keys(SEED).forEach(k => {
      if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(SEED[k]));
    });
    // لما نسخة البيانات تتغير: حدّث الدكاترة والتخصصات بس (الحجوزات والحسابات تفضل زي ما هي)
    if (localStorage.getItem("seedVersion") !== String(SEED_VERSION)) {
      ["specialties", "doctors"].forEach(k => localStorage.setItem(k, JSON.stringify(SEED[k])));
      localStorage.setItem("seedVersion", String(SEED_VERSION));
    }
  },
  all(table) { return JSON.parse(localStorage.getItem(table) || "[]"); },
  find(table, id) { return this.all(table).find(r => r.id === Number(id)); },
  add(table, row) {
    const rows = this.all(table);
    row.id = rows.length ? Math.max(...rows.map(r => r.id)) + 1 : 1;
    rows.push(row);
    localStorage.setItem(table, JSON.stringify(rows));
    return row;
  },
  update(table, id, changes) {
    const rows = this.all(table).map(r => r.id === Number(id) ? { ...r, ...changes } : r);
    localStorage.setItem(table, JSON.stringify(rows));
  },
  remove(table, id) {
    localStorage.setItem(table, JSON.stringify(this.all(table).filter(r => r.id !== Number(id))));
  },
  reset() {
    Object.keys(SEED).forEach(k => localStorage.removeItem(k));
    localStorage.removeItem("session"); // الجلسة القديمة ما تفضلش بعد إعادة الضبط
    localStorage.removeItem("seedVersion");
    this.init();
  }
};

const Auth = {
  current() { return JSON.parse(localStorage.getItem("session") || "null"); },
  login(email, password) {
    const u = DB.all("users").find(x => x.email === email && x.password === password);
    if (u) localStorage.setItem("session", JSON.stringify(u));
    return u;
  },
  logout() { localStorage.removeItem("session"); },
  // استخدمها أول الصفحات المحمية: Auth.require("admin")
  require(role) {
    const u = this.current();
    const root = document.body.dataset.root || "";
    if (u && (!role || u.role === role)) return;

    // احفظ الصفحة المطلوبة عشان يرجع لها بعد تسجيل الدخول
    try {
      sessionStorage.setItem("redirectAfterLogin", JSON.stringify({
        page: location.pathname.split("/").pop() + location.search,
        role: role || ""
      }));
    } catch (e) { /* مش مشكلة لو التخزين مش متاح */ }

    console.warn(u
      ? `Auth.require: دورك "${u.role}" والصفحة محتاجة "${role}"`
      : "Auth.require: مفيش جلسة (مش مسجل دخول)");
    location.href = root + "pages/login.html";
  }
};

/* ---------- دوال مشتركة ---------- */
function escapeHtml(v) {
  return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
// صورة بالحرف الأول، بتظهر لو الدكتور ملوش صورة أو الصورة ما اتحملتش
function avatarSvg(name) {
  const ch = String(name || "?").replace("د.", "").trim().charAt(0);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#0e7c7b"/><text x="50" y="66" font-size="46" text-anchor="middle" fill="#fff" font-family="Arial">${ch}</text></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}
function doctorImage(d) {
  if (!d.image) return avatarSvg(d.name);
  return /^https?:/.test(d.image) ? d.image : (document.body.dataset.root || "") + d.image;
}

DB.init();