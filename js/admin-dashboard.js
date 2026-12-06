Auth.require("admin");

const STATUS = {
    pending: { label: "قيد الانتظار", badge: "bg-warning text-dark", color: "#f2b134" },
    confirmed: { label: "مؤكد", badge: "bg-primary", color: null },      // اللون من الثيم
    completed: { label: "مكتمل", badge: "bg-success", color: "#198754" },
    cancelled: { label: "ملغي", badge: "bg-danger", color: "#dc3545" }
};

let doctorsChart = null;
let statusChart = null;

document.addEventListener("DOMContentLoaded", function () {
    loadStatistics();
    drawCharts();
    renderRecentBookings();

    // لما المستخدم يبدّل Dark/Light يتعاد رسم الرسوم بألوان الثيم الجديد
    new MutationObserver(drawCharts).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-bs-theme"]
    });
});

/* ---------- ألوان حسب الثيم ---------- */
function themeColors() {
    const dark = document.documentElement.getAttribute("data-bs-theme") === "dark";
    const brand = getComputedStyle(document.documentElement).getPropertyValue("--brand").trim() || "#0e7c7b";
    return {
        brand: brand,
        text: dark ? "#e2e8f0" : "#334155",
        grid: dark ? "rgba(255,255,255,0.12)" : "rgba(0,0,0,0.08)"
    };
}

/* ---------- الإحصائيات ---------- */
function loadStatistics() {
    const doctors = DB.all("doctors");
    const specialties = DB.all("specialties");
    const appointments = DB.all("appointments");

    document.getElementById("total-doctors").textContent = doctors.length;
    document.getElementById("total-specialties").textContent = specialties.length;
    document.getElementById("total-bookings").textContent = appointments.length;

    let totalRevenue = 0;
    appointments.forEach(function (app) {
        if (app.status === "confirmed" || app.status === "completed") {
            const doctor = DB.find("doctors", app.doctorId);
            if (doctor) totalRevenue += Number(doctor.price) || 0;
        }
    });
    document.getElementById("total-revenue").textContent = totalRevenue.toLocaleString("en-US") + " ج.م";
}

/* ---------- الرسوم البيانية ---------- */
function drawCharts() {
    const c = themeColors();
    Chart.defaults.font.family = "Cairo, sans-serif";
    Chart.defaults.font.size = 13;
    Chart.defaults.color = c.text;

    if (doctorsChart) doctorsChart.destroy();
    if (statusChart) statusChart.destroy();
    doctorsChart = renderDoctorsChart(c);
    statusChart = renderBookingsChart(c);
}

function renderDoctorsChart(c) {
    const specialties = DB.all("specialties");
    const doctors = DB.all("doctors");

    const labels = specialties.map(function (s) { return s.name; });
    const counts = specialties.map(function (s) {
        return doctors.filter(function (d) { return Number(d.specialtyId) === Number(s.id); }).length;
    });

    const ctx = document.getElementById("doctorsBySpecialtyChart").getContext("2d");
    return new Chart(ctx, {
        type: "bar",
        plugins: [ChartDataLabels],
        data: {
            labels: labels,
            datasets: [{
                label: "عدد الأطباء",
                data: counts,
                backgroundColor: c.brand,
                borderRadius: 8,
                barThickness: 35
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            layout: {
                padding: { top: 28 }
            },
            plugins: {
                legend: { display: false },
                datalabels: {
                    anchor: "end",
                    align: "top",
                    color: c.text,
                    font: { size: 13, weight: "bold" },
                    formatter: function (value, context) {
                        if (value === 0) return "";
                        const allData = context.dataset.data;
                        let total = 0;
                        for (let i = 0; i < allData.length; i++) {
                            total += allData[i];
                        }
                        const percent = Math.round((value / total) * 100);
                        return value + " (" + percent + "%)";
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { color: c.text }
                },
                y: {
                    beginAtZero: true,
                    grid: { color: c.grid },
                    ticks: { stepSize: 1, color: c.text }
                }
            }
        }
    });
}

function renderBookingsChart(c) {
    const appointments = DB.all("appointments");
    const keys = ["pending", "confirmed", "completed", "cancelled"];
    const counts = keys.map(function (k) {
        return appointments.filter(function (a) { return a.status === k; }).length;
    });

    const ctx = document.getElementById("bookingsStatusChart").getContext("2d");
    return new Chart(ctx, {
        type: "doughnut",
        plugins: [ChartDataLabels],
        data: {
            labels: keys.map(function (k) { return STATUS[k].label; }),
            datasets: [{
                data: counts,
                backgroundColor: keys.map(function (k) { return STATUS[k].color || c.brand; }),
                borderWidth: 2,
                borderColor: document.documentElement.getAttribute("data-bs-theme") === "dark" ? "#212529" : "#ffffff"
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: "bottom", labels: { color: c.text, font: { size: 14 } } },
                datalabels: {
                    color: "#ffffff",
                    font: { size: 13, weight: "bold" },
                    textAlign: "center",
                    formatter: function (value, context) {
                        if (value === 0) return "";
                        const allData = context.dataset.data;
                        let total = 0;
                        for (let i = 0; i < allData.length; i++) {
                            total += allData[i];
                        }
                        const percent = Math.round((value / total) * 100);
                        return value + "\n" + percent + "%";
                    }
                }
            }
        }
    });
}

/* ---------- أحدث الحجوزات ---------- */
function renderRecentBookings() {
    const appointments = DB.all("appointments");
    const tbody = document.getElementById("recent-bookings-body");

    if (appointments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-muted">لا توجد حجوزات حتى الآن</td></tr>';
        return;
    }

    const recent = appointments.slice().sort(function (a, b) { return b.id - a.id; }).slice(0, 5);

    tbody.innerHTML = recent.map(function (app) {
        const doctor = DB.find("doctors", app.doctorId);
        return "<tr>" +
            "<td>" + app.id + "</td>" +
            "<td class='fw-semibold'>" + app.patientName + "</td>" +
            "<td>" + (doctor ? doctor.name : "طبيب محذوف") + "</td>" +
            "<td>" + app.service + "</td>" +
            "<td>" + app.date + " <span class='text-muted small'>(" + app.time + ")</span></td>" +
            "<td>" + getStatusBadge(app.status) + "</td>" +
            "</tr>";
    }).join("");
}

function getStatusBadge(status) {
    const s = STATUS[status];
    if (!s) return '<span class="badge bg-secondary">' + escapeHtml(status) + "</span>";
    return '<span class="badge ' + s.badge + '">' + s.label + "</span>";
}