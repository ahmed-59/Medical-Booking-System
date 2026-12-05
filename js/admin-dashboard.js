Auth.require("admin");

document.addEventListener("DOMContentLoaded", function () {
    loadStatistics();
    renderDoctorsChart();
    renderBookingsChart();
    renderRecentBookings();
});

function loadStatistics() {
    const doctors = DB.all("doctors");
    const specialties = DB.all("specialties");
    const appointments = DB.all("appointments");

    document.getElementById("total-doctors").textContent = doctors.length;
    document.getElementById("total-specialties").textContent = specialties.length;
    document.getElementById("total-bookings").textContent = appointments.length;

    let totalRevenue = 0;
    for (let i = 0; i < appointments.length; i++) {
        const app = appointments[i];
        if (app.status === "confirmed" || app.status === "completed") {
            const doctor = DB.find("doctors", app.doctorId);
            if (doctor) {
                totalRevenue = totalRevenue + Number(doctor.price);
            }
        }
    }

    document.getElementById("total-revenue").textContent = totalRevenue + " ج.م";
}

function renderDoctorsChart() {
    const specialties = DB.all("specialties");
    const doctors = DB.all("doctors");

    const labels = [];
    const counts = [];

    for (let i = 0; i < specialties.length; i++) {
        const spec = specialties[i];
        labels.push(spec.name);

        let count = 0;
        for (let j = 0; j < doctors.length; j++) {
            if (Number(doctors[j].specialtyId) === Number(spec.id)) {
                count++;
            }
        }
        counts.push(count);
    }

    const ctx = document.getElementById("doctorsBySpecialtyChart").getContext("2d");
    new Chart(ctx, {
        type: "bar",
        data: {
            labels: labels,
            datasets: [
                {
                    label: "عدد الأطباء",
                    data: counts,
                    backgroundColor: "#0d6efd",
                    borderRadius: 8,
                    barThickness: 35,
                    color: "#ad5231"
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1,
                        color: "#ffffff",
                        font: { size: 15 }

                    }
                },
                x: {
                    ticks: {
                        color: "#ffffff",
                        font: { size: 15 }
                    }
                }
            }
        }
    });
}

function renderBookingsChart() {
    const appointments = DB.all("appointments");

    let pendingCount = 0;
    let confirmedCount = 0;
    let completedCount = 0;
    let cancelledCount = 0;

    for (let i = 0; i < appointments.length; i++) {
        const status = appointments[i].status;
        if (status === "pending") {
            pendingCount++;
        } else if (status === "confirmed") {
            confirmedCount++;
        } else if (status === "completed") {
            completedCount++;
        } else if (status === "cancelled") {
            cancelledCount++;
        }
    }

    const ctx = document.getElementById("bookingsStatusChart").getContext("2d");
    new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: ["قيد الانتظار", "مؤكد", "مكتمل", "ملغي"],
            datasets: [
                {
                    data: [pendingCount, confirmedCount, completedCount, cancelledCount],
                    backgroundColor: ["#ffc107", "#0d6efd", "#198754", "#dc3545"],
                    borderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: "bottom",
                    labels: {
                        color: "#ffffff", 
                        font: { size: 15 }
                    }
                }
            }
        }
    });
}

function renderRecentBookings() {
    const appointments = DB.all("appointments");
    const tbody = document.getElementById("recent-bookings-body");
    tbody.innerHTML = "";

    if (appointments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-muted">لا توجد حجوزات حتى الآن</td></tr>';
        return;
    }

    const recent = appointments.slice().reverse().slice(0, 5);

    for (let i = 0; i < recent.length; i++) {
        const app = recent[i];
        const doctor = DB.find("doctors", app.doctorId);
        const doctorName = doctor ? doctor.name : "طبيب محذوف";

        const row = document.createElement("tr");
        row.innerHTML =
            "<td>" + app.id + "</td>" +
            "<td class='fw-semibold'>" + app.patientName + "</td>" +
            "<td>" + doctorName + "</td>" +
            "<td>" + app.service + "</td>" +
            "<td>" + app.date + " <span class='text-muted small'>(" + app.time + ")</span></td>" +
            "<td>" + getStatusBadge(app.status) + "</td>";

        tbody.appendChild(row);
    }
}

function getStatusBadge(status) {
    if (status === "pending") {
        return '<span class="badge bg-warning text-dark">قيد الانتظار</span>';
    }
    if (status === "confirmed") {
        return '<span class="badge bg-primary">مؤكد</span>';
    }
    if (status === "completed") {
        return '<span class="badge bg-success">مكتمل</span>';
    }
    if (status === "cancelled") {
        return '<span class="badge bg-danger">ملغي</span>';
    }
    return '<span class="badge bg-secondary">' + status + '</span>';
}