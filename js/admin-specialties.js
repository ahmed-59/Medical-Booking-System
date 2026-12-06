Auth.require("admin");

document.addEventListener("DOMContentLoaded", function () {
    renderSpecialtiesTable();

    // تحديث معاينة الأيقونة عند تغيير الاختيار
    const iconSelect = document.getElementById("specialty-icon");
    iconSelect.addEventListener("change", function () {
        const preview = document.getElementById("icon-preview");
        preview.className = "bi " + iconSelect.value + " fs-2 text-primary";
    });

    // حفظ التخصص (إضافة أو تعديل)
    const form = document.getElementById("specialty-form");
    form.addEventListener("submit", handleSaveSpecialty);
});

// عرض جدول التخصصات
function renderSpecialtiesTable() {
    const specialties = DB.all("specialties");
    const doctors = DB.all("doctors");
    const tbody = document.getElementById("specialties-table-body");
    tbody.innerHTML = "";

    if (specialties.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-muted">لا توجد تخصصات مضافة حالياً</td></tr>';
        return;
    }

    for (let i = 0; i < specialties.length; i++) {
        const spec = specialties[i];

        // حساب عدد الأطباء التابعين لهذا التخصص
        let doctorsCount = 0;
        for (let j = 0; j < doctors.length; j++) {
            if (Number(doctors[j].specialtyId) === Number(spec.id)) {
                doctorsCount++;
            }
        }

        const row = document.createElement("tr");
        row.innerHTML =
            "<td>" + spec.id + "</td>" +
            "<td><span class='spec-icon-badge'><i class='bi " + spec.icon + "'></i></span></td>" +
            "<td class='fw-bold'>" + spec.name + "</td>" +
            "<td><span class='badge bg-info-subtle text-info-emphasis'>" + doctorsCount + " طبيب</span></td>" +
            "<td class='text-center text-nowrap'>" +
            "<button class='btn btn-sm btn-outline-primary me-1' onclick='editSpecialty(" + spec.id + ")' title='تعديل'><i class='bi bi-pencil-square'></i></button>" +
            "<button class='btn btn-sm btn-outline-danger' onclick='deleteSpecialty(" + spec.id + ")' title='حذف'><i class='bi bi-trash'></i></button>" +
            "</td>";

        tbody.appendChild(row);
    }
}

// حفظ التخصص
function handleSaveSpecialty(event) {
    event.preventDefault();

    const idValue = document.getElementById("specialty-id").value;
    const name = document.getElementById("specialty-name").value.trim();
    const icon = document.getElementById("specialty-icon").value;

    if (name === "") return;

    if (idValue === "") {
        // إضافة تخصص جديد بنفس شكل seed-data.js
        DB.add("specialties", {
            name: name,
            icon: icon
        });
    } else {
        // تعديل تخصص موجود
        DB.update("specialties", Number(idValue), {
            name: name,
            icon: icon
        });
    }

    resetForm();
    renderSpecialtiesTable();
}

// تعبئة النموذج لتعديل تخصص
function editSpecialty(id) {
    const spec = DB.find("specialties", id);
    if (!spec) return;

    document.getElementById("specialty-id").value = spec.id;
    document.getElementById("specialty-name").value = spec.name;
    document.getElementById("specialty-icon").value = spec.icon;
    document.getElementById("icon-preview").className = "bi " + spec.icon + " fs-2 text-primary";

    document.getElementById("form-title").innerHTML = '<i class="bi bi-pencil-square text-primary me-1"></i>تعديل التخصص';
    document.getElementById("submit-btn").textContent = "تحديث التخصص";
    document.getElementById("cancel-edit-btn").classList.remove("d-none");
}

// إعادة ضبط النموذج لحالة الإضافة
function resetForm() {
    document.getElementById("specialty-form").reset();
    document.getElementById("specialty-id").value = "";
    document.getElementById("icon-preview").className = "bi bi-heart-pulse fs-2 text-primary";
    document.getElementById("form-title").innerHTML = '<i class="bi bi-plus-circle text-primary me-1"></i>إضافة تخصص جديد';
    document.getElementById("submit-btn").textContent = "حفظ التخصص";
    document.getElementById("cancel-edit-btn").classList.add("d-none");
}

// حذف تخصص (مع التحقق من عدم وجود أطباء مرتبطين به)
function deleteSpecialty(id) {
    const spec = DB.find("specialties", id);
    if (!spec) return;

    // منع الحذف إذا كان هناك أطباء مسجلين على هذا التخصص
    const doctors = DB.all("doctors");
    for (let i = 0; i < doctors.length; i++) {
        if (Number(doctors[i].specialtyId) === Number(id)) {
            alert("لا يمكن حذف تخصص (" + spec.name + ") لوجود أطباء مسجلين به. قم بنقل الأطباء أو حذفهم أولاً.");
            return;
        }
    }

    const confirmed = confirm("هل أنت متأكد من حذف تخصص: " + spec.name + "؟");
    if (confirmed) {
        DB.remove("specialties", id);
        resetForm();
        renderSpecialtiesTable();
    }
}