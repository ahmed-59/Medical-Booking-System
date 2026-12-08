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
    localStorage.removeItem("session");   // الجلسة القديمة ما تفضلش بعد إعادة الضبط
    sessionStorage.removeItem("session");
    localStorage.removeItem("seedVersion");
    this.init();
  }
};

/* ============ المصادقة والأدوار (مكان واحد لكل قواعد الدخول) ============ */
const SESSION_DAYS = 14; // مدة "تذكرني"

const Auth = {
  _root() { return document.body.dataset.root || ""; },

  // قراءة الجلسة: المؤقتة (sessionStorage) ليها أولوية، وبعدها الدايمة (localStorage)
  // لو مدة "تذكرني" خلصت الجلسة بتتمسح
  _readSession() {
    for (const store of [sessionStorage, localStorage]) {
      let s = null;
      try { s = JSON.parse(store.getItem("session") || "null"); } catch (e) { }
      if (!s || s.id == null) continue;
      if (s.exp && Date.now() > s.exp) { store.removeItem("session"); continue; }
      return s;
    }
    return null;
  },

  // المستخدم الحالي: بنقرا بياناته من جدول users في كل مرة،
  // فأي تغيير في الاسم أو الدور يظهر، ولو الحساب اتحذف الجلسة بتنتهي
  current() {
    const s = this._readSession();
    if (!s) return null;
    const u = DB.all("users").find(x => x.id === Number(s.id));
    if (!u) { this.logout(); return null; }
    const { password, ...safe } = u; // الباسورد ما يطلعش برا
    return safe;
  },

  // remember = true: الجلسة تفضل 14 يوم بعد قفل المتصفح | false: تخلص مع قفل التاب
  login(email, password, remember = true) {
    const mail = String(email || "").trim().toLowerCase();
    const u = DB.all("users").find(x => String(x.email).toLowerCase() === mail && x.password === password);
    if (!u) return null;
    this.logout();
    if (remember) {
      localStorage.setItem("session", JSON.stringify({ id: u.id, exp: Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000 }));
    } else {
      sessionStorage.setItem("session", JSON.stringify({ id: u.id }));
    }
    return this.current();
  },

  logout() {
    localStorage.removeItem("session");
    sessionStorage.removeItem("session");
  },

  // الصفحة الرئيسية لكل دور (المسار من جذر المشروع)
  homePath(u) {
    u = u || this.current();
    if (!u) return "pages/login.html";
    return { admin: "pages/admin-dashboard.html", doctor: "pages/doctor-dashboard.html" }[u.role] || "index.html";
  },

  // الحجز متاح للزائر (هيتحول للدخول) والمريض بس
  canBook() {
    const u = this.current();
    return !u || u.role === "patient";
  },

  // رسالة بتظهر في الصفحة اللي بعدها (layout.js بيعرضها)
  flash(msg, type = "warning") {
    try { sessionStorage.setItem("flash", JSON.stringify({ msg, type })); } catch (e) { }
  },

  // صفحات الدخول والتسجيل: المستخدم المسجل يروح لصفحته
  redirectIfLoggedIn() {
    const u = this.current();
    if (u) location.replace(this._root() + this.homePath(u));
  },

  // المكان اللي يروحه المستخدم بعد الدخول
  landing() {
    const u = this.current();
    let back = null;
    try {
      back = JSON.parse(sessionStorage.getItem("redirectAfterLogin") || "null");
      sessionStorage.removeItem("redirectAfterLogin");
    } catch (e) { }
    if (u && back && back.page && (!back.role || back.role === u.role)) return this._root() + back.page;
    return this._root() + this.homePath(u);
  },

  // استخدمها أول الصفحات المحمية: Auth.require("admin")
  require(role) {
    const u = this.current();
    const root = this._root();
    if (u && (!role || u.role === role)) return;

    // زائر: يروح للدخول ويرجع للصفحة دي بعدها
    if (!u) {
      try {
        sessionStorage.setItem("redirectAfterLogin", JSON.stringify({
          page: "pages/" + location.pathname.split("/").pop() + location.search,
          role: role || ""
        }));
      } catch (e) { }
      location.replace(root + "pages/login.html");
      return;
    }

    // مسجل بدور مختلف: يروح لصفحته هو برسالة توضح السبب (مش لصفحة الدخول)
    this.flash(role === "patient" ? "الحجز متاح للمرضى فقط." : "الصفحة دي مش متاحة لحسابك.");
    location.replace(root + this.homePath(u));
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