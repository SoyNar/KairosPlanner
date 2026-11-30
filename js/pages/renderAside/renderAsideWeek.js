// js/pages/renderAside/renderAsideWeek.js
import { renderAside } from "../../core/aside.js";

export function renderWeekAside({ pending, overdue, next }) {
  return renderAside({
    kayosTitle: "Tu semana,<br>sin enredos.",
    kayosMessage: overdue > 0
      ? `Tienes ${overdue} tarea${overdue > 1 ? "s" : ""} vencida${overdue > 1 ? "s" : ""}. Empieza por ahí.`
      : "Todo al día. Buen ritmo.",
    next,
    holeTitle: "Un paso a la vez.",
    holeText: `${pending} pendiente${pending === 1 ? "" : "s"} esta semana`,
    holeLink: "#/tasks",
  });
}