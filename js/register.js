// المستخدم المسجل مالوش لازمة في صفحة التسجيل
Auth.redirectIfLoggedIn();

const f = document.getElementById("f");
const nameEl = document.getElementById("name");
const emailEl = document.getElementById("email");
const pwEl = document.getElementById("pw");
const pw2El = document.getElementById("pw2");
const emailErr = document.getElementById("emailErr");

document.getElementById("togglePw").onclick = e => {
  const show = pwEl.type === "password";
  pwEl.type = show ? "text" : "password";
  e.currentTarget.innerHTML = `<i class="bi bi-eye${show ? "-slash" : ""}"></i>`;
};

f.onsubmit = e => {
  e.preventDefault();

  const mail = emailEl.value.trim().toLowerCase();
  const used = DB.all("users").some(u => String(u.email).toLowerCase() === mail);
  emailEl.setCustomValidity(used ? "used" : "");
  emailErr.textContent = emailEl.validity.customError ? "البريد ده مسجل قبل كده" : "اكتب بريد إلكتروني صحيح";
  pw2El.setCustomValidity(pwEl.value === pw2El.value ? "" : "mismatch");

  if (!f.checkValidity()) { f.classList.add("was-validated"); return; }

  // التسجيل من الصفحة دي بيعمل حساب مريض فقط (الدكتور والأدمن من لوحة الإدارة)
  DB.add("users", { name: nameEl.value.trim(), email: mail, password: pwEl.value, role: "patient" });
  Auth.login(mail, pwEl.value);
  location.href = Auth.landing();
};