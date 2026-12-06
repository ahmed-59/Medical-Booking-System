document.addEventListener("DOMContentLoaded", () => {
  const specialties = DB.all("specialties") || [];
  const doctors = DB.all("doctors") || [];

  const pageTitle = document.getElementById("pageTitle");
  const pageSub = document.getElementById("pageSub");
  const searchNameInput = document.getElementById("searchNameInput");
  const specialtyFilterSelect = document.getElementById("specialtyFilterSelect");
  const specialtyRadios = document.getElementById("specialtyRadios");
  const maxPriceInput = document.getElementById("maxPriceInput");
  const maxPriceLabel = document.getElementById("maxPriceLabel");
  const minPriceText = document.getElementById("minPriceText");
  const maxPriceText = document.getElementById("maxPriceText");
  const sortSelect = document.getElementById("sortSelect");
  const sortRadios = document.getElementById("sortRadios");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");
  const resultsSummary = document.getElementById("resultsSummary");
  const doctorsListContainer = document.getElementById("doctorsListContainer");
  const emptyDoctorsState = document.getElementById("emptyDoctorsState");

  const doctorImages = [
    "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=300&q=80",
    "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=300&q=80",
    "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=80",
    "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=80"
  ];

  function getSpecialty(specialtyId) {
    if (!specialtyId) return null;
    return specialties.find((s) => Number(s.id) === Number(specialtyId)) || null;
  }

  specialties.forEach((spec) => {
    const option = document.createElement("option");
    option.value = spec.id;
    option.textContent = spec.name;
    specialtyFilterSelect.appendChild(option);
  });

  const specChoices = [{ value: "", label: "كل التخصصات" }, ...specialties.map((s) => ({ value: String(s.id), label: s.name }))];
  specialtyRadios.innerHTML = specChoices
    .map(
      (choice, idx) => `
      <label class="filter-option-pill">
        <input type="radio" name="spec" value="${choice.value}" class="form-check-input mt-0" ${idx === 0 ? "checked" : ""} />
        <span>${choice.label}</span>
      </label>
    `
    )
    .join("");

  const sortChoices = [
    { value: "default", label: "الافتراضي" },
    { value: "price-asc", label: "السعر: من الأقل للأعلى" },
    { value: "price-desc", label: "السعر: من الأعلى للأقل" },
    { value: "name-asc", label: "الاسم: أ - ي" }
  ];
  sortRadios.innerHTML = sortChoices
    .map(
      (choice, idx) => `
      <label class="filter-option-pill">
        <input type="radio" name="sort" value="${choice.value}" class="form-check-input mt-0" ${idx === 0 ? "checked" : ""} />
        <span>${choice.label}</span>
      </label>
    `
    )
    .join("");

  const prices = doctors.map((d) => Number(d.price) || 0);
  let lowestPrice = prices.length ? Math.min(...prices) : 100;
  let highestPrice = prices.length ? Math.max(...prices) : 1000;
  if (highestPrice <= lowestPrice) highestPrice = lowestPrice + 50;

  maxPriceInput.min = lowestPrice;
  maxPriceInput.max = highestPrice;
  maxPriceInput.value = highestPrice;
  minPriceText.textContent = lowestPrice + " ج.م";
  maxPriceText.textContent = highestPrice + " ج.م";

  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get("q")) {
    searchNameInput.value = urlParams.get("q");
  }
  const fromUrl = urlParams.get("specialty");
  if (fromUrl) {
    const match = specialties.find((s) => String(s.id) === fromUrl || s.name === fromUrl);
    if (match) specialtyFilterSelect.value = match.id;
  }

  function updatePriceLabel() {
    const current = Number(maxPriceInput.value);
    maxPriceLabel.textContent = current >= Number(maxPriceInput.max) ? "الكل" : current + " ج.م";
  }

  function syncRadios(groupName, value) {
    document.querySelectorAll(`input[name="${groupName}"]`).forEach((radio) => {
      radio.checked = radio.value === String(value || "");
    });
  }

  function doctorRow(doc, index) {
    const spec = getSpecialty(doc.specialtyId);
    const img = doc.image || doctorImages[index % doctorImages.length];
    const services = Array.isArray(doc.services) ? doc.services : [];

    return `
      <div class="col-12 col-md-6">
        <div class="doctor-card p-3 p-md-4 rounded-4 h-100 d-flex flex-column">
          <div class="d-flex align-items-center gap-3 mb-3">
            <img src="${img}" alt="${doc.name}" class="doctor-avatar" />
            <div class="min-w-0">
              <h2 class="h6 fw-bold mb-1 text-truncate">${doc.name}</h2>
              <span class="badge bg-primary-subtle text-primary">${spec ? spec.name : "تخصص عام"}</span>
            </div>
          </div>

          <p class="text-muted small mb-3">${doc.bio || ""}</p>

          <div class="d-flex flex-wrap gap-1 mb-3">
            ${services.map((srv) => `<span class="service-badge">${srv}</span>`).join("")}
          </div>

          <div class="mt-auto pt-3 border-top d-flex justify-content-between align-items-center flex-wrap gap-2">
            <div>
              <small class="text-muted d-block">سعر الكشف</small>
              <span class="price-tag">${doc.price} ج.م</span>
            </div>
            <div class="d-flex gap-2 card-actions">
              <a href="doctor-details.html?id=${doc.id}" class="btn btn-outline-primary btn-sm">التفاصيل</a>
              <a href="booking.html?doctorId=${doc.id}" class="btn btn-primary btn-sm fw-semibold">احجز موعد</a>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderDoctors() {
    updatePriceLabel();

    const searchText = searchNameInput.value.trim().toLowerCase();
    const selectedSpecialty = specialtyFilterSelect.value;
    const maxPrice = Number(maxPriceInput.value);
    const sortBy = sortSelect.value;

    let filtered = doctors
      .map((doc, index) => ({ doc, index }))
      .filter(({ doc }) => {
        const matchesName = String(doc.name || "").toLowerCase().includes(searchText);
        const matchesSpecialty = !selectedSpecialty || Number(doc.specialtyId) === Number(selectedSpecialty);
        const matchesPrice = Number(doc.price) <= maxPrice;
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
      ? "عرض " + filtered.length + " من أصل " + doctors.length + " دكتور"
      : "";
    emptyDoctorsState.classList.toggle("d-none", filtered.length > 0);
    doctorsListContainer.innerHTML = filtered.map((item) => doctorRow(item.doc, item.index)).join("");

    const chosen = getSpecialty(selectedSpecialty);
    pageTitle.textContent = chosen ? "دكاترة " + chosen.name : "اختار دكتورك";
    pageSub.textContent = chosen
      ? "كل الدكاترة في تخصص " + chosen.name + " وسعر الكشف."
      : "كل دكاترة العيادة في مكان واحد، اختار التخصص أو اكتب الاسم.";

    syncRadios("spec", selectedSpecialty);
    syncRadios("sort", sortBy);
  }

  searchNameInput.addEventListener("input", renderDoctors);

  specialtyFilterSelect.addEventListener("change", renderDoctors);

  specialtyRadios.addEventListener("change", (e) => {
    if (e.target.name === "spec") {
      specialtyFilterSelect.value = e.target.value;
      renderDoctors();
    }
  });

  maxPriceInput.addEventListener("input", renderDoctors);

  sortSelect.addEventListener("change", renderDoctors);

  sortRadios.addEventListener("change", (e) => {
    if (e.target.name === "sort") {
      sortSelect.value = e.target.value;
      renderDoctors();
    }
  });

  resetFiltersBtn.addEventListener("click", () => {
    searchNameInput.value = "";
    specialtyFilterSelect.value = "";
    maxPriceInput.value = maxPriceInput.max;
    sortSelect.value = "default";
    renderDoctors();
  });

  renderDoctors();
});

