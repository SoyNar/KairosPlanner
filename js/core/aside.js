import { escapeHTML } from "../../utils/html.js";

export function renderAside(data) {
  const {
    kayosTitle,
    kayosMessage,
    kayosLink,
    kayosLinkText = "Ver más",
    next,
    nextLabel = "TU SIGUIENTE PASO",
    nextTitle = next ? "Una cosa a la vez." : "Todo al día.",
    nextMessage = next
      ? `Abre "${escapeHTML(next.name)}" y retoma desde donde te quedaste.`
      : "No tienes tareas pendientes.",
    holeTitle,
    holeText,
    holeLink,
  } = data;

  return `
    <div class="aside-card aside-card--kayos">
      <span class="aside-badge"><i class="bi bi-circle-fill"></i> KAYOS ESTÁ CONTIGO</span>
      <div class="aside-kayos-figure" aria-hidden="true">
        <img src="./assets/img/kayos.svg" alt="" />
      </div>
      <h3>${kayosTitle}</h3>
      <p>${kayosMessage}</p>
      ${kayosLink
        ? `<a href="${kayosLink}" class="aside-btn">${kayosLinkText} <i class="bi bi-arrow-up-right"></i></a>`
        : ""}
    </div>

    <div class="aside-card aside-card--next">
      <span class="aside-label">${nextLabel}</span>
      <h3>${nextTitle}</h3>
      <p>${nextMessage}</p>
    </div>

    <a href="${holeLink}" class="aside-card aside-card--hole">
      <div>
        <h3>${holeTitle}</h3>
        <p>${holeText}</p>
      </div>
      <i class="bi bi-arrow-up-right"></i>
    </a>`;
}
export function setAside(content = "") {
  const aside = document.getElementById("planner-aside");
  if (!aside) return;

  // Si recibe un objeto de datos, construye el HTML; si recibe string (ej. ""), lo pone directo
  aside.innerHTML = typeof content === "object" && content !== null
    ? renderAside(content)
    : content;
}