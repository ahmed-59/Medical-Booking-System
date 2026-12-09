// المستخدم المسجل مالوش لازمة في صفحة التسجيل
Auth.redirectIfLoggedIn();

/* ---------- Regular Expressions ---------- */
const RE = {
  name: /^[\u0621-\u064Aa-zA-Z]+( [\u0621-\u064Aa-zA-Z]+)*$/,                    // حروف عربي/إنجليزي ومسافات بس
  email: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/,
  password: /^(?=.*[A-Za-z])(?=.*\d)\S{8,}$/                                     // 8+ ومعاها حرف ورقم
};

const f = document.getElementById("f");
const nameEl = document.getElementById("name");
const emailEl = document.getElementById("email");
const pwEl = document.getElementById("pw");
const pw2El = document.getElementById("pw2");

/* ---------- دوال التحقق: بترجع رسالة الخطأ أو "" لو سليم ---------- */
const validators = {
  name(v) {
    v = v.trim().replace(/\s+/g, " ");
    if (!v) return "اكتب اسمك";
    if (v.length < 3) return "الاسم 3 حروف على الأقل";
    if (v.length > 40) return "الاسم 40 حرف على الأكثر";
    if (!RE.name.test(v)) return "الاسم حروف فقط (عربي أو إنجليزي) من غير أرقام أو رموز";
    return "";
  },
  email(v) {
    v = v.trim();
    if (!v) return "اكتب البريد الإلكتروني";
    if (!RE.email.test(v)) return "اكتب بريد إلكتروني صحيح، مثال: name@example.com";
    return "";
  },
  password(v) {
    if (!v) return "اكتب كلمة المرور";
    if (!RE.password.test(v)) return "8 حروف على الأقل، فيها حرف إنجليزي ورقم، وبدون مسافات";
    return "";
  },
  confirm(v) {
    if (!v) return "أكّد كلمة المرور";
    if (v !== pwEl.value) return "كلمتا المرور غير متطابقتين";
    return "";
  }
};

/* ---------- عرض النتيجة على الحقل ---------- */
function show(el, msg) {
  const fb = el.closest(".mb-3").querySelector(".invalid-feedback");
  if (msg) {
    el.classList.add("is-invalid");
    el.classList.remove("is-valid");
    fb.textContent = msg;
  } else {
    el.classList.remove("is-invalid");
    el.classList.add("is-valid");
  }
  return !msg;
}
const check = {
  name: () => show(nameEl, validators.name(nameEl.value)),
  email: () => show(emailEl, validators.email(emailEl.value)),
  password: () => show(pwEl, validators.password(pwEl.value)),
  confirm: () => show(pw2El, validators.confirm(pw2El.value))
};

// منع الأرقام والرموز وقت الكتابة في حقل الاسم
nameEl.addEventListener("input", () => {
  nameEl.value = nameEl.value.replace(/[^\u0621-\u064Aa-zA-Z ]/g, "");
});

// تحقق لحظي: عند الخروج من الحقل، وبعدها مع كل حرف لو كان فيه خطأ
[[nameEl, "name"], [emailEl, "email"], [pwEl, "password"], [pw2El, "confirm"]].forEach(([el, key]) => {
  el.addEventListener("blur", () => { if (el.value) check[key](); });
  el.addEventListener("input", () => {
    if (el.classList.contains("is-invalid") || el.classList.contains("is-valid")) check[key]();
    if (key === "password" && pw2El.value) check.confirm(); // تغيير الباسورد يعيد فحص التأكيد
  });
});

document.getElementById("togglePw").onclick = e => {
  const show = pwEl.type === "password";
  pwEl.type = show ? "text" : "password";
  e.currentTarget.innerHTML = `<i class="bi bi-eye${show ? "-slash" : ""}"></i>`;
};

/* ---------- الإرسال ---------- */
f.onsubmit = e => {
  e.preventDefault();

  // كل الحقول بتتفحص (مش بنوقف عند أول خطأ) عشان تظهر كل الرسائل
  const results = [check.name(), check.email(), check.password(), check.confirm()];

  // البريد مستخدم قبل كده؟ (بعد ما الصيغة تتأكد)
  const mail = emailEl.value.trim().toLowerCase();
  if (results[1] && DB.all("users").some(u => String(u.email).toLowerCase() === mail)) {
    show(emailEl, "البريد ده مسجل قبل كده");
    results[1] = false;
  }

  if (results.includes(false)) {
    const firstBad = f.querySelector(".is-invalid");
    if (firstBad) firstBad.focus();
    return;
  }

  // التسجيل من الصفحة دي بيعمل حساب مريض فقط (الدكتور والأدمن من لوحة الإدارة)
  const cleanName = nameEl.value.trim().replace(/\s+/g, " ");
  DB.add("users", { name: cleanName, email: mail, password: pwEl.value, role: "patient" });
  Auth.login(mail, pwEl.value);
  location.href = Auth.landing();
};