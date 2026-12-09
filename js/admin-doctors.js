Auth.require("admin");

let doctorModalInstance = null;

document.addEventListener("DOMContentLoaded", function () {
    const modalElement = document.getElementById("doctorModal");
    doctorModalInstance = new bootstrap.Modal(modalElement);

    loadSpecialtiesDropdown();
    renderDoctorsTable();

    // البحث المباشر بالاسم
    const searchInput = document.getElementById("search-doctor-input");
    searchInput.addEventListener("input", function () {
        renderDoctorsTable(searchInput.value);
    });

    // حفظ النموذج (إضافة أو تعديل)
    const form = document.getElementById("doctor-form");
    form.addEventListener("submit", handleSaveDoctor);
});

// تعبئة قائمة التخصصات داخل الـ Modal
function loadSpecialtiesDropdown() {
    const specialties = DB.all("specialties");
    const select = document.getElementById("doctor-specialty");
    select.innerHTML = '<option value="">-- اختر التخصص --</option>';

    for (let i = 0; i < specialties.length; i++) {
        const option = document.createElement("option");
        option.value = specialties[i].id;
        option.textContent = specialties[i].name;
        select.appendChild(option);
    }
}

// عرض جدول الأطباء
function renderDoctorsTable(searchText) {
    const doctors = DB.all("doctors");
    const tbody = document.getElementById("doctors-table-body");
    tbody.innerHTML = "";

    const keyword = searchText ? normalizeArabic(searchText) : "";
    let displayedCount = 0;

    for (let i = 0; i < doctors.length; i++) {
        const doc = doctors[i];

        // فلترة بالبحث إذا وجد
        if (keyword !== "" && normalizeArabic(doc.name).indexOf(keyword) === -1) {
            continue;
        }

        displayedCount++;
        const specialty = DB.find("specialties", doc.specialtyId);
        const specialtyName = specialty ? specialty.name : "غير محدد";

        // تجهيز شارات الخدمات
        let servicesHtml = "";
        if (doc.services && doc.services.length > 0) {
            for (let j = 0; j < doc.services.length; j++) {
                servicesHtml += '<span class="badge bg-secondary-subtle text-secondary-emphasis service-tag">' + doc.services[j] + '</span>';
            }
        }

        // صورة أو حرف أول من الاسم
        let avatarHtml = "";
        if (doc.image && doc.image.trim() !== "") {
            avatarHtml = '<img src="' + doc.image + '" alt="' + doc.name + '" class="doctor-avatar me-2">';
        } else {
            avatarHtml = '<span class="doctor-avatar me-2"><i class="bi bi-person-fill"></i></span>';
        }

        const row = document.createElement("tr");
        row.innerHTML =
            "<td>" + doc.id + "</td>" +
            "<td><div class='d-flex align-items-center'>" + avatarHtml + "<div><div class='fw-bold'>" + doc.name + "</div><small class='text-muted'>" + doc.bio + "</small></div></div></td>" +
            "<td><span class='badge bg-primary-subtle text-primary-emphasis'>" + specialtyName + "</span></td>" +
            "<td class='fw-bold text-success'>" + doc.price + " ج.م</td>" +
            "<td>" + servicesHtml + "</td>" +
            "<td class='text-center text-nowrap'>" +
            "<button class='btn btn-sm btn-outline-primary me-1' onclick='openEditModal(" + doc.id + ")' title='تعديل'><i class='bi bi-pencil-square'></i></button>" +
            "<button class='btn btn-sm btn-outline-danger' onclick='deleteDoctor(" + doc.id + ")' title='حذف'><i class='bi bi-trash'></i></button>" +
            "</td>";

        tbody.appendChild(row);
    }

    if (displayedCount === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-muted">لا يوجد أطباء مطابقون للبحث</td></tr>';
    }
}

// فتح نافذة إضافة طبيب جديد
function openAddModal() {
    document.getElementById("doctor-form").reset();
    document.getElementById("doctor-id").value = "";
    document.getElementById("doctorModalTitle").textContent = "إضافة طبيب جديد";
    loadSpecialtiesDropdown();
    doctorModalInstance.show();
}

// فتح نافذة تعديل طبيب حالي
function openEditModal(id) {
    const doc = DB.find("doctors", id);
    if (!doc) return;

    loadSpecialtiesDropdown();
    document.getElementById("doctorModalTitle").textContent = "تعديل بيانات الطبيب";
    document.getElementById("doctor-id").value = doc.id;
    document.getElementById("doctor-name").value = doc.name;
    document.getElementById("doctor-specialty").value = doc.specialtyId;
    document.getElementById("doctor-price").value = doc.price;
    document.getElementById("doctor-image").value = doc.image || "";
    document.getElementById("doctor-bio").value = doc.bio;
    document.getElementById("doctor-services").value = doc.services ? doc.services.join("، ") : "";

    doctorModalInstance.show();
}

// حفظ الطبيب (إضافة أو تعديل)
function handleSaveDoctor(event) {
    event.preventDefault();

    const idValue = document.getElementById("doctor-id").value;
    const name = document.getElementById("doctor-name").value.trim();
    const specialtyId = Number(document.getElementById("doctor-specialty").value);
    const price = Number(document.getElementById("doctor-price").value);
    const image = document.getElementById("doctor-image").value.trim();
    const bio = document.getElementById("doctor-bio").value.trim();
    const servicesRaw = document.getElementById("doctor-services").value;

    // تحويل نص الخدمات إلى مصفوفة نظيفة (يدعم الفاصلة العربية والإنجليزية)
    const parts = servicesRaw.split(/[,،]/);
    const servicesList = [];
    for (let i = 0; i < parts.length; i++) {
        const cleanService = parts[i].trim();
        if (cleanService !== "") {
            servicesList.push(cleanService);
        }
    }

    if (servicesList.length === 0) {
        alert("يرجى إدخال خدمة واحدة على الأقل.");
        return;
    }

    if (idValue === "") {
        // إضافة طبيب جديد بنفس هيكل seed-data.js
        const newDoctor = {
            name: name,
            specialtyId: specialtyId,
            price: price,
            bio: bio,
            services: servicesList,
            image: image,
            schedule: []
        };
        DB.add("doctors", newDoctor);
    } else {
        // تعديل طبيب موجود مع الحفاظ على جدول مواعيده schedule
        DB.update("doctors", Number(idValue), {
            name: name,
            specialtyId: specialtyId,
            price: price,
            bio: bio,
            services: servicesList,
            image: image
        });
    }

    doctorModalInstance.hide();
    renderDoctorsTable(document.getElementById("search-doctor-input").value);
}

// حذف طبيب
function deleteDoctor(id) {
    const doc = DB.find("doctors", id);
    if (!doc) return;

    const confirmed = confirm("هل أنت متأكد من حذف الطبيب: " + doc.name + "؟");
    if (confirmed) {
        DB.remove("doctors", id);
        renderDoctorsTable(document.getElementById("search-doctor-input").value);
    }
}


// توحيد الحروف العربية لتسهيل البحث (تجاهل الهمزات والتاء المربوطة)
function normalizeArabic(text) {
    return text
        .trim()
        .toLowerCase()
        .replace(/[أإآ]/g, "ا")
        .replace(/ة/g, "ه")
        .replace(/ى/g, "ي");
}