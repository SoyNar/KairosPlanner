// js/pages/week.js
import { ManagerTask } from "../../services/ManagerTask.js";
import { setAside } from "../core/aside.js";
import { loadStyle } from "../core/styles.js";
import { renderWeekAside } from "./renderAside/renderAsideWeek.js";

const DAY_NAMES = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MONTH_NAMES = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic"
];
const FULL_MONTH_NAMES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
];
const FULL_DAY_NAMES = [
  "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"
];

export async function initWeekPage() {
  await loadStyle("css/views/week.css");
  await loadStyle("css/views/planner.css");

  const stripEl = document.querySelector("#week-strip");
  const agendaListEl = document.querySelector("#week-agenda-list");

  if (!stripEl || !agendaListEl) {
    console.error("No se encontraron los contenedores de Mi semana (#week-strip o #week-agenda-list).");
    return;
  }

  const today = new Date();
  const todayISO = toISODate(today);
  const todayIndex = (today.getDay() + 6) % 7;

  const monday = new Date(today);
  monday.setDate(today.getDate() - todayIndex);

  // Construir los 7 días de la semana
  const weekDays = DAY_NAMES.map((name, i) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    return {
      index: i,
      shortName: name.toUpperCase(),
      fullName: FULL_DAY_NAMES[i],
      dayNum: date.getDate(),
      monthShort: MONTH_NAMES[date.getMonth()],
      year: date.getFullYear(),
      iso: toISODate(date),
      isToday: toISODate(date) === todayISO,
    };
  });

  // Actualizar rango en el subtítulo (ej. "23 – 29 de noviembre de 2026")
  const firstDay = weekDays[0];
  const lastDay = weekDays[6];
  const rangeEl = document.querySelector("#week-range");
  if (rangeEl) {
    const endDateObj = new Date(monday);
    endDateObj.setDate(monday.getDate() + 6);
    rangeEl.textContent = `${firstDay.dayNum} – ${lastDay.dayNum} de ${FULL_MONTH_NAMES[endDateObj.getMonth()]} de ${lastDay.year}`;
  }

  const allTasks = ManagerTask.getAll();
  const weekISOs = new Set(weekDays.map((d) => d.iso));
  const weekTasks = allTasks.filter((t) => weekISOs.has(t.dueDate));

  // Estado de filtro: null muestra toda la semana; un ISO muestra solo ese día
  let selectedISO = null;

  function render() {
    // 1. Renderizar tira superior de los 7 días
    stripEl.innerHTML = weekDays.map((day) => {
      const count = weekTasks.filter((t) => t.dueDate === day.iso).length;
      const countLabel = count === 0
        ? "Sin tareas"
        : `${count} ${count === 1 ? "tarea" : "tareas"}`;
      const subLabel = day.isToday ? `${countLabel} · Hoy` : countLabel;

      const classes = [
        "week-strip-day",
        day.isToday ? "week-strip-day--today" : "",
        selectedISO === day.iso ? "is-active" : "",
      ].filter(Boolean).join(" ");

      return `
        <button type="button" class="${classes}" data-date="${day.iso}">
          <span class="week-strip-day-title">${day.shortName} ${day.dayNum}</span>
          <span class="week-strip-day-sub">${subLabel}</span>
        </button>`;
    }).join("");

    // 2. Filtrar y ordenar tareas para "Tu agenda"
    const visibleTasks = (selectedISO
      ? weekTasks.filter((t) => t.dueDate === selectedISO)
      : weekTasks
    ).slice().sort((a, b) => a.dueDate.localeCompare(b.dueDate));

    const doneCount = visibleTasks.filter((t) => t.status === "Completada").length;
    const metaEl = document.querySelector("#week-agenda-meta");
    if (metaEl) {
      metaEl.textContent = `${visibleTasks.length} ${visibleTasks.length === 1 ? "tarea" : "tareas"} · ${doneCount} ${doneCount === 1 ? "completada" : "completadas"}`;
    }

    // 3. Renderizar lista vertical de tarjetas
    if (visibleTasks.length === 0) {
      agendaListEl.innerHTML = `
        <div class="week-agenda-card">
          <div class="week-agenda-body">
            <h3 class="week-agenda-task-title">Sin tareas programadas</h3>
            <p class="week-agenda-task-meta">Haz clic en "+ Nueva tarea" para agregar una actividad o selecciona otro día.</p>
          </div>
        </div>`;
    } else {
      agendaListEl.innerHTML = visibleTasks
        .map((task) => renderAgendaCard(task, weekDays, todayISO))
        .join("");
    }

    // 4. Nota inferior para días libres (ej. Domingo)
    const restNoteEl = document.querySelector("#week-rest-note");
    if (restNoteEl) {
      const freeDays = weekDays.filter(
        (d) => !weekTasks.some((t) => t.dueDate === d.iso)
      );
      const sunday = weekDays[6];
      const sundayHasTasks = weekTasks.some((t) => t.dueDate === sunday.iso);

      if (!sundayHasTasks) {
        restNoteEl.textContent = `${sunday.fullName} ${sunday.dayNum} · Sin tareas. Un día para recargar.`;
      } else if (freeDays.length > 0) {
        const lastFree = freeDays[freeDays.length - 1];
        restNoteEl.textContent = `${lastFree.fullName} ${lastFree.dayNum} · Sin tareas. Un día para recargar.`;
      } else {
        restNoteEl.textContent = "";
      }
    }
  }

  // Click en los días de la tira superior para filtrar (volver a hacer click muestra toda la semana)
  stripEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-date]");
    if (!btn) return;
    const clickedISO = btn.dataset.date;
    selectedISO = selectedISO === clickedISO ? null : clickedISO;
    render();
  });

  render();

  // Resumen para el panel lateral (Aside)
  const pending = allTasks.filter((t) => t.status !== "Completada").length;
  const overdue = allTasks.filter(
    (t) => t.status !== "Completada" && t.dueDate < todayISO
  ).length;
  const next = allTasks.find((t) => t.status === "En progreso")
            ?? allTasks.find((t) => t.status === "Pendiente");

  setAside(renderWeekAside({ pending, overdue, next }));
}

// ----- Helpers -----

function renderAgendaCard(task, weekDays, todayISO) {
  const dayInfo = weekDays.find((d) => d.iso === task.dueDate);
  const isToday = task.dueDate === todayISO;

  const dayShort = dayInfo ? dayInfo.shortName : "";
  const dayNum = dayInfo ? dayInfo.dayNum : task.dueDate.slice(-2);

  // Subtítulo: "Autor · Hoy, 25 nov 2026" o "Autor · 26 nov 2026"
  const assignee = task.assignee || task.owner || task.author || "Yo";
  const dateFormatted = dayInfo
    ? `${isToday ? "Hoy, " : ""}${dayInfo.dayNum} ${dayInfo.monthShort} ${dayInfo.year}`
    : task.dueDate;

  const status = task.status || "Pendiente";
  let pillClass = "week-status-pill--pending";
  if (status === "Completada") {
    pillClass = "week-status-pill--done";
  } else if (status === "En progreso") {
    pillClass = "week-status-pill--progress";
  }

  return `
    <article class="week-agenda-card ${isToday ? "week-agenda-card--today" : ""}" data-task-id="${escapeHTML(task.id ?? "")}">
      <div class="week-date-badge">
        <span class="week-date-badge-day">${dayShort}</span>
        <span class="week-date-badge-num">${dayNum}</span>
      </div>

      <div class="week-agenda-body">
        <h3 class="week-agenda-task-title">${escapeHTML(task.name)}</h3>
        <p class="week-agenda-task-meta">${escapeHTML(assignee)} · ${escapeHTML(dateFormatted)}</p>
      </div>

      <button type="button" class="week-status-pill ${pillClass}">
        ${escapeHTML(status)} <i class="bi bi-arrow-up-right"></i>
      </button>
    </article>`;
}

function toISODate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}