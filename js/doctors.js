document.addEventListener("DOMContentLoaded", () => {
  const specialties = DB.all("specialties") || [];
  const doctors = DB.all("doctors") || [];

  const pageTitle = document.getElementById("pageTitle");
  const pageSub = document.getElementById("pageSub");
  const searchNameInput = document.getElementById("searchNameInput");
  const specialtyFilterSelect = document.getElementById("specialtyFilterSelect");
  const maxPriceInput = document.getElementById("maxPriceInput");
  const maxPriceLabel = document.getElementById("maxPriceLabel");
  const sortSelect = document.getElementById("sortSelect");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");
  const resultsSummary = document.getElementById("resultsSummary");
  const doctorsListContainer = document.getElementById("doctorsListContainer");
  const emptyDoctorsState = document.getElementById("emptyDoctorsState");

  const fallbackPhotos = [
    "https://images.pexels.com/photos/6129500/pexels-photo-6129500.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/6749773/pexels-photo-6749773.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/32205061/pexels-photo-32205061/free-photo-of-portrait-of-confident-young-doctor-with-stethoscope.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/19596247/pexels-photo-19596247/free-photo-of-portrait-of-smiling-black-woman-doctor-in-medical-robe.jpeg?auto=compress&cs=tinysrgb&w=600"
  ];

  function normalizeArabic(text) {
    return String(text || "")
      .toLowerCase()
      .trim()
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي");
  }

  function getSpecialty(specialtyId) {
    return specialties.find((s) => Number(s.id) === Number(specialtyId)) || null;
  }

  specialties.forEach((spec) => {
    const option = document.createElement("option");
    option.value = spec.id;
    option.textContent = spec.name;
    specialtyFilterSelect.appendChild(option);
  });

  const prices = doctors.map((d) => Number(d.price) || 0);
  const lowestPrice = prices.length ? Math.min(...prices) : 100;
  const highestPrice = prices.length ? Math.max(...prices) : 1000;

  maxPriceInput.min = lowestPrice;
  maxPriceInput.max = highestPrice;
  maxPriceInput.value = highestPrice;

  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get("q")) {
    searchNameInput.value = urlParams.get("q");
  }
  const fromUrl = urlParams.get("specialty");
  if (fromUrl) {
    const match = specialties.find((s) => String(s.id) === fromUrl || s.name === fromUrl);
    if (match) specialtyFilterSelect.value = match.id;
  }

  function createDoctorCard(doc, index) {
    const spec = getSpecialty(doc.specialtyId);
    const img = doc.image || fallbackPhotos[index % fallbackPhotos.length];
    const services = Array.isArray(doc.services) ? doc.services : [];

    return `
      <div class="col-12 col-sm-6 col-lg-3">
        <div class="doctor-card p-3 rounded-4 h-100 d-flex flex-column text-center">
          <img src="${img}" alt="${doc.name}" class="medicare-doc-img mb-3" />
          <h2 class="h6 fw-bold mb-1">${doc.name}</h2>
          <span class="text-primary small fw-semibold mb-1">${spec ? spec.name : "تخصص عام"}</span>
          <div class="small text-muted mb-2">
            <i class="bi bi-star-fill text-warning"></i> 4.9 • <span class="price-tag">${doc.price} ج.م</span>
          </div>
          <div class="d-flex flex-wrap justify-content-center gap-1 mb-3">
            ${services.slice(0, 2).map((srv) => `<span class="service-badge">${srv}</span>`).join("")}
          </div>
          <div class="mt-auto d-flex gap-2">
            <a href="doctor-details.html?id=${doc.id}" class="btn btn-primary btn-sm flex-grow-1 fw-semibold">عرض الملف</a>
            <a href="booking.html?doctorId=${doc.id}" class="btn btn-outline-primary btn-sm fw-semibold">احجز</a>
          </div>
        </div>
      </div>
    `;
  }

  function renderDoctors() {
    const currentPrice = Number(maxPriceInput.value);
    maxPriceLabel.textContent = currentPrice >= Number(maxPriceInput.max) ? "الكل" : currentPrice + " ج.م";

    const searchText = normalizeArabic(searchNameInput.value);
    const selectedSpecialty = specialtyFilterSelect.value;
    const sortBy = sortSelect.value;

    let filtered = doctors
      .map((doc, index) => ({ doc, index }))
      .filter(({ doc }) => {
        const matchesName = normalizeArabic(doc.name).includes(searchText);
        const matchesSpecialty = !selectedSpecialty || Number(doc.specialtyId) === Number(selectedSpecialty);
        const matchesPrice = Number(doc.price) <= currentPrice;
        return matchesName && matchesSpecialty && matchesPrice;
      });

    if (sortBy === "price-asc") {
      filtered.sort((a, b) => Number(a.doc.price) - Number(b.doc.price));
    } else if (sortBy === "price-desc") {
      filtered.sort((a, b) => Number(b.doc.price) - Number(a.doc.price));
    } else if (sortBy === "name-asc") {
      filtered.sort((a, b) => String(a.doc.name).localeCompare(String(b.doc.name), "ar"));
    }

    resultsSummary.textContent = filtered.length
      ? `عرض ${filtered.length} من أصل ${doctors.length} دكتور`
      : "";
    emptyDoctorsState.classList.toggle("d-none", filtered.length > 0);
    doctorsListContainer.innerHTML = filtered.map((item) => createDoctorCard(item.doc, item.index)).join("");

    const chosen = getSpecialty(selectedSpecialty);
    pageTitle.textContent = chosen ? `دكاترة ${chosen.name}` : "أطباؤنا";
    pageSub.textContent = chosen
      ? `كل الدكاترة المتاحين في تخصص ${chosen.name}`
      : "تعرّف على فريقنا الطبي المحترف واختر الأنسب لك";
  }

  searchNameInput.addEventListener("input", renderDoctors);
  specialtyFilterSelect.addEventListener("change", renderDoctors);
  maxPriceInput.addEventListener("input", renderDoctors);
  sortSelect.addEventListener("change", renderDoctors);

  resetFiltersBtn.addEventListener("click", () => {
    searchNameInput.value = "";
    specialtyFilterSelect.value = "";
    maxPriceInput.value = maxPriceInput.max;
    sortSelect.value = "default";
    renderDoctors();
  });

  renderDoctors();
});