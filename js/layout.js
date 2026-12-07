
function renderLayout() {
  const r = document.body.dataset.root || "";
  const u = Auth.current();

  const lang = localStorage.getItem("language") || "ar";

  const dictionary =
    typeof translations !== "undefined"
      ? translations[lang] || translations.ar || {}
      : {};

  const t = key => dictionary[key] || key;

  const clean = s => String(s ?? "").replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));

  const roleLinks = {
    admin: [
      ["admin-dashboard", "adminDashboard"],
      ["admin-bookings", "manageBookings"],
      ["admin-doctors", "manageDoctors"],
      ["admin-specialties", "manageSpecialties"]
    ],
    doctor: [
      ["doctor-dashboard", "dashboard"]
    ],
    patient: [
      ["my-appointments", "myAppointments"]
    ]
  };

  const extra = u
    ? (roleLinks[u.role] || [])
    : [["register", "register"]];

  const extraHtml = extra.map(([p, key]) =>
    `<li class="nav-item">
      <a class="nav-link" href="${r}pages/${p}.html">${t(key)}</a>
    </li>`
  ).join("");

  const showPublicDoctors = !(u && u.role === "admin");

  document.getElementById("app-nav").innerHTML = `
    <nav class="navbar navbar-expand-lg bg-body border-bottom sticky-top">
      <div class="container">

        <a class="navbar-brand fw-bold text-brand" href="${r}index.html">
          <i class="bi bi-hospital"></i>
          ${t("appName")}
        </a>

        <button
          class="navbar-toggler"
          data-bs-toggle="collapse"
          data-bs-target="#nav"
          aria-label="${t("menu")}"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="nav">

          <ul class="navbar-nav me-auto">

            <li class="nav-item">
              <a class="nav-link" href="${r}index.html">
                ${t("home")}
              </a>
            </li>

            ${showPublicDoctors ? `
              <li class="nav-item">
                <a class="nav-link" href="${r}pages/doctors.html">
                  ${t("doctors")}
                </a>
              </li>
            ` : ""}

            ${extraHtml}

          </ul>

          <button
            class="btn btn-outline-secondary btn-sm me-2 language-btn"
            onclick="toggleLanguage()"
          >
            ${t("language")}
          </button>

          <button
            class="btn btn-outline-secondary btn-sm me-2"
            onclick="toggleTheme()"
            aria-label="${t("changeTheme")}"
          >
            <i class="bi bi-circle-half"></i>
          </button>

          ${u
            ? `
              <span class="me-2 small">${clean(u.name)}</span>
              <button class="btn btn-sm btn-brand" id="logout">
                ${t("logout")}
              </button>
            `
            : `
              <a class="btn btn-sm btn-brand" href="${r}pages/login.html">
                ${t("login")}
              </a>
            `
          }

        </div>
      </div>
    </nav>
  `;

  document.getElementById("app-footer").innerHTML = `
    <footer class="border-top py-4 mt-5 text-center text-muted small">
      ${t("footer")}
    </footer>
  `;

  const lo = document.getElementById("logout");

  if (lo) {
    lo.onclick = () => {
      Auth.logout();
      location.href = r + "index.html";
    };
  }
}

document.addEventListener("DOMContentLoaded", renderLayout);
