
let currentLanguage = localStorage.getItem("language") || "ar";

function setLanguage(lang) {
  if (!translations[lang]) return;

  currentLanguage = lang;

  localStorage.setItem("language", lang);

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

  if (typeof renderLayout === "function") {
    renderLayout();
  }

  applyLanguage();
}

function applyLanguage() {
  const dictionary = translations[currentLanguage] || translations.ar;

  document.documentElement.lang = currentLanguage;
  document.documentElement.dir =
    currentLanguage === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach(element => {
    const key = element.dataset.i18n;

    if (dictionary[key] !== undefined) {
      element.textContent = dictionary[key];
    }
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
    const key = element.dataset.i18nPlaceholder;

    if (dictionary[key] !== undefined) {
      element.placeholder = dictionary[key];
    }
  });
}

function toggleLanguage() {
  setLanguage(currentLanguage === "ar" ? "en" : "ar");
}

document.addEventListener("DOMContentLoaded", applyLanguage);
