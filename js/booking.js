
Auth.require("patient");

let doctors = DB.all("doctors");
let appointments = DB.all("appointments");

let chooseDoctor = document.getElementById("select-doctor");
let chooseService = document.getElementById("select-service");
let chooseDate = document.getElementById("date-input");
let chooseTime = document.getElementById("time-select");
let patientNameInput = document.getElementById("patient-name");
let patientPhoneInput = document.getElementById("patient-phone");

let bookingForm = document.getElementById("booking-form");
let bookingAlert = document.getElementById("booking-alert");

let today = new Date().toLocaleDateString("en-CA");
chooseDate.min = today;


function showMessage(type, message) {
    let icon = type === "success"
        ? "bi-check-circle"
        : "bi-exclamation-triangle";

    bookingAlert.innerHTML = `
        <div class="alert alert-${type} d-flex align-items-center" role="alert">
            <i class="bi ${icon} ms-2"></i>
            <div>${message}</div>
        </div>
    `;

    bookingAlert.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


function clearMessage() {
    bookingAlert.innerHTML = "";
}


function clearInvalid(element) {
    element.classList.remove("is-invalid");
}


function setInvalid(element, message) {
    element.classList.add("is-invalid");

    if (element.nextElementSibling) {
        element.nextElementSibling.textContent = message;
    }
}


bookingForm.addEventListener("input", function (e) {
    clearInvalid(e.target);
});

bookingForm.addEventListener("change", function (e) {
    clearInvalid(e.target);
});


let defaultDoctor = document.createElement("option");
defaultDoctor.value = "";
defaultDoctor.textContent = "اختر الطبيب";
chooseDoctor.appendChild(defaultDoctor);


for (const doctor of doctors) {
    let doctorOption = document.createElement("option");

    doctorOption.value = doctor.id;
    doctorOption.textContent = doctor.name;

    chooseDoctor.appendChild(doctorOption);
}


chooseDoctor.onchange = function () {
    chooseService.innerHTML = "";
    chooseTime.innerHTML = "";
    chooseDate.value = "";

    let defaultService = document.createElement("option");
    defaultService.value = "";
    defaultService.textContent = "اختر الخدمة";

    chooseService.appendChild(defaultService);

    let selectedDoctor = doctors.find(function (doctor) {
        return doctor.id == chooseDoctor.value;
    });

    if (!selectedDoctor) {
        chooseDate.min = today;
        chooseDate.removeAttribute("max");
        return;
    }

    for (const service of selectedDoctor.services) {
        let serviceOption = document.createElement("option");

        serviceOption.value = service;
        serviceOption.textContent = service;

        chooseService.appendChild(serviceOption);
    }

    let availableDates = [];

    for (const day of selectedDoctor.schedule) {
        if (day.date >= today) {
            availableDates.push(day.date);
        }
    }

    availableDates.sort();

    chooseDate.min = availableDates[0] || today;

    if (availableDates.length > 0) {
        chooseDate.max = availableDates[availableDates.length - 1];
    } else {
        chooseDate.removeAttribute("max");
    }
};


chooseService.onchange = function () {
    chooseDate.value = "";
    chooseTime.innerHTML = "";
};


chooseDate.onchange = function () {
    appointments = DB.all("appointments");

    chooseTime.innerHTML = "";

    let defaultTime = document.createElement("option");
    defaultTime.value = "";
    defaultTime.textContent = "اختر الموعد";

    chooseTime.appendChild(defaultTime);

    let selectedDoctor = doctors.find(function (doctor) {
        return doctor.id == chooseDoctor.value;
    });

    if (!selectedDoctor) {
        setInvalid(chooseDoctor, "اختر الطبيب أولاً");
        chooseDate.value = "";
        return;
    }

    if (!chooseService.value) {
        setInvalid(chooseService, "اختر الخدمة أولاً");
        chooseDate.value = "";
        return;
    }

    if (chooseDate.value < today) {
        setInvalid(chooseDate, "لا يمكن الحجز في تاريخ سابق");
        return;
    }

    let selectedDay = selectedDoctor.schedule.find(function (day) {
        return day.date === chooseDate.value;
    });

    if (!selectedDay) {
        setInvalid(chooseDate, "لا توجد مواعيد متاحة في هذا التاريخ");
        return;
    }

    let nowTime = new Date().toTimeString().slice(0, 5);

    let availableTimes = [...selectedDay.times].sort();

    for (const time of availableTimes) {

        if (chooseDate.value === today && time <= nowTime) {
            continue;
        }

        let isBooked = appointments.some(function (appointment) {
            return (
                appointment.doctorId === selectedDoctor.id &&
                appointment.date === chooseDate.value &&
                appointment.time === time &&
                (
                    appointment.status === "pending" ||
                    appointment.status === "confirmed"
                )
            );
        });

        if (!isBooked) {
            let timeOption = document.createElement("option");

            timeOption.value = time;
            timeOption.textContent = time;

            chooseTime.appendChild(timeOption);
        }
    }

    if (chooseTime.options.length === 1) {
        setInvalid(chooseDate, "كل المواعيد في هذا اليوم محجوزة، اختر يوماً آخر");
    }
};


bookingForm.onsubmit = function (e) {
    e.preventDefault();

    clearMessage();

    let invalidInputs = bookingForm.querySelectorAll(".is-invalid");

    for (const input of invalidInputs) {
        clearInvalid(input);
    }

    let doctorId = Number(chooseDoctor.value);
    let service = chooseService.value;
    let date = chooseDate.value;
    let time = chooseTime.value;
    let patientName = patientNameInput.value.trim();
    let patientPhone = patientPhoneInput.value.trim();

    if (!doctorId) {
        setInvalid(chooseDoctor, "اختر الطبيب");
    }

    if (!service) {
        setInvalid(chooseService, "اختر الخدمة");
    }

    if (!date) {
        setInvalid(chooseDate, "اختر التاريخ");
    } else if (date < today) {
        setInvalid(chooseDate, "لا يمكن الحجز في تاريخ سابق");
    }

    if (!time) {
        setInvalid(chooseTime, "اختر الموعد");
    }

    if (patientName.length < 3) {
        setInvalid(patientNameInput, "اكتب الاسم بشكل صحيح");
    }
  else if (!/^[\u0600-\u06FFa-zA-Z\s]+$/.test(patientName)){
    setInvalid(patientNameInput, "يرجي ادخال اسم صحيح") ;
   }
    if (!patientPhone) {
        setInvalid(patientPhoneInput, "اكتب رقم الهاتف");
    } else if (!/^01[0125][0-9]{8}$/.test(patientPhone)) {
        setInvalid(patientPhoneInput, "رقم الهاتف غير صحيح");
    }

    let firstInvalid = bookingForm.querySelector(".is-invalid");

    if (firstInvalid) {
        showMessage("danger", "من فضلك راجع البيانات المطلوبة.");

        firstInvalid.focus();
        return;
    }

    let selectedDoctor = DB.find("doctors", doctorId);

    if (!selectedDoctor) {
        showMessage("danger", "الطبيب غير موجود.");
        return;
    }

    if (!selectedDoctor.services.includes(service)) {
        showMessage("danger", "الخدمة غير متاحة لهذا الطبيب.");
        return;
    }

    let selectedDay = selectedDoctor.schedule.find(function (day) {
        return day.date === date;
    });

    if (!selectedDay) {
        showMessage("danger", "التاريخ المختار غير متاح.");
        return;
    }

    if (!selectedDay.times.includes(time)) {
        showMessage("danger", "الوقت المختار غير متاح.");
        return;
    }

    appointments = DB.all("appointments");

    let isBooked = appointments.some(function (appointment) {
        return (
            appointment.doctorId === doctorId &&
            appointment.date === date &&
            appointment.time === time &&
            (
                appointment.status === "pending" ||
                appointment.status === "confirmed"
            )
        );
    });

    if (isBooked) {
        chooseDate.dispatchEvent(new Event("change"));

        showMessage("warning", "هذا الموعد محجوز بالفعل، اختر موعداً آخر.");
        return;
    }

    let user = Auth.current();

    let newAppointment = {
        doctorId: doctorId,
        patientId: user.id,
        patientName: patientName,
        phone: patientPhone,
        service: service,
        date: date,
        time: time,
        status: "pending"
    };

    DB.add("appointments", newAppointment);

    showMessage(
        "success",
        `تم إرسال طلب الحجز بنجاح. <a href="my-appointments.html" class="alert-link">عرض حجوزاتي</a>`
    );

    bookingForm.reset();

    chooseService.innerHTML = "";
    chooseTime.innerHTML = "";
};


let preDoctorId = new URLSearchParams(window.location.search).get("doctorId");

if (preDoctorId) {
    let doctorExists = DB.find("doctors", preDoctorId);

    if (doctorExists) {
        chooseDoctor.value = preDoctorId;
        chooseDoctor.onchange();
    }
}
