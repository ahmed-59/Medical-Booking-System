// بيرسم الـ Navbar والـ Footer في كل الصفحات
(function () {
  const r = document.body.dataset.root || "";
  const u = Auth.current();
  const dash = u ? { admin: "admin-dashboard", doctor: "doctor-dashboard" }[u.role] : null;
  document.getElementById("app-nav").innerHTML = `
  <nav class="navbar navbar-expand-lg bg-body border-bottom sticky-top">
    <div class="container">
      <a class="navbar-brand fw-bold text-brand" href="${r}index.html"><i class="bi bi-hospital"></i> عيادتي</a>
      <button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#nav" aria-label="القائمة"><span class="navbar-toggler-icon"></span></button>
      <div class="collapse navbar-collapse" id="nav">
        <ul class="navbar-nav me-auto">
          <li class="nav-item"><a class="nav-link" href="${r}index.html">الرئيسية</a></li>
          <li class="nav-item"><a class="nav-link" href="${r}pages/doctors.html">الدكاترة</a></li>
          ${dash ? `<li class="nav-item"><a class="nav-link" href="${r}pages/${dash}.html">لوحة التحكم</a></li>` : ""}
        </ul>
        <button class="btn btn-outline-secondary btn-sm me-2" onclick="toggleTheme()" aria-label="تغيير الثيم"><i class="bi bi-circle-half"></i></button>
        ${u ? `<span class="me-2 small">${u.name}</span><button class="btn btn-sm btn-brand" id="logout">خروج</button>`
      : `<a class="btn btn-sm btn-brand" href="${r}pages/login.html">تسجيل الدخول</a>`}
      </div>
    </div>
  </nav>`;
  document.getElementById("app-footer").innerHTML =
    `<footer class="border-top py-4 mt-5 text-center text-muted small">© 2026 عيادتي - مشروع تعليمي</footer>`;
  const lo = document.getElementById("logout");
  if (lo) lo.onclick = () => { Auth.logout(); location.href = r + "index.html"; };
})();
