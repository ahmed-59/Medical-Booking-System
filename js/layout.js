// بيرسم الـ Navbar والـ Footer في كل الصفحات
(function () {
  const r = document.body.dataset.root || "";
  const u = Auth.current();

  // تنضيف النصوص (مستقلة، مش معتمدة على storage.js)
  const clean = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // لينكات حسب دور المستخدم
  const roleLinks = {
    admin: [
      ["admin-dashboard", "لوحة التحكم"],
      ["admin-bookings", "إدارة الحجوزات"],
      ["admin-doctors", "إدارة الدكاترة"],
      ["admin-specialties", "إدارة التخصصات"]
    ],
    doctor: [["doctor-dashboard", "لوحة التحكم"]],
    patient: [["my-appointments", "حجوزاتي"]]
  };
  const extra = u ? (roleLinks[u.role] || []) : [["register", "إنشاء حساب"]];
  const extraHtml = extra.map(([p, t]) =>
    `<li class="nav-item"><a class="nav-link" href="${r}pages/${p}.html">${t}</a></li>`).join("");

  // الأدمن عنده "إدارة الدكاترة"، فمش محتاج رابط الدكاترة العام
  const showPublicDoctors = !(u && u.role === "admin");

  // رسالة من Auth (مثلًا: الحجز متاح للمرضى فقط)
  let flashHtml = "";
  try {
    const f = JSON.parse(sessionStorage.getItem("flash") || "null");
    if (f) {
      sessionStorage.removeItem("flash");
      flashHtml = `
      <div class="container mt-3">
        <div class="alert alert-${clean(f.type || "warning")} alert-dismissible fade show mb-0" role="alert">
          ${clean(f.msg)}
          <button type="button" class="btn-close ms-0 me-auto" data-bs-dismiss="alert" aria-label="إغلاق"></button>
        </div>
      </div>`;
    }
  } catch (e) { }

  document.getElementById("app-nav").innerHTML = `
  <nav class="navbar navbar-expand-lg bg-body border-bottom sticky-top">
    <div class="container">
      <a class="navbar-brand fw-bold text-brand" href="${r}index.html"><i class="bi bi-hospital"></i> عيادتي</a>
      <button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#nav" aria-label="القائمة"><span class="navbar-toggler-icon"></span></button>
      <div class="collapse navbar-collapse" id="nav">
        <ul class="navbar-nav me-auto">
          <li class="nav-item"><a class="nav-link" href="${r}index.html">الرئيسية</a></li>
          ${showPublicDoctors ? `<li class="nav-item"><a class="nav-link" href="${r}pages/doctors.html">الدكاترة</a></li>` : ""}
          ${extraHtml}
        </ul>
        <button class="btn btn-outline-secondary btn-sm me-2" onclick="toggleTheme()" aria-label="تغيير الثيم"><i class="bi bi-circle-half"></i></button>
        ${u ? `<span class="me-2 small">${clean(u.name)}</span><button class="btn btn-sm btn-brand" id="logout">خروج</button>`
            : `<a class="btn btn-sm btn-brand" href="${r}pages/login.html">تسجيل الدخول</a>`}
      </div>
    </div>
  </nav>${flashHtml}`;

  document.getElementById("app-footer").innerHTML =
    `<footer class="border-top py-4 mt-5 text-center text-muted small">© 2026 عيادتي - مشروع تعليمي</footer>`;

  const lo = document.getElementById("logout");
  if (lo) lo.onclick = () => { Auth.logout(); location.href = r + "index.html"; };
})();