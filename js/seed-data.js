// بيانات افتراضية - بتتحمل أول مرة بس لو LocalStorage فاضي
const SEED = {
  specialties: [
    { id: 1, name: "قلب وأوعية دموية", icon: "bi-heart-pulse" },
    { id: 2, name: "أسنان", icon: "bi-emoji-smile" },
    { id: 3, name: "جلدية", icon: "bi-droplet" },
    { id: 4, name: "أطفال", icon: "bi-balloon" }
  ],
  doctors: [
    { id: 1, name: "د. أحمد سمير", specialtyId: 1, price: 400, bio: "استشاري قلب بخبرة 15 سنة.", services: ["كشف", "رسم قلب", "متابعة"], image: "", schedule: [{ date: "2026-12-05", times: ["10:00", "11:00", "12:00"] }] },
    { id: 2, name: "د. منى حسن", specialtyId: 2, price: 300, bio: "تجميل وزراعة الأسنان.", services: ["كشف", "تنظيف", "حشو"], image: "", schedule: [{ date: "2026-12-05", times: ["14:00", "15:00"] }] },
    { id: 3, name: "د. كريم عادل", specialtyId: 3, price: 250, bio: "أمراض جلدية وليزر.", services: ["كشف", "جلسة ليزر"], image: "", schedule: [] },
    { id: 4, name: "د. هالة فؤاد", specialtyId: 4, price: 200, bio: "طب الأطفال وحديثي الولادة.", services: ["كشف", "تطعيمات"], image: "", schedule: [] }
  ],
  users: [
    { id: 1, name: "المدير", email: "admin@clinic.com", password: "admin123", role: "admin" },
    { id: 2, name: "د. أحمد سمير", email: "doctor@clinic.com", password: "doctor123", role: "doctor", doctorId: 1 },
    { id: 3, name: "مريض تجريبي", email: "patient@clinic.com", password: "patient123", role: "patient" }
  ],
  appointments: [
  { id: 1, doctorId: 1, patientId: 3, patientName: "مريض تجريبي", phone: "01000000001", service: "كشف", date: "2026-12-05", time: "10:00", status: "pending" },
  { id: 2, doctorId: 2, patientId: 3, patientName: "مريض تجريبي", phone: "01000000001", service: "تنظيف", date: "2026-12-05", time: "14:00", status: "confirmed" },
  { id: 3, doctorId: 1, patientId: 3, patientName: "مريض تجريبي", phone: "01000000001", service: "متابعة", date: "2026-11-20", time: "11:00", status: "completed" }
 ]
};
