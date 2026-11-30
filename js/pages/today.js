// js/pages/today.js
import { escapeHTML } from "../../utils/html.js";
import { setAside } from "../core/aside.js";
import { renderTodayAside } from "./renderAside/renderTodayAside.js";
import { getTasks, updateTask } from "../api/tasks.js";
import { getUpcomingTasks, renderUpcomingTasks } from "../../js/components/shared/upcomingTask.js";

const STORAGE_KEY = "kayros_tasks";
let allTasks = [];

const MONTH_SHORT = [
  "ene", "feb", "mar", "abr", "may", "jun",
  "jul", "ago", "sep", "oct", "nov", "dic"
];

function getLocalTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getTomorrowISO() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatSubtitleDate() {
  const text = new Intl.DateTimeFormat("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
  const capitalized = text.charAt(0).toUpperCase() + text.slice(1);
  return `${capitalized} · Empieza por lo que importa.`;
}

function formatShortDate(iso, todayISO, tomorrowISO) {
  if (!iso) return "";
  const clean = iso.slice(0, 10);
  const [, mStr, dStr] = clean.split("-");
  const dayNum = Number(dStr);
  const monthLabel = MONTH_SHORT[Number(mStr) - 1] ?? "";

  if (clean === todayISO) return `Hoy, ${dayNum} ${monthLabel}`;
  if (clean === tomorrowISO) return `Mañana, ${dayNum} ${monthLabel}`;
  return `${dayNum} ${monthLabel}`;
}

function getFallbackTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
      // Si el JSON falla, usa los datos mock
    }
  }

  const today = getLocalTodayISO();
  const tomorrow = getTomorrowISO();
  const mockTasks = [
    {
      id: "1",
      name: "Preparar resumen de Cálculo I",
      status: "Pendiente",
      priority: "Prioridad normal",
      dueDate: today,
      assignee: "Yo",
    },
    {
      id: "2",
      name: "narcisi Mena",
      status: "En progreso",
      dueDate: tomorrow,
      assignee: "nariris mena",
    },
  ];

  localStorage.setItem(STORAGE_KEY, JSON.stringify(mockTasks));
  return mockTasks;
}

function renderToday() {
  const todayISO = getLocalTodayISO();
  const tomorrowISO = getTomorrowISO();

  const subtitleEl = document.getElementById("today-subtitle");
  if (subtitleEl) subtitleEl.textContent = formatSubtitleDate();

  const todayTasks = allTasks.filter((t) => (t.dueDate ?? "").slice(0, 10) === todayISO);
  const upcomingTasks = getUpcomingTasks(allTasks, todayISO);
  const overdueCount = allTasks.filter(
    (t) => t.dueDate && t.dueDate.slice(0, 10) < todayISO && t.status !== "Completada"
  ).length;
  const doneCount = todayTasks.filter((t) => t.status === "Completada").length;

  // 1. Banner lila superior ("Estás libre hoy" o contador de hoy)
  const heroTitle = document.getElementById("today-hero-title");
  const heroSub = document.getElementById("today-hero-sub");

  if (todayTasks.length === 0) {
    if (heroTitle) heroTitle.textContent = "Estás libre hoy";
    if (heroSub) {
      heroSub.textContent =
        "No tienes tareas programadas para hoy. Disfruta tu tiempo o adelanta algo a tu ritmo.";
    }
  } else {
    if (heroTitle) {
      heroTitle.textContent =
        todayTasks.length === 1
          ? "Tienes una tarea para hoy"
          : `Tienes ${todayTasks.length} tareas para hoy`;
    }
    if (heroSub) {
      heroSub.textContent = "Tu siguiente paso ya tiene su espacio. Empieza cuando quieras.";
    }
  }

  // 2. Tarjetas de tareas de hoy
  const listEl = document.getElementById("today-task-list");
  if (listEl) {
    if (todayTasks.length === 0) {
      listEl.innerHTML = "";
      listEl.classList.add("d-none");
    } else {
      listEl.classList.remove("d-none");
      listEl.innerHTML = todayTasks.map((task) => {
        const isDone = task.status === "Completada";
        const pillClass =
          task.status === "Completada" ? "today-focus-pill--done" :
          task.status === "En progreso" ? "today-focus-pill--doing" : "today-focus-pill--todo";

        const assignee = task.assignee || "Yo";
        const dateText = formatShortDate(task.dueDate, todayISO, tomorrowISO);
        const priority = task.priority || "Prioridad normal";

        return `
          <article class="today-focus-card ${isDone ? "is-done" : ""}" data-id="${escapeHTML(String(task.id))}">
            <div class="today-focus-card__top">
              <span class="today-focus-pill ${pillClass}">${escapeHTML(task.status || "Pendiente")}</span>
            </div>

            <h3 class="today-focus-card__title">${escapeHTML(task.name)}</h3>
            <p class="today-focus-card__meta">
              ${escapeHTML(assignee)} · ${escapeHTML(dateText)} · ${escapeHTML(priority)}
            </p>

            <div class="today-focus-card__actions">
              <a href="#/tasks" class="today-detail-link">
                Ver detalle de la tarea <i class="bi bi-arrow-up-right"></i>
              </a>
              <button type="button" class="today-toggle-btn" data-action="toggle-done">
                <i class="bi ${isDone ? "bi-check-circle-fill" : "bi-circle"}"></i>
                ${isDone ? "Completada" : "Marcar completada"}
              </button>
            </div>
          </article>`;
      }).join("");
    }
  }

  // 3. Renderizar componente "Lo que viene"
  const upcomingContainer = document.getElementById("today-upcoming");
  if (upcomingContainer) {
    upcomingContainer.innerHTML = renderUpcomingTasks({
      tasks: allTasks,
      todayISO,
      tomorrowISO,
      limit: 3,
    });
  }

  // 4. Siguiente tarea recomendada y panel de Kayos
  const nextTask = todayTasks.find((t) => t.status === "En progreso")
                ?? todayTasks.find((t) => t.status === "Pendiente")
                ?? upcomingTasks[0]
                ?? null;

  setAside(
    renderTodayAside({
      total: todayTasks.length,
      done: doneCount,
      overdue: overdueCount,
      next: nextTask,
    })
  );
}

function bindTodayEvents() {
  const listEl = document.getElementById("today-task-list");
  listEl?.addEventListener("click", async (e) => {
    const toggleBtn = e.target.closest('[data-action="toggle-done"]');
    if (!toggleBtn) return;

    const card = toggleBtn.closest("[data-id]");
    const id = card?.dataset.id;
    const task = allTasks.find((t) => String(t.id) === String(id));
    if (!task) return;

    const nextStatus = task.status === "Completada" ? "Pendiente" : "Completada";
    task.status = nextStatus;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allTasks));
    renderToday();

    try {
      await updateTask(task.id, { ...task, status: nextStatus });
    } catch (err) {
      console.warn("API no disponible aún, cambio guardado localmente:", err);
    }
  });
}

export async function initTodayPage() {
  try {
    const apiTasks = await getTasks();
    allTasks = Array.isArray(apiTasks) && apiTasks.length > 0 ? apiTasks : getFallbackTasks();
  } catch {
    allTasks = getFallbackTasks();
  }

  renderToday();
  bindTodayEvents();
}