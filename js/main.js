import { showMenu } from "./components/layout.js";
import { navigate } from "./components/router.js";
import { initMascots } from "../utils/mascot.js";
import { loadTaskModal } from "./components/loadTaskModal.js";

async function initApp() {
  const dateEl = document.getElementById("topbar-date");
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString("es-CO", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function update() {
    showMenu(location.hash || "#/tasks");
    navigate();
  }

  if (!location.hash) {
    location.hash = "#/tasks";
  }

  // 1. Pintamos el menú de inmediato sin esperar al modal
  update();
  window.addEventListener("hashchange", update);

  // 2. Cargamos el modal y las mascotas sin bloquear toda la app si algo falla
  try {
    const container = document.getElementById("task-modal-container");
    await loadTaskModal(container);
    initMascots();
  } catch (error) {
    console.error("Error cargando modal o mascotas:", error);
  }
}

initApp();