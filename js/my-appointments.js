// حالات الحجز: pending / confirmed / cancelled / completed
const LABELS = { pending: ["في الانتظار", "warning"], confirmed: ["مؤكد", "success"], cancelled: ["ملغي", "secondary"], completed: ["تم", "primary"] };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const cancelModal = new bootstrap.Modal(document.getElementById("cancelModal"));
const toast = new bootstrap.Toast(document.getElementById("appToast"), { delay: 3500 });
let pendingId = null; // الحجز اللي المستخدم بيفكر يلغيه

function showToast(msg) {
  document.getElementById("toastBody").textContent = msg;
  toast.show();
}

function render() {
  const me = Auth.current();
  const rows = DB.all("appointments").filter(a => a.patientId === me.id)
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const box = document.getElementById("list");

  if (!rows.length) {
    box.innerHTML = `<div class="alert alert-info">لسه معندكش حجوزات. <a href="booking.html" class="alert-link">احجز موعد</a></div>`;
    return;
  }

  box.innerHTML = `<div class="table-responsive"><table class="table align-middle">
    <thead><tr><th>الدكتور</th><th>الخدمة</th><th>التاريخ</th><th>الوقت</th><th>الحالة</th><th></th></tr></thead><tbody>` +
    rows.map(a => {
      const d = DB.find("doctors", a.doctorId), [t, c] = LABELS[a.status] || [a.status, "light"];
      const can = a.status === "pending" || a.status === "confirmed";
      return `<tr><td>${esc(d ? d.name : "-")}</td><td>${esc(a.service)}</td><td>${esc(a.date)}</td><td>${esc(a.time)}</td>
        <td><span class="badge text-bg-${c}">${t}</span></td>
        <td>${can ? `<button class="btn btn-sm btn-outline-danger" data-id="${a.id}">إلغاء</button>` : ""}</td></tr>`;
    }).join("") + `</tbody></table></div>`;

  // الضغط على "إلغاء" يفتح النافذة بدل confirm()
  box.querySelectorAll("button[data-id]").forEach(b => b.onclick = () => {
    const a = DB.find("appointments", b.dataset.id);
    const d = DB.find("doctors", a.doctorId);
    pendingId = a.id;
    document.getElementById("cancelBody").textContent =
      `هل تريد إلغاء حجزك مع ${d ? d.name : "الدكتور"} يوم ${a.date} الساعة ${a.time}؟`;
    cancelModal.show();
  });
}

// تأكيد الإلغاء
document.getElementById("confirmCancel").onclick = () => {
  if (pendingId !== null) {
    DB.update("appointments", pendingId, { status: "cancelled" });
    pendingId = null;
    cancelModal.hide();
    render();
    showToast("تم إلغاء الحجز بنجاح.");
  }
};

render();