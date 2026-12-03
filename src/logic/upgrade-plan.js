// Propuestas de ampliación y consejos de planificación para la configuración.

const FUTURE_PLANNING_TIP =
  "Evita planificar cambios frecuentes de CPU o placa base: implican desmontaje y mayor coste de transición.";

function freeRamSlots(build) {
  const slots = build.motherboard?.specs?.ram_slots;
  const modules = build.ram?.specs?.modules;
  return typeof slots === "number" && typeof modules === "number" ? slots - modules : null;
}

export function buildUpgradePlan(build) {
  const plan = [];

  const free = freeRamSlots(build);
  if (free === null) {
    plan.push("No se ha podido confirmar cuántas ranuras de RAM quedan libres con la ficha disponible.");
  } else if (free > 0) {
    plan.push(`Quedan ${free} ranura(s) de RAM libres para ampliar memoria sin tirar lo actual.`);
  }

  if (!build.gpu) {
    plan.push(
      "Sin GPU dedicada de inicio: puedes añadirla más adelante si necesitas más potencia gráfica o VRAM, comprobando fuente y espacio."
    );
  }

  plan.push(FUTURE_PLANNING_TIP);
  return plan;
}
