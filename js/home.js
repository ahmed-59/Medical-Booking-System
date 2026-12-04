// TODO (عضو 2): تطوير الصفحة الرئيسية + Search & Filter
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var root = document.body.dataset.root || "";

  if (typeof DB.init === "function") DB.init();
  var doctors = DB.all("doctors") || [];
  var specialties = DB.all("specialties") || [];
  var specById = {};
  specialties.forEach(function (s) { specById[s.id] = s; });

  var photos = [
    "https://images.pexels.com/photos/6129500/pexels-photo-6129500.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/6749773/pexels-photo-6749773.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/32205061/pexels-photo-32205061/free-photo-of-portrait-of-confident-young-doctor-with-stethoscope.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/19596247/pexels-photo-19596247/free-photo-of-portrait-of-smiling-black-woman-doctor-in-medical-robe.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/7904406/pexels-photo-7904406.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/19438561/pexels-photo-19438561/free-photo-of-doctor.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/5722163/pexels-photo-5722163.jpeg?auto=compress&cs=tinysrgb&w=600",
    "https://images.pexels.com/photos/7904457/pexels-photo-7904457.jpeg?auto=compress&cs=tinysrgb&w=600"
  ];
  var photoOf = {};
  doctors.forEach(function (d, i) { photoOf[d.id] = photos[i % photos.length]; });

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var countBySpec = {};
  doctors.forEach(function (d) {
    countBySpec[d.specialtyId] = (countBySpec[d.specialtyId] || 0) + 1;
  });

  $("specs").innerHTML = specialties.map(function (s) {
    var n = countBySpec[s.id] || 0;
    return (
      '<a class="spec-tile" href="' + root + 'pages/doctors.html?specialty=' + encodeURIComponent(s.id) + '">' +
        '<i class="bi ' + esc(s.icon || "bi-heart-pulse") + '"></i>' +
        '<span>' + esc(s.name) + '</span>' +
        '<small>' + n + ' دكتور</small>' +
      '</a>'
    );
  }).join("");

  $("docs").innerHTML = doctors.slice(0, 4).map(function (d) {
    var s = specById[d.specialtyId];
    return (
      '<article class="doc-card">' +
        '<div class="doc-photo">' +
          '<img src="' + (photoOf[d.id] || photos[0]) + '" alt="' + esc(d.name) + '" loading="lazy">' +
          '<span class="doc-tag"><i class="bi bi-patch-check-fill"></i> معتمد</span>' +
        '</div>' +
        '<div class="body">' +
          '<h3>' + esc(d.name) + '</h3>' +
          '<div class="spec"><i class="bi ' + esc((s && s.icon) || "bi-heart-pulse") + '"></i>' + esc(s ? s.name : "غير محدد") + '</div>' +
          '<p class="bio">' + esc(d.bio) + '</p>' +
          '<div class="doc-meta"><span>سعر الكشف</span><b>' + esc(d.price) + ' ج.م</b></div>' +
          '<a href="' + root + 'pages/booking.html?doctorId=' + encodeURIComponent(d.id) + '" class="btn btn-brand w-100">احجز الآن</a>' +
        '</div>' +
      '</article>'
    );
  }).join("");

  var sel = $("heroSpecialty");
  if (sel) {
    sel.innerHTML = '<option value="">كل التخصصات</option>' +
      specialties.map(function (s) {
        return '<option value="' + esc(s.id) + '">' + esc(s.name) + '</option>';
      }).join("");

    var go = function () {
      var parts = [];
      var q = $("heroName").value.trim();
      if (q) parts.push("q=" + encodeURIComponent(q));
      if (sel.value) parts.push("specialty=" + encodeURIComponent(sel.value));
      location.href = root + "pages/doctors.html" + (parts.length ? "?" + parts.join("&") : "");
    };
    $("heroSearch").addEventListener("click", go);
    $("heroName").addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
  }
})();