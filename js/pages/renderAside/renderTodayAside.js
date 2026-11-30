import { renderAside } from "../../core/aside.js";
import { escapeHTML } from "../../../utils/html.js";

export function renderTodayAside({ total, done, overdue, next }) {
  let kayosMessage = "Todo despejado hoy. Aprovecha para avanzar con calma.";

  if (overdue > 0) {
    kayosMessage = `Tienes ${overdue} tarea${overdue > 1 ? "s" : ""} vencida${overdue > 1 ? "s" : ""}. Empieza por ahí.`;
  } else if (total > 0) {
    kayosMessage = `Llevas ${done} de ${total} tarea${total === 1 ? "" : "s"} completada${done === 1 ? "" : "s"} hoy. ¡Buen ritmo!`;
  }

  return renderAside({
    kayosTitle: "Un día a la vez,<br>sin prisas.",
    kayosMessage,
    kayosLink: "#/my-schedule",
    kayosLinkText: "Ver mi horario",
    next,
    nextLabel: "ENFÓCATE EN ESTO",
    nextTitle: next ? "Una cosa a la vez." : "Meta cumplida.",
    nextMessage: next
      ? `Abre "${escapeHTML(next.name)}" y dedícale un bloque corto ahora.`
      : "No tienes tareas pendientes para hoy.",
    holeTitle: "Mira tu semana.",
    holeText: "Revisa lo que viene los próximos días",
    holeLink: "#/week",
  });
}