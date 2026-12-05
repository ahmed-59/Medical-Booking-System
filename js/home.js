(function () {
  const root = document.body.dataset.root || "";
  const specialties = DB.all("specialties");
  const doctors = DB.all("doctors");
  const specById = Object.fromEntries(specialties.map(s => [s.id, s]));

  // التخصصات
  const count = {};
  doctors.forEach(d => count[d.specialtyId] = (count[d.specialtyId] || 0) + 1);
  document.getElementById("specialtiesGrid").innerHTML = specialties.map(s => `
    <div class="col-6 col-md-3">
      <a class="specialty-card rounded-4 p-3 text-center h-100" href="${root}pages/doctors.html?specialty=${s.id}">
        <div class="icon-box mb-2"><i class="bi ${escapeHtml(s.icon || "bi-heart-pulse")}"></i></div>
        <div class="fw-bold">${escapeHtml(s.name)}</div>
        <small class="text-muted">${count[s.id] || 0} دكتور</small>
      </a>
    </div>`).join("");

  // أطباء نوصي بهم (أول 4)
  document.getElementById("featuredDoctorsGrid").innerHTML = doctors.slice(0, 4).map(d => {
    const s = specById[d.specialtyId];
    return `
    <div class="col-12 col-sm-6 col-lg-3">
      <div class="doctor-card rounded-4 p-3 h-100 d-flex flex-column text-center">
        <img src="${doctorImage(d)}" alt="${escapeHtml(d.name)}" class="doctor-avatar mx-auto mb-3" loading="lazy"
             onerror="this.onerror=null;this.src=avatarSvg(this.alt)">
        <h3 class="h6 fw-bold mb-1">${escapeHtml(d.name)}</h3>
        <span class="badge bg-primary-subtle text-primary mx-auto mb-2">${escapeHtml(s ? s.name : "تخصص عام")}</span>
        <p class="text-muted small">${escapeHtml(d.bio)}</p>
        <div class="mt-auto">
          <div class="mb-2"><small class="text-muted">سعر الكشف</small> <span class="price-tag">${escapeHtml(d.price)} ج.م</span></div>
          <div class="d-flex gap-2">
            <a href="${root}pages/doctor-details.html?id=${d.id}" class="btn btn-outline-primary btn-sm flex-fill">التفاصيل</a>
            <a href="${root}pages/booking.html?doctorId=${d.id}" class="btn btn-primary btn-sm flex-fill">احجز</a>
          </div>
        </div>
      </div>
    </div>`;
  }).join("");

  // بحث الـ Hero
  const sel = document.getElementById("heroSpecialtySelect");
  sel.innerHTML += specialties.map(s => `<option value="${s.id}">${escapeHtml(s.name)}</option>`).join("");
  document.getElementById("heroSearchForm").onsubmit = e => {
    e.preventDefault();
    const q = document.getElementById("heroNameInput").value.trim();
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (sel.value) p.set("specialty", sel.value);
    location.href = root + "pages/doctors.html" + (p.toString() ? "?" + p : "");
  };
})();