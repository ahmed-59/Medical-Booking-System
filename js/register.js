const f = document.getElementById("f");
document.getElementById("togglePw").onclick = e => {
  const show = pw.type === "password";
  pw.type = show ? "text" : "password";
  e.currentTarget.innerHTML = `<i class="bi bi-eye${show ? "-slash" : ""}"></i>`;
};
f.onsubmit = e => {
  e.preventDefault();
  const mail = email.value.trim().toLowerCase();
  email.setCustomValidity(DB.all("users").some(u => u.email === mail) ? "used" : "");
  document.getElementById("emailErr").textContent = email.validity.customError ? "البريد ده مسجل قبل كده" : "اكتب بريد إلكتروني صحيح";
  pw2.setCustomValidity(pw.value === pw2.value ? "" : "mismatch");
  if (!f.checkValidity()) { f.classList.add("was-validated"); return; }
  DB.add("users", { name: name.value.trim(), email: mail, password: pw.value, role: "patient" });
  Auth.login(mail, pw.value);
  location.href = "../index.html";
};
