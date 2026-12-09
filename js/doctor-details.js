document.addEventListener("DOMContentLoaded", () => {
    let doctorAlert = document.getElementById("doctor-alert");
    let doctorContent = document.getElementById("doctor-content");

    let doctorId = new URLSearchParams(window.location.search).get("id");

    let doctors = DB.all("doctors");
    let specialties = DB.all("specialties");
    let appointments = DB.all("appointments");

    let doctor = doctors.find(doc => doc.id === Number(doctorId));
    if (!doctor) {
        doctorContent.classList.add("d-none");
        doctorAlert.className = "alert alert-danger";
        doctorAlert.textContent = "عذراً، الطبيب غير موجود.";
        return;
    }
    doctorContent.classList.remove("d-none");
    let specialty = specialties.find(
        item => item.id === doctor.specialtyId
    );
    let doctorName = document.getElementById("doctor-name");
    let doctorSpecialist = document.getElementById("doctor-specialty");
    let doctorPrice = document.getElementById("doctor-price");
    let doctorBio = document.getElementById("doctor-bio");
    let doctorImage = document.getElementById("doctor-image");
    let servicesContainer = document.getElementById("doctor-services");
    let scheduleContainer = document.getElementById("doctor-schedule");

    doctorName.textContent = doctor.name;

    doctorSpecialist.textContent = specialty ? specialty.name : "غير محدد";


    doctorPrice.textContent = doctor.price + " جنيه";


    doctorBio.textContent = doctor.bio;

    doctorImage.src = doctor.image ? doctor.image : "../images/default-doctor.jpg";





    servicesContainer.innerHTML = "";

    for (const service of doctor.services) {
        let serviceItem = document.createElement("li");
        serviceItem.textContent = service;
        servicesContainer.appendChild(serviceItem);
    }

    scheduleContainer.innerHTML = "";

    if (doctor.schedule.length === 0) {
        scheduleContainer.textContent = "لا توجد مواعيد متاحة حالياً.";
    } else {
        for (const day of doctor.schedule) {
            let availableTimes = [];

            for (const time of day.times) {
                let isBooked = appointments.some(appointment =>
                    appointment.doctorId === doctor.id &&
                    appointment.date === day.date &&
                    appointment.time === time &&
                    ["pending", "confirmed"].includes(appointment.status)
                );

                if (!isBooked) {
                    availableTimes.push(time);
                }
            }

            if (availableTimes.length > 0) {
                let dayContainer = document.createElement("div");

                let dateTitle = document.createElement("h6");
                dateTitle.textContent = day.date;

                let timesText = document.createElement("p");
                timesText.textContent = availableTimes.join(" - ");

                dayContainer.appendChild(dateTitle);
                dayContainer.appendChild(timesText);

                scheduleContainer.appendChild(dayContainer);
            }
        }

        if (scheduleContainer.innerHTML === "") {
            scheduleContainer.textContent = "لا توجد مواعيد متاحة حالياً.";
        }
    }

    let bookingLink = document.getElementById("booking-link");
    bookingLink.href = `booking.html?doctorId=${doctor.id}`;
    
});