// حالات الحجز المخزنة: pending / confirmed / cancelled / completed
// "expired" حالة عرض بس (مش بتتخزن): حجز لسه في الانتظار وموعده عدّى
const LABELS = {
    pending: ["في الانتظار", "warning"],
    confirmed: ["مؤكد", "success"],
    cancelled: ["ملغي", "secondary"],
    completed: ["مكتمل", "primary"],
    expired: ["انتهت مدة الانتظار", "danger"]
};
const ACTIVE = ["pending", "confirmed"];

const cancelModal = new bootstrap.Modal(document.getElementById("cancelModal"));
const toast = new bootstrap.Toast(document.getElementById("appToast"), { delay: 3500 });
let pendingId = null;       // الحجز اللي المريض بيفكر يلغيه
let currentTab = "upcoming";

function showToast(msg, ok = true) {
    const el = document.getElementById("appToast");
    el.classList.toggle("text-bg-success", ok);
    el.classList.toggle("text-bg-danger", !ok);
    document.getElementById("toastBody").textContent = msg;
    toast.show();
}

// الوقت الحالي بنفس صيغة التاريخ والوقت المخزنين (YYYY-MM-DD + HH:mm)
function nowKey() {
    return new Date().toLocaleDateString("en-CA") + new Date().toTimeString().slice(0, 5);
}
function isUpcoming(a) {
    return ACTIVE.includes(a.status) && (a.date + a.time) >= nowKey();
}
// الحالة اللي بتتعرض: pending وموعده عدّى تبقى expired
function displayStatus(a) {
    if (a.status === "pending" && (a.date + a.time) < nowKey()) return "expired";
    return a.status;
}
function myAppointments() {
    const me = Auth.current();
    return DB.all("appointments").filter(a => a.patientId === me.id);
}

function doctorOf(a) { return DB.find("doctors", a.doctorId); }

function badge(a) {
    const s = displayStatus(a);
    const [label, color] = LABELS[s] || [s, "light"];
    // expired بأحمر هادي، والباقي ألوان Bootstrap العادية
    const cls = s === "expired"
        ? "text-bg-danger-subtle text-danger-emphasis border border-danger-subtle"
        : `text-bg-${color}`;
    return `<span class="badge ${cls}">${escapeHtml(label)}</span>`;
}
function doctorLink(a) {
    const d = doctorOf(a);
    return d
        ? `<a href="doctor-details.html?id=${d.id}" class="link-body-emphasis text-decoration-none fw-semibold">${escapeHtml(d.name)}</a>`
        : `<span class="text-muted">طبيب محذوف</span>`;
}
function cancelBtn(a, upcoming) {
    return upcoming
        ? `<button class="btn btn-sm btn-outline-danger" data-id="${a.id}">إلغاء</button>`
        : "";
}

function render() {
    const all = myAppointments();
    const upcoming = all.filter(isUpcoming).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const past = all.filter(a => !isUpcoming(a)).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));

    document.getElementById("countUpcoming").textContent = upcoming.length;
    document.getElementById("countPast").textContent = past.length;
    document.querySelectorAll("[data-tab]").forEach(btn => {
        const on = btn.dataset.tab === currentTab;
        btn.classList.toggle("active", on);
        btn.setAttribute("aria-selected", on);
    });

    const rows = currentTab === "upcoming" ? upcoming : past;
    const box = document.getElementById("list");

    if (!rows.length) {
        box.innerHTML = currentTab === "upcoming"
            ? `<div class="alert alert-info mb-0">مفيش حجوزات قادمة. <a href="booking.html" class="alert-link">احجز موعد</a></div>`
            : `<div class="alert alert-secondary mb-0">مفيش حجوزات سابقة لسه.</div>`;
        return;
    }

    const isUp = currentTab === "upcoming";

    // جدول للشاشات الكبيرة
    const table = `
        <div class="card shadow-sm d-none d-md-block"><div class="table-responsive">
        <table class="table align-middle mb-0 appt-table">
            <thead><tr><th>الدكتور</th><th>الخدمة</th><th>التاريخ</th><th>الوقت</th><th>الحالة</th><th></th></tr></thead>
            <tbody>${rows.map(a => `
                <tr>
                    <td>${doctorLink(a)}</td>
                    <td>${escapeHtml(a.service)}</td>
                    <td class="text-nowrap">${escapeHtml(a.date)}</td>
                    <td class="text-nowrap">${escapeHtml(a.time)}</td>
                    <td>${badge(a)}</td>
                    <td class="text-end">${cancelBtn(a, isUp)}</td>
                </tr>`).join("")}
            </tbody>
        </table></div></div>`;

    // كروت للموبايل
    const cards = `
        <div class="d-md-none row g-3">${rows.map(a => `
            <div class="col-12">
                <div class="card appt-card" data-status="${escapeHtml(displayStatus(a))}">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
                            <div>${doctorLink(a)}</div>
                            ${badge(a)}
                        </div>
                        <div class="small text-muted mb-2">${escapeHtml(a.service)}</div>
                        <div class="small mb-3"><i class="bi bi-calendar3 ms-1"></i>${escapeHtml(a.date)}
                            <i class="bi bi-clock ms-1 me-3"></i>${escapeHtml(a.time)}</div>
                        ${cancelBtn(a, isUp)}
                    </div>
                </div>
            </div>`).join("")}
        </div>`;

    box.innerHTML = table + cards;

    // زرار الإلغاء يفتح النافذة
    box.querySelectorAll("button[data-id]").forEach(b => b.onclick = () => {
        const a = DB.find("appointments", b.dataset.id);
        if (!a) return;
        const d = doctorOf(a);
        pendingId = a.id;
        document.getElementById("cancelBody").textContent =
            `هل تريد إلغاء حجزك مع ${d ? d.name : "الدكتور"} يوم ${a.date} الساعة ${a.time}؟`;
        cancelModal.show();
    });
}

// تأكيد الإلغاء
document.getElementById("confirmCancel").onclick = () => {
    if (pendingId === null) return;
    const id = pendingId;
    pendingId = null;
    cancelModal.hide();

    // نقرا الحجز من جديد: ممكن حالته اتغيرت من الدكتور وإنت فاتح الصفحة
    const a = DB.find("appointments", id);
    if (!a || !ACTIVE.includes(a.status)) {
        render();
        showToast("الحجز ده حالته اتغيرت ومش ممكن إلغاؤه.", false);
        return;
    }
    DB.update("appointments", id, { status: "cancelled" });
    render();
    showToast("تم إلغاء الحجز بنجاح.");
};

// التبديل بين القادمة والسابقة
document.querySelectorAll("[data-tab]").forEach(btn => {
    btn.onclick = () => { currentTab = btn.dataset.tab; render(); };
});

render();