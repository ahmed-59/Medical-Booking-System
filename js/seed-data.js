// بيانات افتراضية - بتتحمل أول مرة بس لو LocalStorage فاضي

// بيولّد مواعيد لعدد أيام قدام من النهارده (من غير الجمعة)
function makeSchedule(times, days = 14) {
  const out = [];
  for (let i = 0; i < days; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    if (d.getDay() === 5) continue; // الجمعة إجازة
    out.push({ date: d.toLocaleDateString("en-CA"), times: [...times] });
  }
  return out;
}
// تاريخ بعد عدد أيام من النهارده (سالب = فات)
function dayOffset(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toLocaleDateString("en-CA");
}

const SEED = {
  specialties: [
    { id: 1, name: "قلب وأوعية دموية", icon: "bi-heart-pulse" },
    { id: 2, name: "أسنان", icon: "bi-emoji-smile" },
    { id: 3, name: "جلدية", icon: "bi-droplet" },
    { id: 4, name: "أطفال", icon: "bi-balloon" }
  ],
  doctors: [
    { id: 1, name: "د. أحمد سمير", specialtyId: 1, price: 400, bio: "استشاري قلب بخبرة 15 سنة.", services: ["كشف", "رسم قلب", "متابعة"], image: "../images/doc-two.webp", schedule: makeSchedule(["10:00", "11:00", "12:00", "13:00"]) },
    { id: 2, name: "د. منى حسن", specialtyId: 2, price: 300, bio: "تجميل وزراعة الأسنان.", services: ["كشف", "تنظيف", "حشو"], image: "../images/doc-four.webp", schedule: makeSchedule(["14:00", "15:00", "16:00", "17:00"]) },
    { id: 3, name: "د. كريم عادل", specialtyId: 3, price: 250, bio: "أمراض جلدية وليزر.", services: ["كشف", "جلسة ليزر"], image: "../images/doc-two.webp", schedule: makeSchedule(["12:00", "13:00", "18:00", "19:00"]) },
    { id: 4, name: "د. هالة فؤاد", specialtyId: 4, price: 200, bio: "طب الأطفال وحديثي الولادة.", services: ["كشف", "تطعيمات"], image: "../images/doc-three.webp", schedule: makeSchedule(["09:00", "10:00", "11:00", "16:00"]) }
  ],
  users: [
    { id: 1, name: "المدير", email: "admin@clinic.com", password: "admin123", role: "admin" },
    { id: 2, name: "د. أحمد سمير", email: "doctor@clinic.com", password: "doctor123", role: "doctor", doctorId: 1 },
    { id: 3, name: "مريض تجريبي", email: "patient@clinic.com", password: "patient123", role: "patient" }
  ],
  appointments: [
    { id: 1, doctorId: 1, patientId: 3, patientName: "مريض تجريبي", phone: "01000000001", service: "كشف", date: dayOffset(1), time: "10:00", status: "pending" },
    { id: 2, doctorId: 2, patientId: 3, patientName: "مريض تجريبي", phone: "01000000001", service: "تنظيف", date: dayOffset(1), time: "14:00", status: "confirmed" },
    { id: 3, doctorId: 1, patientId: 3, patientName: "مريض تجريبي", phone: "01000000001", service: "متابعة", date: dayOffset(-5), time: "11:00", status: "completed" }
  ]
};