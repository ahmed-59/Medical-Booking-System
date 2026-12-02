// حالات الحجز: pending / confirmed / cancelled / completed
const LABELS = { pending: ["في الانتظار", "warning"], confirmed: ["مؤكد", "success"], cancelled: ["ملغي", "secondary"], completed: ["تم", "primary"] };
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function render() {
  const me = Auth.current();
  const rows = DB.all("appointments").filter(a => a.patientId === me.id)
    .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const box = document.getElementById("list");
  if (!rows.length) {
    box.innerHTML = `<div class="alert alert-info">لسه معندكش حجوزات. <a href="doctors.html">احجز موعد</a></div>`;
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
  box.querySelectorAll("button[data-id]").forEach(b => b.onclick = () => {
    if (confirm("متأكد إنك عايز تلغي الحجز؟")) { DB.update("appointments", b.dataset.id, { status: "cancelled" }); render(); }
  });
}
render();
