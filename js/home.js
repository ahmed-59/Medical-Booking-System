document.addEventListener("DOMContentLoaded", () => {
  const root = document.body.dataset.root || "";
  const doctors = DB.all("doctors") || [];
  const specialties = DB.all("specialties") || [];
  let currentLang = "ar";

  const specialtyTranslations = {
    "الجلدية": "Dermatology",
    "الأسنان": "Dental Clinic",
    "العظام": "Orthopedics",
    "القلب": "Cardiology",
    "الأطفال": "Pediatrics",
    "الباطنة": "Internal Medicine",
    "تخصص عام": "General Medicine"
  };

  const doctorNameTranslations = {
    "د. سارة أحمد": "Dr. Sara Ahmed",
    "د. أحمد حسن": "Dr. Ahmed Hassan",
    "د. محمد علي": "Dr. Mohamed Ali",
    "د. ندى خالد": "Dr. Nada Khaled"
  };

  const reviews = {
    ar: [
      { name: "سارة محمود", role: "عيادة الجلدية", text: "تجربة حجز سريعة جدًا، قدرت ألاقي دكتور جلدية وبسعر واضح في ثوانٍ." },
      { name: "أحمد طارق", role: "عيادة العظام", text: "الفلترة بالتخصص والسعر سهلت الاختيار جدًا، والواجهة مريحة على الموبايل." },
      { name: "نورهان علي", role: "عيادة الأسنان", text: "تصميم بسيط ومنظم يوضح كل تفاصيل الكشف قبل الحجز." },
      { name: "محمود حسن", role: "عيادة القلب", text: "قدرت أحجز موعد لوالدي بسهولة ومتابعة حالة الحجز من صفحة مواعيدي." },
      { name: "ياسمين عادل", role: "عيادة الأطفال", text: "مواعيد واضحة وتفاصيل دقيقة لكل طبيب وفرت وقت كبير جدًا." },
      { name: "كريم سمير", role: "عيادة الباطنة", text: "منصة ممتازة وسهلة الاستخدام وتجربة الحجز بدون أي تعقيد." }
    ],
    en: [
      { name: "Sara Mahmoud", role: "Dermatology", text: "Very fast booking experience; I found a dermatologist with clear pricing in seconds." },
      { name: "Ahmed Tarek", role: "Orthopedics", text: "Filtering by specialty and price made choosing easy, and the layout is great on mobile." },
      { name: "Nourhan Ali", role: "Dental Clinic", text: "Clean and organized interface showing all visit details before booking." },
      { name: "Mahmoud Hassan", role: "Cardiology", text: "Booked an appointment for my father easily and tracked its status in my appointments." },
      { name: "Yasmin Adel", role: "Pediatrics", text: "Clear time slots and detailed doctor profiles saved a lot of time." },
      { name: "Karim Samir", role: "Internal Medicine", text: "Smooth, simple platform with zero hassle during booking." }
    ]
  };

  const textMap = {
    ar: {
      pageTitle: "عيادتي | صحتك أولويتنا",
      langBtn: "English",
      heroBadge: "رعاية طبية موثوقة وسريعة",
      heroTitle: "صحتك هي أولويتنا",
      heroSubtitle: "احجز موعدك الطبي بسهولة واحصل على أفضل رعاية طبية مع نخبة من الأطباء المتخصصين.",
      bookHeroBtn: "احجز موعد",
      learnMoreBtn: "اعرف المزيد",
      doctorNamePlaceholder: "ابحث باسم الطبيب...",
      allSpecialties: "كل التخصصات",
      searchBtn: "بحث",
      feat1Title: "أطباء خبراء",
      feat1Sub: "كفاءة طبية عالية",
      feat2Title: "حجز سهل وسريع",
      feat2Sub: "في خطوات بسيطة",
      feat3Title: "متابعة 24/7",
      feat3Sub: "دعم مستمر للمرضى",
      feat4Title: "رعاية موثوقة",
      feat4Sub: "أفضل جودة صحية",
      specialtiesTitle: "التخصصات الطبية",
      specialtiesSub: "اختر التخصص المناسب لحالتك",
      featuredTitle: "أطباؤنا المتميزون",
      featuredSub: "تعرّف على فريقنا الطبي واحجز موعدك مباشرة",
      allDoctors: "عرض جميع الأطباء",
      reviewsTitle: "آراء مرضانا",
      reviewsSub: "تجارب حقيقية لمرضى استخدموا المنصة",
      doctorWord: "دكتور",
      currency: "ج.م",
      viewProfile: "عرض الملف",
      bookNow: "احجز"
    },
    en: {
      pageTitle: "MediCare | Your Health Our Priority",
      langBtn: "العربية",
      heroBadge: "Trusted & Fast Medical Care",
      heroTitle: "Your Health Our Priority",
      heroSubtitle: "Book your appointment easily and get the best medical care with our specialists.",
      bookHeroBtn: "Book Appointment",
      learnMoreBtn: "Learn More",
      doctorNamePlaceholder: "Search by name...",
      allSpecialties: "All Specialties",
      searchBtn: "Search",
      feat1Title: "Expert Doctors",
      feat1Sub: "Highly Qualified",
      feat2Title: "Easy Booking",
      feat2Sub: "In Few Clicks",
      feat3Title: "24/7 Support",
      feat3Sub: "Always Here",
      feat4Title: "Quality Care",
      feat4Sub: "Better Health",
      specialtiesTitle: "Medical Specialties",
      specialtiesSub: "Choose the right specialty for your care",
      featuredTitle: "Our Doctors",
      featuredSub: "Meet our professional medical team",
      allDoctors: "View All Doctors",
      reviewsTitle: "Patient Reviews",
      reviewsSub: "Real experiences from patients using the platform",
      doctorWord: "Doctors",
      currency: "EGP",
      viewProfile: "View Profile",
      bookNow: "Book"
    }
  };

  function translateSpecialtyName(arName) {
    if (currentLang === "en") {
      return specialtyTranslations[arName] || arName;
    }
    return arName;
  }

  function translateDoctorName(arName) {
    if (currentLang === "en") {
      return doctorNameTranslations[arName] || arName;
    }
    return arName;
  }

  function getSpecialtyName(id) {
    const found = specialties.find((s) => Number(s.id) === Number(id));
    const baseName = found ? found.name : "تخصص عام";
    return translateSpecialtyName(baseName);
  }

  function renderPageContent() {
    const t = textMap[currentLang];

    const select = document.getElementById("heroSpecialtySelect");
    const oldVal = select.value;
    select.innerHTML = `<option value="">${t.allSpecialties}</option>` +
      specialties.map((s) => `<option value="${s.id}">${translateSpecialtyName(s.name)}</option>`).join("");
    select.value = oldVal;

    const specialtiesGrid = document.getElementById("specialtiesGrid");
    specialtiesGrid.innerHTML = specialties.map((spec) => {
      const count = doctors.filter((d) => Number(d.specialtyId) === Number(spec.id)).length;
      return `
        <div class="col-6 col-md-4 col-lg-3">
          <a href="${root}pages/doctors.html?specialty=${spec.id}" class="specialty-card p-3 rounded-4 h-100 d-flex flex-column align-items-center text-center gap-2">
            <div class="icon-box"><i class="bi ${spec.icon || "bi-heart-pulse"}"></i></div>
            <span class="fw-bold">${translateSpecialtyName(spec.name)}</span>
            <small class="text-muted">${count} ${t.doctorWord}</small>
          </a>
        </div>
      `;
    }).join("");

    const featuredGrid = document.getElementById("featuredDoctorsGrid");
    featuredGrid.innerHTML = doctors.slice(0, 4).map((doc) => {
      const displayName = translateDoctorName(doc.name);
      return `
        <div class="col-12 col-sm-6 col-lg-3">
          <div class="doctor-card p-3 rounded-4 h-100 d-flex flex-column text-center">
            <img src="${doc.image || ""}" alt="${displayName}" class="medicare-doc-img mb-3" />
            <h3 class="h6 fw-bold mb-1">${displayName}</h3>
            <span class="text-primary small fw-semibold mb-1">${getSpecialtyName(doc.specialtyId)}</span>
            <div class="small text-muted mb-2">
              <i class="bi bi-star-fill text-warning"></i> 4.9 • <span class="price-tag">${doc.price} ${t.currency}</span>
            </div>
            <div class="mt-auto d-flex gap-2">
              <a href="${root}pages/doctor-details.html?id=${doc.id}" class="btn btn-primary btn-sm flex-grow-1 fw-semibold">${t.viewProfile}</a>
              <a href="${root}pages/booking.html?doctorId=${doc.id}" class="btn btn-outline-primary btn-sm fw-semibold">${t.bookNow}</a>
            </div>
          </div>
        </div>
      `;
    }).join("");

    const carouselInner = document.getElementById("reviewsCarouselInner");
    const list = reviews[currentLang];
    const slides = [];
    for (let i = 0; i < list.length; i += 3) {
      const group = list.slice(i, i + 3);
      slides.push(`
        <div class="carousel-item ${i === 0 ? "active" : ""}">
          <div class="row g-3 g-md-4 px-md-4">
            ${group.map((rev) => `
              <div class="col-12 col-md-4">
                <div class="review-card p-3 p-md-4 rounded-4 h-100 d-flex flex-column">
                  <div class="text-warning mb-2 small">
                    <i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i>
                  </div>
                  <p class="small mb-3">"${rev.text}"</p>
                  <div class="mt-auto">
                    <h3 class="h6 fw-bold mb-0">${rev.name}</h3>
                    <small class="text-muted">${rev.role}</small>
                  </div>
                </div>
              </div>
            `).join("")}
          </div>
        </div>
      `);
    }
    carouselInner.innerHTML = slides.join("");
  }

  function switchLanguage(lang) {
    currentLang = lang;
    const t = textMap[lang];
    const isEnglish = lang === "en";

    document.documentElement.lang = isEnglish ? "en" : "ar";
    document.documentElement.dir = isEnglish ? "ltr" : "rtl";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (t[key]) el.textContent = t[key];
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (t[key]) el.placeholder = t[key];
    });

    document.getElementById("langLabel").textContent = t.langBtn;
    renderPageContent();
  }

  document.getElementById("heroSearchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("heroNameInput").value.trim();
    const specialty = document.getElementById("heroSpecialtySelect").value;
    const params = new URLSearchParams();

    if (name) params.set("q", name);
    if (specialty) params.set("specialty", specialty);

    const queryString = params.toString();
    window.location.href = `${root}pages/doctors.html${queryString ? "?" + queryString : ""}`;
  });

  document.getElementById("langToggleBtn").addEventListener("click", () => {
    switchLanguage(currentLang === "ar" ? "en" : "ar");
  });

  switchLanguage("ar");
});