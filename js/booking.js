Auth.require("patient");// لازم تسجيل دخول قبل الحجز

const doctors = DB.all("doctors");
let appointments = DB.all("appointments");

const chooseDoctor = document.getElementById("select-doctor");
const chooseService = document.getElementById("select-service");
const chooseDate = document.getElementById("date-input");
const chooseTime = document.getElementById("time-select");
const patientNameInput = document.getElementById("patient-name");
const patientPhoneInput = document.getElementById("patient-phone");
const bookingForm = document.getElementById("booking-form");
const bookingAlert = document.getElementById("booking-alert");

const today = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
chooseDate.min = today;

/* ---------- دوال الرسائل ---------- */
function showMessage(type, html) {
    const icon = type === "success" ? "bi-check-circle" : "bi-exclamation-triangle";
    bookingAlert.innerHTML = `
    <div class="alert alert-${type} d-flex align-items-center" role="alert">
      <i class="bi ${icon} ms-2"></i><div>${html}</div>
    </div>`;
    bookingAlert.scrollIntoView({ behavior: "smooth", block: "center" });
}
function setInvalid(el, msg) {
    el.classList.add("is-invalid");
    el.nextElementSibling.textContent = msg;
}
function clearInvalid(el) { el.classList.remove("is-invalid"); }
function clearAll() {
    bookingAlert.innerHTML = "";
    bookingForm.querySelectorAll(".is-invalid").forEach(clearInvalid);
}
// أي تعديل في خانة يشيل التحمير عنها
bookingForm.addEventListener("input", e => clearInvalid(e.target));
bookingForm.addEventListener("change", e => clearInvalid(e.target));

function addOption(select, value, text) {
    const o = document.createElement("option");
    o.value = value; o.textContent = text;
    select.appendChild(o);
}

/* ---------- اختيار الدكتور ---------- */
addOption(chooseDoctor, "", "اختر الطبيب");
doctors.forEach(d => addOption(chooseDoctor, d.id, d.name));

chooseDoctor.onchange = () => {
    chooseService.innerHTML = "";
    chooseTime.innerHTML = "";
    chooseDate.value = "";
    addOption(chooseService, "", "اختر الخدمة");

    const doc = doctors.find(d => d.id == chooseDoctor.value);
    if (!doc) { chooseDate.min = today; chooseDate.removeAttribute("max"); return; }
    doc.services.forEach(s => addOption(chooseService, s, s));

    // الـ Picker يقتصر على أيام الدكتور المتاحة
    const dates = doc.schedule.map(d => d.date).filter(d => d >= today).sort();
    chooseDate.min = dates[0] || today;
    if (dates.length) chooseDate.max = dates[dates.length - 1];
};

chooseService.onchange = () => {
    chooseDate.value = "";
    chooseTime.innerHTML = "";
};

/* ---------- اختيار التاريخ والمواعيد ---------- */
chooseDate.onchange = () => {
    appointments = DB.all("appointments"); // أحدث بيانات
    chooseTime.innerHTML = "";
    addOption(chooseTime, "", "اختر الموعد");

    const doc = doctors.find(d => d.id == chooseDoctor.value);
    if (!doc) { setInvalid(chooseDoctor, "اختر الطبيب أولاً"); chooseDate.value = ""; return; }
    if (!chooseService.value) { setInvalid(chooseService, "اختر الخدمة أولاً"); chooseDate.value = ""; return; }

    if (chooseDate.value < today) {
        setInvalid(chooseDate, "ما ينفعش تحجز في تاريخ فات");
        return;
    }

    const day = doc.schedule.find(d => d.date === chooseDate.value);
    if (!day) { setInvalid(chooseDate, "لا توجد مواعيد متاحة في هذا التاريخ"); return; }

    const nowTime = new Date().toTimeString().slice(0, 5); // HH:mm
    [...day.times].sort().forEach(time => {
        if (chooseDate.value === today && time <= nowTime) return; // ساعة فاتت
        const booked = appointments.some(a =>
            a.doctorId === doc.id && a.date === chooseDate.value && a.time === time &&
            ["pending", "confirmed"].includes(a.status));
        if (!booked) addOption(chooseTime, time, time);
    });

    if (chooseTime.options.length === 1) {
        setInvalid(chooseDate, "كل المواعيد في هذا اليوم محجوزة، اختر يوماً آخر");
    }
};

/* ---------- إرسال الحجز ---------- */
bookingForm.onsubmit = e => {
    e.preventDefault();
    clearAll();

    const docId = Number(chooseDoctor.value);
    const service = chooseService.value;
    const date = chooseDate.value;
    const time = chooseTime.value;
    const name = patientNameInput.value.trim();
    const phone = patientPhoneInput.value.trim();

    // 1) فحص كل خانة وتحمير الغلط
    if (!docId) setInvalid(chooseDoctor, "اختر الطبيب");
    if (!service) setInvalid(chooseService, "اختر الخدمة");
    if (!date) setInvalid(chooseDate, "اختر التاريخ");
    else if (date < today) setInvalid(chooseDate, "ما ينفعش تحجز في تاريخ فات");
    if (!time) setInvalid(chooseTime, "اختر الموعد");
    if (name.length < 3) setInvalid(patientNameInput, "اكتب الاسم (3 حروف على الأقل)");
    if (!phone) setInvalid(patientPhoneInput, "اكتب رقم الهاتف");
    else if (!/^01[0125][0-9]{8}$/.test(phone)) setInvalid(patientPhoneInput, "رقم الهاتف غير صحيح (مثال: 01012345678)");

    const firstBad = bookingForm.querySelector(".is-invalid");
    if (firstBad) {
        showMessage("danger", "من فضلك صحّح الخانات المحددة بالأحمر.");
        firstBad.focus();
        return;
    }

    // 2) فحص البيانات نفسها
    const doc = DB.find("doctors", docId);
    if (!doc) return showMessage("danger", "الطبيب غير موجود.");
    if (!doc.services.includes(service)) return showMessage("danger", "الخدمة المختارة غير متاحة لهذا الطبيب.");
    const day = doc.schedule.find(d => d.date === date);
    if (!day) return showMessage("danger", "التاريخ المختار غير متاح.");
    if (!day.times.includes(time)) return showMessage("danger", "الوقت المختار غير متاح.");

    // 3) منع حجز موعد محجوز
    const taken = DB.all("appointments").some(a =>
        a.doctorId === docId && a.date === date && a.time === time &&
        ["pending", "confirmed"].includes(a.status));
    if (taken) {
        chooseDate.dispatchEvent(new Event("change")); // تحديث قايمة المواعيد
        return showMessage("warning", "هذا الموعد محجوز بالفعل، من فضلك اختر وقتاً آخر.");
    }

    // 4) الحفظ
    const user = Auth.current();
    DB.add("appointments", {
        doctorId: docId,
        patientId: user.id,
        patientName: name,
        phone: phone,
        service: service,
        date: date,
        time: time,
        status: "pending"
    });

    showMessage("success", `تم إرسال طلب الحجز بنجاح. <a href="my-appointments.html" class="alert-link">عرض حجوزاتي</a>`);
    bookingForm.reset();
    chooseService.innerHTML = "";
    chooseTime.innerHTML = "";
};

/* ---------- اختيار الدكتور من اللينك: booking.html?doctorId=1 ---------- */
const preId = new URLSearchParams(location.search).get("doctorId");
if (preId && DB.find("doctors", preId)) {
    chooseDoctor.value = preId;
    chooseDoctor.onchange();
}