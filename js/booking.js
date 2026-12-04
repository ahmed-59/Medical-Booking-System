

let doctors = DB.all("doctors");


// for (const doc of doctors) {
//      console.log(doc);

// }

let chooseDoctor = document.getElementById("select-doctor");
let chooseService = document.getElementById("select-service");
let chooseDate = document.getElementById("date-input");
let chooseTime = document.getElementById("time-select");
let patientNameInput = document.getElementById("patient-name");
let patientPhoneInput = document.getElementById("patient-phone");

let appointments = DB.all("appointments");

let defaultDoctor = document.createElement("option");
defaultDoctor.value = "";
defaultDoctor.textContent = "اختر الطبيب";
chooseDoctor.appendChild(defaultDoctor);

for (const doc of doctors) {
    let doctorOption = document.createElement("option");

    doctorOption.value = doc.id;
    doctorOption.textContent = doc.name;

    chooseDoctor.appendChild(doctorOption);
}

chooseDoctor.onchange = () => {
    chooseService.innerHTML = "";
    chooseDate.value = "";
    chooseTime.innerHTML = "";

    let defaultService = document.createElement("option");
    defaultService.value = "";
    defaultService.textContent = "اختر الخدمة";
    chooseService.appendChild(defaultService);

    let selectedDoc = doctors.find(
        doc => doc.id == chooseDoctor.value
    );

    if (!selectedDoc) return;

    for (const service of selectedDoc.services) {
        let serviceOption = document.createElement("option");

        serviceOption.value = service;
        serviceOption.textContent = service;

        chooseService.appendChild(serviceOption);
    }
};

chooseService.onchange = () => {
    chooseDate.value = "";
    chooseTime.innerHTML = "";
};

chooseDate.onchange = () => {
    chooseTime.innerHTML = "";

    let defaultTime = document.createElement("option");
    defaultTime.value = "";
    defaultTime.textContent = "اختر الموعد";
    chooseTime.appendChild(defaultTime);

    let selectedDoc = doctors.find(
        doc => doc.id == chooseDoctor.value
    );

    if (!selectedDoc || !chooseService.value) return;

    let selectedDay = selectedDoc.schedule.find(
        day => day.date === chooseDate.value
    );

    if (!selectedDay) {
        alert("لا توجد مواعيد متاحة في هذا التاريخ");
        chooseDate.value = "";
        return;
    }

    for (const time of selectedDay.times) {

        let isBooked = appointments.some(appointment =>
            appointment.doctorId === selectedDoc.id &&
            appointment.date === chooseDate.value &&
            appointment.time === time &&
            ["pending", "confirmed"].includes(appointment.status)
        );

        if (!isBooked) {
            let timeOption = document.createElement("option");

            timeOption.value = time;
            timeOption.textContent = time;

            chooseTime.appendChild(timeOption);
        }
    }

    if (chooseTime.options.length === 1) {
        alert("لا توجد مواعيد متاحة في هذا التاريخ");
    }
}


let bookingFrom = document.getElementById("booking-form");
let bookingAlert = document.getElementById("booking-alert");
let submitButton = document.getElementById("submit-button");

bookingFrom.onsubmit = e => {
    e.preventDefault();
    let docId = Number(chooseDoctor.value);
    let service = chooseService.value;
    let date = chooseDate.value;
    let time = chooseTime.value;
    let patientName = patientNameInput.value.trim();
    let patientPhone = patientPhoneInput.value.trim();

    if (!docId || !service || !date || !time || !patientName || !patientPhone) {
        bookingAlert.innerHTML = `
         <div class="alert alert-danger">
                من فضلك أكمل جميع البيانات.
            </div>
        `
        return;
    }
    if (!/^01[0125][0-9]{8}$/.test(patientPhone)) {
        bookingAlert.innerHTML = `
    <div class="alert alert-danger">
                رقم الهاتف غير صحيح.
            </div>
    `
        return;
    }

    let selectedDoc = DB.find("doctors", docId);
    if (!selectedDoc) return;

    //    let flag  = true ;
    if (!selectedDoc.services.includes(service)) {
        bookingAlert.innerHTML = `
           <div class="alert alert-danger">
                الخدمة المختارة غير متاحة لهذا الطبيب.
            </div>` ;
        return;
    }
    let selectedDay = selectedDoc.schedule.find(day => day.date === date);
    if (!selectedDay) {
        bookingAlert.innerHTML = `
          <div class="alert alert-danger">
                التاريخ المختار غير متاح.
            </div>
        ` ;
        return;

    }

    if (!selectedDay.times.includes(time)) {
        bookingAlert.innerHTML = `
           <div class="alert alert-danger">
                الوقت المختار غير متاح.
            </div>
          ` ;
        return;
    }

    let AllAppointments = DB.all("appointments");
    for (const appointment of AllAppointments) {
        if (appointment.doctorId === docId && appointment.date === date && appointment.time === time) {
            if (appointment.status === "pending" || appointment.status === "confirmed") {
                bookingAlert.innerHTML = `
            <div class="alert alert-danger">
      هذا الموعد محجوز بالفعل، من فضلك اختر وقتاً أو تاريخاً آخر.
    </div>` ;
                return;
            }
        }

    }

    const user = Auth.current();

    const newAppointment = {
        doctorId: docId,
        patientId: user ? user.id : null,
        patientName: patientName,
        phone: patientPhone,
        service: service,
        date: date,
        time: time,
        status: "pending"
    }

    DB.add("appointments", newAppointment);

    bookingAlert.innerHTML = `
    <div class="alert alert-success">
        تم إرسال طلب الحجز بنجاح.
    </div>
`;

    bookingFrom.reset();
    chooseService.innerHTML = "";
    chooseTime.innerHTML = "";
};