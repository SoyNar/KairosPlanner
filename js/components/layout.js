export const LINKS = [
  { text: "Hoy", href: "#/today", icon: "bi-calendar-check" },
  { text: "Mi semana", href: "#/week", icon: "bi-calendar-week" },
  { text: "Mis tareas", href: "#/tasks", icon: "bi-check2-square", hasBadge: true },
  { text: "Mi horario", href: "#/my-schedule", icon: "bi-clock" },
];

export function link(active, clas, { withBadge = false } = {}) {
  return LINKS.map((l) => {
    const isActive = l.href === active;
    const badgeHTML =
      withBadge && l.hasBadge
        ? `<span class="sidebar-badge" id="sidebar-tasks-count">0</span>`
        : "";

    return `
      <a class="${clas}${isActive ? " active" : ""}" href="${l.href}"${isActive ? ' aria-current="page"' : ""}>
        <i class="bi ${l.icon}"></i>
        <span>${l.text}</span>
        ${badgeHTML}
      </a>`;
  }).join("");
}

export function showMenu(active) {
  const sidebar = document.getElementById("sidebar");
  if (sidebar) {
    sidebar.innerHTML = `
      <div class="sidebar-brand">
        <div class="sidebar-logo">
          kayros<span class="sidebar-logo__dot"></span>
        </div>
        <span class="sidebar-logo__sub">PLANNER</span>
      </div>

      <div class="sidebar-space">
        <span class="sidebar-space__label">MI ESPACIO</span>
        <button type="button" class="sidebar-space__btn" id="space-selector">
          <span>Semestre actual</span>
          <i class="bi bi-chevron-down"></i>
        </button>
      </div>

      <div class="sidebar-nav-group">
        <span class="sidebar-nav-title">PLANIFICA A TU RITMO</span>
        <nav class="sidebar-nav" aria-label="Navegación principal">
          ${link(active, "menu-link", { withBadge: true })}
        </nav>
      </div>

      <div class="sidebar-promo">
        <span class="sidebar-promo__pill">TU ESPACIO, TU RITMO</span>
        <h2 class="sidebar-promo__title">Menos caos.<br>Más tú.</h2>
      </div>
    `;
  }

  const bottomNav = document.getElementById("bottom-nav");
  if (bottomNav) {
    bottomNav.innerHTML = link(active, "bottom-link");
  }

  // Sincroniza el contador del badge si ya hay tareas guardadas en localStorage
  updateSidebarTaskCount();
}

export function updateSidebarTaskCount(count) {
  const badge = document.getElementById("sidebar-tasks-count");
  if (!badge) return;

  if (typeof count === "number") {
    badge.textContent = count;
    return;
  }

  try {
    const saved = JSON.parse(localStorage.getItem("kayros_tasks") || "[]");
    badge.textContent = Array.isArray(saved) ? saved.length : 0;
  } catch {
    badge.textContent = "0";
  }
}