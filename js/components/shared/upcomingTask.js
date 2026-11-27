// js/components/shared/upcomingTasks.js
import { escapeHTML } from "../../../utils/html.js";

const MONTH_SHORT = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic"
];

/**
 * Filtra y ordena cronológicamente las tareas posteriores a todayISO.
 */
export function getUpcomingTasks(tasks = [], todayISO) {
  return tasks
    .filter((t) => (t.dueDate ?? "").slice(0, 10) > todayISO)
    .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
}

/**
 * Renderiza la sección completa de "Lo que viene".
 * Si no hay tareas próximas, devuelve una cadena vacía.
 * Los espacios (título y entre tarjetas) los controla today.css.
 */
export function renderUpcomingTasks({
  tasks = [],
  todayISO,
  tomorrowISO,
  title = "Lo que viene",
  limit = 5,
} = {}) {
  const upcoming = getUpcomingTasks(tasks, todayISO).slice(0, limit);

  if (upcoming.length === 0) return "";

  const cardsHTML = upcoming
    .map((task) => renderUpcomingItem(task, tomorrowISO))
    .join("");

  return `
    <section class="today-upcoming" aria-label="${escapeHTML(title)}">
      <h2 class="today-section-title">${escapeHTML(title)}</h2>
      <div class="d-flex flex-column gap-3">
        ${cardsHTML}
      </div>
    </section>`;
}

function renderUpcomingItem(task, tomorrowISO) {
  const status = task.status || "Pendiente";
  const pillClass =
    status === "Completada" ? "today-upcoming-pill--done" :
    status === "En progreso" ? "today-upcoming-pill--doing" :
    "today-upcoming-pill--todo";

  const dateText = formatUpcomingDate(task.dueDate, tomorrowISO);
  const assignee = task.assignee || "Yo";

  return `
    <article class="today-upcoming-card" data-id="${escapeHTML(String(task.id ?? ""))}">
      <div>
        <h3 class="today-upcoming-card__title">${escapeHTML(task.name)}</h3>
        <p class="today-upcoming-card__meta">
          ${escapeHTML(dateText)} · ${escapeHTML(assignee)}
        </p>
      </div>

      <a href="#/tasks" class="today-upcoming-pill ${pillClass}">
        ${escapeHTML(status)} <i class="bi bi-arrow-up-right"></i>
      </a>
    </article>`;
}

function formatUpcomingDate(iso, tomorrowISO) {
  if (!iso) return "";
  const clean = iso.slice(0, 10);
  const [, mStr, dStr] = clean.split("-");
  const dayNum = Number(dStr);
  const monthLabel = MONTH_SHORT[Number(mStr) - 1] ?? "";

  if (clean === tomorrowISO) return `Mañana, ${dayNum} ${monthLabel}`;
  return `${dayNum} ${monthLabel}`;
}