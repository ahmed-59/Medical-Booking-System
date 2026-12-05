// طبقة التعامل مع LocalStorage - كل الفريق يستخدمها ومحدش يكتب localStorage مباشرة

 const DB = {
  init() {
    Object.keys(SEED).forEach(k => {
      if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify(SEED[k]));
    });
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
  reset() { Object.keys(SEED).forEach(k => localStorage.removeItem(k)); this.init(); }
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
    if (!u) {
      console.warn("Auth.require: مفيش جلسة (مش مسجل دخول)");
      location.href = root + "pages/login.html";
    } else if (role && u.role !== role) {
      console.warn(`Auth.require: دورك "${u.role}" والصفحة محتاجة "${role}"`);
      location.href = root + "pages/login.html";
    }
  }
};
DB.init();
