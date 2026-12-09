Auth.require("doctor");

const currentUser = Auth.current();
if (currentUser && currentUser.doctorId != null) {
    const doctorId = Number(currentUser.doctorId);
    const activeStatuses = ["pending", "confirmed"];
    const statusLabels = {
        pending: ["في الانتظار", "warning"],
        confirmed: ["مؤكد", "success"],
        cancelled: ["ملغي", "secondary"],
        completed: ["مكتمل", "primary"]
    };
    const rejectModal = new bootstrap.Modal(document.getElementById("rejectModal"));
    let rejectAppointmentId = null;

    function todayString() {
        const now = new Date();
        return [
            now.getFullYear(),
            String(now.getMonth() + 1).padStart(2, "0"),
            String(now.getDate()).padStart(2, "0")
        ].join("-");
    }

    function doctorAppointments() {
        return DB.all("appointments").filter(appointment => Number(appointment.doctorId) === doctorId);
    }

    function getDoctor() {
        return DB.find("doctors", doctorId);
    }

    function showFeedback(type, message) {
        const feedback = document.getElementById("dashboardFeedback");
        feedback.innerHTML = `
            <div class="alert alert-${type} alert-dismissible fade show" role="alert">
                ${escapeHtml(message)}
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="إغلاق"></button>
            </div>`;
        feedback.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }

    function statusBadge(status) {
        const [label, color] = statusLabels[status] || [String(status || "غير معروف"), "light"];
        return `<span class="badge text-bg-${color}">${escapeHtml(label)}</span>`;
    }

    function appointmentMarkup(appointment, showDate) {
        const actions = appointment.status === "pending"
            ? `<div class="appointment-actions d-flex flex-wrap gap-2 mt-3">
                <button type="button" class="btn btn-sm btn-success" data-action="accept" data-id="${escapeHtml(appointment.id)}">
                    <i class="bi bi-check-lg ms-1"></i>قبول
                </button>
                <button type="button" class="btn btn-sm btn-outline-danger" data-action="reject" data-id="${escapeHtml(appointment.id)}">
                    <i class="bi bi-x-lg ms-1"></i>رفض
                </button>
            </div>`
            : "";

        return `<article class="dashboard-appointment" data-status="${escapeHtml(appointment.status)}">
            <div class="d-flex flex-wrap justify-content-between align-items-start gap-2">
                <div>
                    <h3 class="h6 fw-bold mb-1">${escapeHtml(appointment.patientName || "مريض")}</h3>
                    <div class="small text-muted">
                        ${showDate ? `<span class="ms-2"><i class="bi bi-calendar3 ms-1"></i>${escapeHtml(appointment.date)}</span>` : ""}
                        <span><i class="bi bi-clock ms-1"></i>${escapeHtml(appointment.time || "-")}</span>
                    </div>
                    <div class="small mt-2">الخدمة: ${escapeHtml(appointment.service || "-")}</div>
                    ${appointment.phone ? `<a class="small link-secondary text-decoration-none" href="tel:${escapeHtml(appointment.phone)}">${escapeHtml(appointment.phone)}</a>` : ""}
                </div>
                ${statusBadge(appointment.status)}
            </div>
            ${actions}
        </article>`;
    }

    function renderAppointments() {
        const today = todayString();
        const upcoming = doctorAppointments()
            .filter(appointment => appointment.date >= today)
            .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
        const todayAppointments = upcoming.filter(appointment => appointment.date === today);
        const futureAppointments = upcoming.filter(appointment => appointment.date > today);

        document.getElementById("todayAppointments").innerHTML =
            todayAppointments.map(appointment => appointmentMarkup(appointment, false)).join("");
        document.getElementById("upcomingAppointments").innerHTML =
            futureAppointments.map(appointment => appointmentMarkup(appointment, true)).join("");
        document.getElementById("todayEmpty").classList.toggle("d-none", todayAppointments.length > 0);
        document.getElementById("upcomingEmpty").classList.toggle("d-none", futureAppointments.length > 0);
    }

    function patientRows() {
        const patients = new Map();
        doctorAppointments().forEach(appointment => {
            const key = appointment.patientId != null
                ? `id:${appointment.patientId}`
                : `contact:${appointment.phone || ""}:${appointment.patientName || ""}`;
            const existing = patients.get(key) || {
                name: appointment.patientName || "مريض",
                phone: appointment.phone || "",
                count: 0,
                lastDate: ""
            };
            existing.count += 1;
            if (`${appointment.date}${appointment.time}` > `${existing.lastDate}${existing.lastTime || ""}`) {
                existing.lastDate = appointment.date || "";
                existing.lastTime = appointment.time || "";
            }
            if (!existing.phone && appointment.phone) existing.phone = appointment.phone;
            patients.set(key, existing);
        });
        return Array.from(patients.values()).sort((a, b) =>
            `${b.lastDate}${b.lastTime || ""}`.localeCompare(`${a.lastDate}${a.lastTime || ""}`));
    }

    function renderPatients() {
        const query = document.getElementById("patientSearch").value.trim().toLocaleLowerCase();
        const rows = patientRows().filter(patient =>
            !query ||
            String(patient.name).toLocaleLowerCase().includes(query) ||
            String(patient.phone).toLocaleLowerCase().includes(query));

        document.getElementById("patientsTable").innerHTML = rows.map(patient => `
            <tr>
                <td class="fw-semibold">${escapeHtml(patient.name)}</td>
                <td>${patient.phone
                    ? `<a class="link-secondary text-decoration-none" href="tel:${escapeHtml(patient.phone)}">${escapeHtml(patient.phone)}</a>`
                    : "-"}</td>
                <td>${escapeHtml(patient.count)}</td>
                <td>${escapeHtml(patient.lastDate || "-")}</td>
            </tr>`).join("");
        document.getElementById("patientsEmpty").classList.toggle("d-none", rows.length > 0);
    }

    function hasActiveBooking(date, time) {
        return doctorAppointments().some(appointment =>
            appointment.date === date &&
            appointment.time === time &&
            activeStatuses.includes(appointment.status));
    }

    function renderSchedule() {
        const doctor = getDoctor();
        const schedule = doctor && Array.isArray(doctor.schedule) ? doctor.schedule : [];
        const days = schedule
            .filter(day => day && typeof day.date === "string" && Array.isArray(day.times) && day.times.length)
            .slice()
            .sort((a, b) => a.date.localeCompare(b.date));
        const scheduleList = document.getElementById("scheduleList");

        scheduleList.innerHTML = days.map(day => `
            <div class="schedule-day">
                <h3 class="h6 fw-bold mb-2">${escapeHtml(day.date)}</h3>
                <div>${day.times.slice().sort().map(time => {
                    const booked = hasActiveBooking(day.date, time);
                    return `<span class="schedule-slot${booked ? " is-booked" : ""}">
                        <span>${escapeHtml(time)}</span>
                        ${booked
                            ? `<span class="badge text-bg-success">محجوز</span>`
                            : `<button type="button" class="btn btn-sm btn-outline-danger py-0 px-1"
                                data-action="remove-slot" data-date="${escapeHtml(day.date)}"
                                data-time="${escapeHtml(time)}" aria-label="حذف الموعد ${escapeHtml(day.date)} ${escapeHtml(time)}">
                                <i class="bi bi-trash"></i>
                            </button>`}
                    </span>`;
                }).join("")}</div>
            </div>`).join("");
        document.getElementById("scheduleEmpty").classList.toggle("d-none", days.length > 0);
    }

    function render() {
        renderAppointments();
        renderPatients();
        renderSchedule();
    }

    function updateAppointmentStatus(id, status) {
        const appointment = doctorAppointments().find(item => String(item.id) === String(id));
        if (!appointment || appointment.status !== "pending" || !["confirmed", "cancelled"].includes(status)) {
            showFeedback("warning", "تعذر تحديث الحجز؛ ربما تغيرت حالته بالفعل.");
            render();
            return;
        }

        DB.update("appointments", appointment.id, { status });
        const saved = doctorAppointments().find(item => String(item.id) === String(appointment.id));
        if (!saved || saved.status !== status) {
            showFeedback("danger", "لم يتم حفظ التغيير. حاول مرة أخرى.");
            render();
            return;
        }

        render();
        const label = statusLabels[status][0];
        showFeedback("success", `تم ${status === "confirmed" ? "قبول" : "رفض"} حجز ${appointment.patientName || "المريض"}، والحالة الآن: ${label}.`);
    }

    function openRejectModal(id) {
        const appointment = doctorAppointments().find(item =>
            String(item.id) === String(id) && item.status === "pending");
        if (!appointment) {
            showFeedback("warning", "هذا الحجز لم يعد في حالة الانتظار.");
            render();
            return;
        }
        rejectAppointmentId = appointment.id;
        document.getElementById("rejectModalBody").textContent =
            `هل تريد رفض حجز ${appointment.patientName || "المريض"} بتاريخ ${appointment.date} الساعة ${appointment.time}؟`;
        rejectModal.show();
    }

    function removeSlot(date, time) {
        const doctor = getDoctor();
        if (!doctor || !Array.isArray(doctor.schedule)) {
            showFeedback("danger", "تعذر العثور على جدول الطبيب.");
            return;
        }
        if (hasActiveBooking(date, time)) {
            showFeedback("warning", "لا يمكن حذف هذه الساعة لوجود حجز في الانتظار أو مؤكد عليها.");
            render();
            return;
        }

        const schedule = doctor.schedule
            .map(day => day.date === date
                ? { ...day, times: (Array.isArray(day.times) ? day.times : []).filter(item => item !== time) }
                : day)
            .filter(day => Array.isArray(day.times) && day.times.length > 0);
        DB.update("doctors", doctorId, { schedule });

        const savedDoctor = getDoctor();
        const stillExists = savedDoctor && savedDoctor.schedule.some(day =>
            day.date === date && day.times.includes(time));
        if (stillExists) {
            showFeedback("danger", "لم يتم حذف الموعد. حاول مرة أخرى.");
            return;
        }
        renderSchedule();
        showFeedback("success", `تم حذف الموعد ${date} الساعة ${time}.`);
    }

    document.getElementById("todayAppointments").addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");
        if (!button) return;
        if (button.dataset.action === "accept") updateAppointmentStatus(button.dataset.id, "confirmed");
        if (button.dataset.action === "reject") openRejectModal(button.dataset.id);
    });

    document.getElementById("upcomingAppointments").addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");
        if (!button) return;
        if (button.dataset.action === "accept") updateAppointmentStatus(button.dataset.id, "confirmed");
        if (button.dataset.action === "reject") openRejectModal(button.dataset.id);
    });

    document.getElementById("confirmReject").addEventListener("click", () => {
        if (rejectAppointmentId == null) return;
        const id = rejectAppointmentId;
        rejectAppointmentId = null;
        rejectModal.hide();
        updateAppointmentStatus(id, "cancelled");
    });

    document.getElementById("patientSearch").addEventListener("input", renderPatients);

    document.getElementById("addSlotForm").addEventListener("submit", event => {
        event.preventDefault();
        const date = document.getElementById("slotDate").value;
        const time = document.getElementById("slotTime").value;
        if (!date || !time || date < todayString()) {
            showFeedback("warning", "اختر تاريخًا من اليوم أو بعده وساعة صحيحة.");
            return;
        }
        if (date === todayString() && time <= new Date().toTimeString().slice(0, 5)) {
            showFeedback("warning", "لا يمكن إضافة ساعة مضت في جدول اليوم.");
            return;
        }

        const doctor = getDoctor();
        if (!doctor) {
            showFeedback("danger", "تعذر العثور على جدول الطبيب.");
            return;
        }
        const schedule = Array.isArray(doctor.schedule) ? doctor.schedule.map(day => ({
            ...day,
            times: Array.isArray(day.times) ? [...day.times] : []
        })) : [];
        let day = schedule.find(item => item.date === date);

        if (day && day.times.includes(time)) {
            showFeedback("warning", "هذا الموعد موجود بالفعل في جدولك.");
            return;
        }
        if (hasActiveBooking(date, time)) {
            showFeedback("warning", "لا يمكن إضافة ساعة عليها حجز نشط بالفعل.");
            return;
        }
        if (!day) {
            day = { date, times: [] };
            schedule.push(day);
        }
        day.times.push(time);
        day.times.sort();
        schedule.sort((a, b) => a.date.localeCompare(b.date));
        DB.update("doctors", doctorId, { schedule });

        const savedDoctor = getDoctor();
        const savedDay = savedDoctor && savedDoctor.schedule.find(item => item.date === date);
        if (!savedDay || !savedDay.times.includes(time)) {
            showFeedback("danger", "لم يتم حفظ الموعد. حاول مرة أخرى.");
            return;
        }
        event.target.reset();
        renderSchedule();
        showFeedback("success", `تمت إضافة الموعد ${date} الساعة ${time}.`);
    });

    document.getElementById("scheduleList").addEventListener("click", event => {
        const button = event.target.closest('button[data-action="remove-slot"]');
        if (button) removeSlot(button.dataset.date, button.dataset.time);
    });

    document.getElementById("slotDate").min = todayString();
    render();
}
