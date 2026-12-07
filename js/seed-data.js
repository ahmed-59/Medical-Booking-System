// بيانات افتراضية - بتتحمل أول مرة، ولما SEED_VERSION يتغير بتتحدّث الدكاترة والتخصصات
const SEED_VERSION = 3; // زوّدها 1 كل ما تعدّل في الدكاترة أو التخصصات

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
// صور بورتريه من randomuser.me (رجال: men / سيدات: women)
const IMG = "https://randomuser.me/api/portraits/";

const SEED = {
  specialties: [
    { id: 1, name: "قلب وأوعية دموية", icon: "bi-heart-pulse" },
    { id: 2, name: "أسنان", icon: "bi-emoji-smile" },
    { id: 3, name: "جلدية", icon: "bi-droplet" },
    { id: 4, name: "أطفال", icon: "bi-balloon" },
    { id: 5, name: "عيون", icon: "bi-eye" },
    { id: 6, name: "عظام", icon: "bi-bandaid" },
    { id: 7, name: "مخ وأعصاب", icon: "bi-activity" },
    { id: 8, name: "باطنة", icon: "bi-capsule" }
  ],
  doctors: [
    { id: 1, name: "د. أحمد سمير", specialtyId: 1, price: 400, bio: "استشاري قلب بخبرة 15 سنة.", services: ["كشف", "رسم قلب", "متابعة"], image: IMG + "men/32.jpg", schedule: makeSchedule(["10:00", "11:00", "12:00", "13:00"]) },
    { id: 2, name: "د. منى حسن", specialtyId: 2, price: 300, bio: "تجميل وزراعة الأسنان.", services: ["كشف", "تنظيف", "حشو"], image: IMG + "women/44.jpg", schedule: makeSchedule(["14:00", "15:00", "16:00", "17:00"]) },
    { id: 3, name: "د. كريم عادل", specialtyId: 3, price: 250, bio: "أمراض جلدية وليزر.", services: ["كشف", "جلسة ليزر"], image: IMG + "men/43.jpg", schedule: makeSchedule(["12:00", "13:00", "18:00", "19:00"]) },
    { id: 4, name: "د. هالة فؤاد", specialtyId: 4, price: 200, bio: "طب الأطفال وحديثي الولادة.", services: ["كشف", "تطعيمات"], image: IMG + "women/65.jpg", schedule: makeSchedule(["09:00", "10:00", "11:00", "16:00"]) },
    { id: 5, name: "د. ياسر مصطفى", specialtyId: 5, price: 350, bio: "جراحة العيون وتصحيح النظر بالليزر.", services: ["كشف", "قياس نظر", "ليزك"], image: IMG + "men/45.jpg", schedule: makeSchedule(["11:00", "12:00", "13:00", "17:00"]) },
    { id: 6, name: "د. سارة إبراهيم", specialtyId: 3, price: 280, bio: "علاج حب الشباب والتصبغات.", services: ["كشف", "تقشير", "ميزوثيرابي"], image: IMG + "women/68.jpg", schedule: makeSchedule(["15:00", "16:00", "17:00", "18:00"]) },
    { id: 7, name: "د. محمود فتحي", specialtyId: 6, price: 450, bio: "استشاري جراحة العظام والمفاصل.", services: ["كشف", "أشعة", "علاج طبيعي"], image: IMG + "men/61.jpg", schedule: makeSchedule(["10:00", "11:00", "14:00", "15:00"]) },
    { id: 8, name: "د. نهى عبد الله", specialtyId: 4, price: 220, bio: "أمراض الأطفال والحساسية.", services: ["كشف", "تطعيمات", "متابعة نمو"], image: IMG + "women/63.jpg", schedule: makeSchedule(["09:00", "10:00", "12:00", "13:00"]) },
    { id: 9, name: "د. عمر خالد", specialtyId: 7, price: 500, bio: "استشاري مخ وأعصاب وعلاج الصداع.", services: ["كشف", "رسم مخ", "متابعة"], image: IMG + "men/64.jpg", schedule: makeSchedule(["13:00", "14:00", "15:00", "16:00"]) },
    { id: 10, name: "د. ريم صلاح", specialtyId: 8, price: 260, bio: "باطنة وسكر وغدد صماء.", services: ["كشف", "متابعة سكر", "تحاليل"], image: IMG + "women/79.jpg", schedule: makeSchedule(["10:00", "11:00", "12:00", "18:00"]) },
    { id: 11, name: "د. طارق منصور", specialtyId: 2, price: 320, bio: "تقويم وجراحة الفم والأسنان.", services: ["كشف", "تقويم", "خلع"], image: IMG + "men/81.jpg", schedule: makeSchedule(["16:00", "17:00", "18:00", "19:00"]) },
    { id: 12, name: "د. دينا سعيد", specialtyId: 5, price: 300, bio: "طب وجراحة العيون للأطفال والكبار.", services: ["كشف", "قياس نظر", "فحص قاع العين"], image: IMG + "women/26.jpg", schedule: makeSchedule(["09:00", "10:00", "14:00", "15:00"]) },
    { id: 13, name: "د. هبة رشدي", specialtyId: 1, price: 380, bio: "أمراض القلب وقسطرة تشخيصية.", services: ["كشف", "رسم قلب", "إيكو"], image: IMG + "women/48.jpg", schedule: makeSchedule(["12:00", "13:00", "16:00", "17:00"]) },
    { id: 14, name: "د. وليد جمال", specialtyId: 6, price: 400, bio: "إصابات الملاعب وعلاج الغضاريف.", services: ["كشف", "أشعة", "حقن موضعي"], image: IMG + "men/97.jpg", schedule: makeSchedule(["09:00", "10:00", "17:00", "18:00"]) },
    { id: 15, name: "د. ليلى حمدي", specialtyId: 7, price: 450, bio: "علاج الصرع والأمراض العصبية.", services: ["كشف", "رسم مخ", "متابعة"], image: IMG + "women/82.jpg", schedule: makeSchedule(["11:00", "12:00", "15:00", "16:00"]) },
    { id: 16, name: "د. شريف نبيل", specialtyId: 8, price: 240, bio: "باطنة وجهاز هضمي وكبد.", services: ["كشف", "منظار", "تحاليل"], image: IMG + "men/90.jpg", schedule: makeSchedule(["14:00", "15:00", "16:00", "19:00"]) }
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