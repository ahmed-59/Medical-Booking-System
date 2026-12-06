(function () {
  var $ = function (id) { return document.getElementById(id); };
  var root = document.body.dataset.root || "";
  var currentLang = "ar";

  var doctors = DB.all("doctors") || [];
  var specialties = DB.all("specialties") || [];
  var specById = {};
  specialties.forEach(function (s) { specById[s.id] = s; });

  var photos = [
    "https://images.pexels.com/photos/6129500/pexels-photo-6129500.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/6749773/pexels-photo-6749773.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/32205061/pexels-photo-32205061/free-photo-of-portrait-of-confident-young-doctor-with-stethoscope.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/19596247/pexels-photo-19596247/free-photo-of-portrait-of-smiling-black-woman-doctor-in-medical-robe.jpeg?auto=compress&cs=tinysrgb&w=600"
  ];

  var reviewsData = {
    ar: [
      { name: "سارة محمود", role: "عيادة الجلدية", rating: 5, text: "تجربة حجز سريعة جدًا، قدرت ألاقي دكتور جلدية وبسعر واضح في ثوانٍ." },
      { name: "أحمد طارق", role: "عيادة العظام", rating: 5, text: "الفلترة بالتخصص والسعر سهلت الاختيار جدًا، والواجهة مريحة على الموبايل." },
      { name: "نورهان علي", role: "عيادة الأسنان", rating: 4.5, text: "تصميم بسيط ومنظم يوضح كل تفاصيل الكشف قبل الحجز." },
      { name: "محمود حسن", role: "عيادة القلب", rating: 5, text: "قدرت أحجز موعد لوالدي بسهولة ومتابعة حالة الحجز من صفحة مواعيدي." },
      { name: "ياسمين عادل", role: "عيادة الأطفال", rating: 5, text: "مواعيد واضحة وتفاصيل دقيقة لكل طبيب وفرت وقت كبير جدًا." },
      { name: "كريم سمير", role: "عيادة الباطنة", rating: 5, text: "منصة ممتازة وسهلة الاستخدام وتجربة الحجز بدون أي تعقيد." },
      { name: "هدير مصطفى", role: "عيادة الرمد", rating: 5, text: "عجبني وضوح الأسعار والخدمات قبل تأكيد الحجز." },
      { name: "عمر نبيل", role: "عيادة الأنف والأذن", rating: 4.5, text: "النتائج والبحث السريع بالاسم أو التخصص شغالين بسلاسة." },
      { name: "مريم أشرف", role: "عيادة المخ والأعصاب", rating: 5, text: "تجربة منظمة ومريحة جدًا من أول زيارة للموقع لحد حجز الموعد." }
    ],
    en: [
      { name: "Sara Mahmoud", role: "Dermatology Clinic", rating: 5, text: "Very fast booking experience; I found a dermatologist with clear pricing in seconds." },
      { name: "Ahmed Tarek", role: "Orthopedics Clinic", rating: 5, text: "Filtering by specialty and price made choosing easy, and the layout is great on mobile." },
      { name: "Nourhan Ali", role: "Dental Clinic", rating: 4.5, text: "Clean and organized interface showing all visit details before booking." },
      { name: "Mahmoud Hassan", role: "Cardiology Clinic", rating: 5, text: "Booked an appointment for my father easily and tracked its status in my appointments." },
      { name: "Yasmin Adel", role: "Pediatrics Clinic", rating: 5, text: "Clear time slots and detailed doctor profiles saved a lot of time." },
      { name: "Karim Samir", role: "Internal Medicine", rating: 5, text: "Smooth, simple platform with zero hassle during booking." },
      { name: "Hadeer Mostafa", role: "Ophthalmology Clinic", rating: 5, text: "Loved having transparent fees and services upfront before confirming." },
      { name: "Omar Nabil", role: "ENT Clinic", rating: 4.5, text: "Search and specialty filters work smoothly and accurately." },
      { name: "Mariam Ashraf", role: "Neurology Clinic", rating: 5, text: "Well-structured and comfortable experience from browsing to confirming a slot." }
    ]
  };

  var dictionary = {
    ar: {
      pageTitle: "عيادتي | احجز موعدك الطبي بسهولة",
      langBtn: "English",
      heroBadge: "رعاية طبية موثوقة وسريعة",
      heroTitle: "احجز موعدك مع أفضل الأطباء بكل سهولة",
      heroSubtitle: "ابحث بالاسم أو اختر التخصص المناسب وقارن أسعار الكشف واحجز موعدك مباشرة.",
      doctorNamePlaceholder: "اسم الطبيب...",
      allSpecialties: "كل التخصصات",
      searchBtn: "بحث",
      specialtiesTitle: "اختر التخصص المناسب",
      specialtiesSub: "تصفح الأطباء حسب التخصص الطبي",
      viewAll: "عرض الكل",
      featuredTitle: "أطباء نوصي بهم",
      featuredSub: "أطباء متاحون للحجز الفوري",
      allDoctors: "جميع الأطباء",
      servicesTitle: "خدماتنا الطبية",
      servicesSub: "خطوات واضحة وسريعة لحجز ومتابعة مواعيدك",
      srv1Title: "حجز فوري",
      srv1Desc: "اختر الطبيب والخدمة والموعد المناسب بسهولة.",
      srv2Title: "بيانات واضحة",
      srv2Desc: "اطلع على التخصص والنبذة والخدمات وسعر الكشف.",
      srv3Title: "متابعة المواعيد",
      srv3Desc: "تابع مواعيدك القادمة وحالتها من مكان واحد.",
      srv4Title: "أسعار معلنة",
      srv4Desc: "قارن الأسعار واختر الأنسب لك دون تعقيد.",
      reviewsTitle: "آراء مرضانا",
      reviewsSub: "تجارب حقيقية لمرضى استخدموا المنصة",
      doctorCountSuffix: "دكتور",
      consultationFee: "سعر الكشف",
      currency: "ج.م",
      bookNow: "احجز الآن",
      unspecified: "غير محدد"
    },
    en: {
      pageTitle: "My Clinic | Book Your Medical Appointment Easily",
      langBtn: "العربية",
      heroBadge: "Trusted & Fast Medical Care",
      heroTitle: "Book With Top Doctors Effortlessly",
      heroSubtitle: "Search by name or specialty, compare consultation fees, and book directly.",
      doctorNamePlaceholder: "Doctor name...",
      allSpecialties: "All Specialties",
      searchBtn: "Search",
      specialtiesTitle: "Choose Your Specialty",
      specialtiesSub: "Browse doctors by medical specialty",
      viewAll: "View All",
      featuredTitle: "Recommended Doctors",
      featuredSub: "Doctors available for instant booking",
      allDoctors: "All Doctors",
      servicesTitle: "Our Medical Services",
      servicesSub: "Clear and fast steps to book and track your visits",
      srv1Title: "Instant Booking",
      srv1Desc: "Pick your doctor, service, and preferred time slot with ease.",
      srv2Title: "Clear Profiles",
      srv2Desc: "Check specialty, bio, services, and consultation fees.",
      srv3Title: "Appointment Tracking",
      srv3Desc: "Track upcoming visits and their status in one place.",
      srv4Title: "Transparent Fees",
      srv4Desc: "Compare prices and pick what fits you best.",
      reviewsTitle: "Patient Reviews",
      reviewsSub: "Real experiences from patients using the platform",
      doctorCountSuffix: "Doctors",
      consultationFee: "Consultation Fee",
      currency: "EGP",
      bookNow: "Book Now",
      unspecified: "Unspecified"
    }
  };

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function renderStars(rating) {
    var html = "";
    var full = Math.floor(rating);
    var half = rating % 1 >= 0.5;
    for (var i = 0; i < full; i++) html += '<i class="bi bi-star-fill"></i>';
    if (half) html += '<i class="bi bi-star-half"></i>';
    return html;
  }

  function renderSpecialties(lang) {
    var grid = $("specialtiesGrid");
    if (!grid) return;
    var t = dictionary[lang];
    var countBySpec = {};
    doctors.forEach(function (d) {
      countBySpec[d.specialtyId] = (countBySpec[d.specialtyId] || 0) + 1;
    });

    grid.innerHTML = specialties.map(function (s) {
      var n = countBySpec[s.id] || 0;
      return (
        '<div class="col-6 col-md-4 col-lg-3">' +
          '<a class="specialty-card p-3 rounded-4 h-100 d-flex flex-column align-items-start gap-2" href="' + root + 'pages/doctors.html?specialty=' + encodeURIComponent(s.id) + '">' +
            '<div class="icon-box"><i class="bi ' + esc(s.icon || "bi-heart-pulse") + '"></i></div>' +
            '<span class="fw-bold">' + esc(s.name) + '</span>' +
            '<small class="text-muted">' + n + ' ' + esc(t.doctorCountSuffix) + '</small>' +
          '</a>' +
        '</div>'
      );
    }).join("");
  }

  function renderFeaturedDoctors(lang) {
    var grid = $("featuredDoctorsGrid");
    if (!grid) return;
    var t = dictionary[lang];

    grid.innerHTML = doctors.slice(0, 4).map(function (d, i) {
      var s = specById[d.specialtyId];
      return (
        '<div class="col-12 col-sm-6 col-lg-3">' +
          '<article class="doctor-card p-3 p-md-4 rounded-4 h-100 d-flex flex-column">' +
            '<div class="d-flex align-items-center gap-3 mb-3">' +
              '<img src="' + (d.image || photos[i % photos.length]) + '" alt="' + esc(d.name) + '" class="doctor-avatar" loading="lazy">' +
              '<div class="min-w-0">' +
                '<h3 class="h6 fw-bold mb-1 text-truncate">' + esc(d.name) + '</h3>' +
                '<span class="badge bg-primary-subtle text-primary"><i class="bi bi-patch-check-fill ms-1"></i>' + esc(s ? s.name : t.unspecified) + '</span>' +
              '</div>' +
            '</div>' +
            '<p class="text-muted small mb-3">' + esc(d.bio || "") + '</p>' +
            '<div class="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">' +
              '<div>' +
                '<small class="text-muted d-block">' + esc(t.consultationFee) + '</small>' +
                '<span class="price-tag">' + esc(d.price) + ' ' + esc(t.currency) + '</span>' +
              '</div>' +
              '<a href="' + root + 'pages/booking.html?doctorId=' + encodeURIComponent(d.id) + '" class="btn btn-primary btn-sm fw-semibold">' + esc(t.bookNow) + '</a>' +
            '</div>' +
          '</article>' +
        '</div>'
      );
    }).join("");
  }

  function populateSpecialtySelect(lang) {
    var sel = $("heroSpecialtySelect");
    if (!sel) return;
    var prev = sel.value;
    var t = dictionary[lang];
    sel.innerHTML = '<option value="">' + esc(t.allSpecialties) + '</option>' +
      specialties.map(function (s) {
        return '<option value="' + esc(s.id) + '">' + esc(s.name) + '</option>';
      }).join("");
    sel.value = prev;
  }

  function renderReviews(lang) {
    var inner = $("reviewsCarouselInner");
    if (!inner) return;
    var list = reviewsData[lang] || reviewsData.ar;
    var chunkSize = 3;
    var slides = [];

    for (var i = 0; i < list.length; i += chunkSize) {
      var chunk = list.slice(i, i + chunkSize);
      var cards = chunk.map(function (item) {
        return (
          '<div class="col-12 col-md-4">' +
            '<div class="review-card p-3 p-md-4 rounded-4 h-100 d-flex flex-column">' +
              '<div class="text-warning mb-2 small">' + renderStars(item.rating) + '</div>' +
              '<p class="small mb-3">"' + esc(item.text) + '"</p>' +
              '<div class="mt-auto">' +
                '<h3 class="h6 fw-bold mb-0">' + esc(item.name) + '</h3>' +
                '<small class="text-muted">' + esc(item.role) + '</small>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join("");

      slides.push(
        '<div class="carousel-item' + (i === 0 ? ' active' : '') + '">' +
          '<div class="row g-3 g-md-4">' + cards + '</div>' +
        '</div>'
      );
    }

    inner.innerHTML = slides.join("");
  }

  function applyLanguage(lang) {
    currentLang = lang;
    var t = dictionary[lang] || dictionary.ar;
    var isEn = lang === "en";

    document.documentElement.lang = isEn ? "en" : "ar";
    document.documentElement.dir = isEn ? "ltr" : "rtl";

    var rtlCss = document.querySelector('link[href*="bootstrap.rtl.min.css"]');
    var ltrCssId = "bootstrapLtrSheet";
    var ltrCss = document.getElementById(ltrCssId);

    if (isEn) {
      if (rtlCss) rtlCss.disabled = true;
      if (!ltrCss) {
        ltrCss = document.createElement("link");
        ltrCss.id = ltrCssId;
        ltrCss.rel = "stylesheet";
        ltrCss.href = "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css";
        document.head.appendChild(ltrCss);
      } else {
        ltrCss.disabled = false;
      }
    } else {
      if (rtlCss) rtlCss.disabled = false;
      if (ltrCss) ltrCss.disabled = true;
    }

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (t[key]) el.textContent = t[key];
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-placeholder");
      if (t[key]) el.setAttribute("placeholder", t[key]);
    });

    var langLabel = $("langLabel");
    if (langLabel) langLabel.textContent = t.langBtn;

    populateSpecialtySelect(lang);
    renderSpecialties(lang);
    renderFeaturedDoctors(lang);
    renderReviews(lang);
  }

  var form = $("heroSearchForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var parts = [];
      var q = ($("heroNameInput") && $("heroNameInput").value.trim()) || "";
      var spec = ($("heroSpecialtySelect") && $("heroSpecialtySelect").value) || "";
      if (q) parts.push("q=" + encodeURIComponent(q));
      if (spec) parts.push("specialty=" + encodeURIComponent(spec));
      location.href = root + "pages/doctors.html" + (parts.length ? "?" + parts.join("&") : "");
    });
  }

  var toggleBtn = $("langToggleBtn");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      applyLanguage(currentLang === "ar" ? "en" : "ar");
    });
  }

  applyLanguage("ar");

  var carouselEl = $("reviewsCarousel");
  if (carouselEl && typeof bootstrap !== "undefined") {
    new bootstrap.Carousel(carouselEl, {
      interval: 3200,
      pause: "hover",
      ride: "carousel"
    });
  }
})();
