// TODO (عضو 2): تطوير الصفحة الرئيسية + Search & Filter
document.getElementById("specs").innerHTML = DB.all("specialties")
  .map(
    (s) =>
      `<div class="col-6 col-md-3"><a href="pages/doctors.html?specialty=${s.id}" class="card spec-card text-center text-decoration-none h-100"><div class="card-body"><i class="bi ${s.icon}"></i><div class="mt-2">${s.name}</div></div></a></div>`,
  )
  .join("");
document.getElementById("docs").innerHTML = DB.all("doctors")
  .map(
    (d) =>
      `<div class="col-md-6 col-lg-3"><div class="card h-100"><div class="card-body">
    <img  class="rounded-circle mx-auto d-block mb-3"  style="width: 120px; height: 120px; object-fit: contain;" src="${d.image}" ></img><h3 class="h6">${d.name}</h3>
    <p class="small text-muted">${d.bio}</p><a href="pages/doctor-details.html?id=${d.id}" class="btn btn-sm btn-brand">التفاصيل</a>
  </div></div></div>`,
  )
  .join("");
