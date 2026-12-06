// عضو 3 - تفاصيل الدكتور
(function () {
  const box = document.getElementById("details");
  const id = new URLSearchParams(location.search).get("id");
  const doc = DB.find("doctors", id);

  // دكتور غير موجود
  if (!doc) {
    box.innerHTML = `
      <div class="empty-state text-center p-5 rounded-4">
        <i class="bi bi-person-x fs-1 text-muted"></i>
        <h1 class="h5 fw-bold mt-3">الدكتور غير موجود</h1>
        <p class="text-muted small">الرابط غير صحيح أو تم حذف الدكتور.</p>
        <a href="doctors.html" class="btn btn-primary">تصفح الدكاترة</a>
      </div>`;
    return;
  }

  document.title = doc.name + " | عيادتي";
  const spec = DB.find("specialties", doc.specialtyId);
  const services = Array.isArray(doc.services) ? doc.services : [];

  // المواعيد المتاحة: أيام قادمة فقط، من غير المحجوز أو اللي فات وقته
  const today = new Date().toLocaleDateString("en-CA");
  const nowTime = new Date().toTimeString().slice(0, 5);
  const taken = DB.all("appointments").filter(a =>
    a.doctorId === doc.id && ["pending", "confirmed"].includes(a.status));

  const days = (doc.schedule || [])
    .filter(d => d.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(d => ({
      date: d.date,
      times: [...d.times].sort().filter(t =>
        !(d.date === today && t <= nowTime) &&
        !taken.some(a => a.date === d.date && a.time === t))
    }))
    .filter(d => d.times.length)
    .slice(0, 5);

  const dayLabel = date => new Date(date + "T00:00").toLocaleDateString("ar-EG",
    { weekday: "long", day: "numeric", month: "long" });

  const slotsHtml = days.length
    ? days.map(d => `
        <div class="day-row">
          <div class="fw-semibold mb-2"><i class="bi bi-calendar3 ms-1 text-primary"></i>${escapeHtml(dayLabel(d.date))}</div>
          <div class="d-flex flex-wrap gap-2">
            ${d.times.map(t => `<span class="slot-chip">${escapeHtml(t)}</span>`).join("")}
          </div>
        </div>`).join("")
    : `<p class="text-muted mb-0">لا توجد مواعيد متاحة حاليًا.</p>`;

  // أطباء آخرون في نفس التخصص
  const others = DB.all("doctors")
    .filter(d => d.specialtyId === doc.specialtyId && d.id !== doc.id)
    .slice(0, 3);
  const othersHtml = others.length ? `
    <div class="doctor-card rounded-4 p-3 p-md-4 mt-4">
      <h2 class="h6 fw-bold mb-3">أطباء آخرون في نفس التخصص</h2>
      ${others.map(o => `
        <a class="other-doc d-flex align-items-center gap-3" href="doctor-details.html?id=${o.id}">
          <img src="${doctorImage(o)}" alt="${escapeHtml(o.name)}" onerror="this.onerror=null;this.src=avatarSvg(this.alt)">
          <div>
            <div class="fw-semibold">${escapeHtml(o.name)}</div>
            <small class="text-muted">${escapeHtml(o.price)} ج.م</small>
          </div>
        </a>`).join("")}
    </div>` : "";

  box.innerHTML = `
    <div class="row g-4">
      <div class="col-12 col-lg-8">
        <div class="doctor-card rounded-4 p-3 p-md-4">
          <div class="d-flex flex-column flex-sm-row align-items-center align-items-sm-start gap-4">
            <img src="${doctorImage(doc)}" alt="${escapeHtml(doc.name)}" class="details-avatar"
                 onerror="this.onerror=null;this.src=avatarSvg(this.alt)">
            <div class="text-center text-sm-start flex-grow-1">
              <h1 class="h4 fw-bold mb-2">${escapeHtml(doc.name)}</h1>
              <span class="badge bg-primary-subtle text-primary mb-3">${escapeHtml(spec ? spec.name : "تخصص عام")}</span>
              <p class="text-muted mb-0">${escapeHtml(doc.bio)}</p>
            </div>
          </div>
          <hr>
          <h2 class="h6 fw-bold mb-3">الخدمات</h2>
          <div class="d-flex flex-wrap gap-2">
            ${services.map(s => `<span class="service-badge">${escapeHtml(s)}</span>`).join("")}
          </div>
        </div>

        <div class="doctor-card rounded-4 p-3 p-md-4 mt-4">
          <h2 class="h6 fw-bold mb-3">أقرب المواعيد المتاحة</h2>
          ${slotsHtml}
        </div>
      </div>

      <div class="col-12 col-lg-4">
        <div class="doctor-card rounded-4 p-3 p-md-4 text-center">
          <small class="text-muted d-block">سعر الكشف</small>
          <div class="price-tag fs-3 mb-3">${escapeHtml(doc.price)} ج.م</div>
          <a href="booking.html?doctorId=${doc.id}" class="btn btn-primary w-100 fw-bold py-2">
            <i class="bi bi-calendar2-check ms-1"></i> احجز موعد
          </a>
        </div>
        ${othersHtml}
      </div>
    </div>`;
})();