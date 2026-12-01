import { evaluateGuardrails } from "./guardrails.js";

export function buildConfiguration(rawInput, catalog) {
  const input = {
    goal: rawInput?.goal || "office",
    want_gpu_now: Boolean(rawInput?.want_gpu_now),
    wants_upgradable:
      rawInput?.wants_upgradable === undefined ? true : rawInput.wants_upgradable,
    budget_eur: rawInput?.budget_eur ? Number(rawInput.budget_eur) : null,
    prefer_light_quiet: Boolean(rawInput?.prefer_light_quiet),
    legacy_sata_drives: Number(rawInput?.legacy_sata_drives || 0),
    monitor_dvi_only: Boolean(rawInput?.monitor_dvi_only),
    needs_optical_drive: Boolean(rawInput?.needs_optical_drive)
  };

  const byId = (id) => catalog.components.find((c) => c.id === id);

  const isHeavyGoal = input.goal === "local_ai" || input.goal === "gaming";
  const useHighCpu =
    input.goal === "local_ai" &&
    (input.want_gpu_now || (input.budget_eur && input.budget_eur >= 1300) || !input.prefer_light_quiet);

  const cpu = byId(useHighCpu ? "cpu-power-igpu" : "cpu-office-igpu");
  const motherboard = byId("mobo-atx-std");
  const ram = byId(isHeavyGoal || (input.budget_eur && input.budget_eur >= 1000)
    ? "ram-32gb-2sticks"
    : "ram-16gb-1stick");
  const storage = byId("storage-1tb-nvme");
  const cooler = byId(useHighCpu ? "cooler-air-heavy" : "cooler-air-quiet");
  const psu = byId("psu-650w-gold");
  const pcCase = byId("case-atx-light");
  const gpu = input.want_gpu_now ? byId("gpu-local-ai") : null;

  const build = {
    cpu,
    motherboard,
    ram,
    storage,
    cooler,
    psu,
    case: pcCase,
    gpu
  };

  const activeItems = Object.values(build).filter(Boolean);
  const estimated_eur = activeItems.reduce((acc, item) => acc + (item.specs?.price_eur || 0), 0);
  const estimated_watts =
    (cpu?.specs?.tdp_watts || 0) +
    (gpu?.specs?.extra_watts || 0) +
    60;

  const totals = { estimated_eur, estimated_watts };
  const { alerts, assumptions } = evaluateGuardrails(input, build, totals);

  const upgradePlan = [];
  const freeRamSlots = (motherboard?.specs?.ram_slots || 4) - (ram?.specs?.modules || 0);
  if (freeRamSlots > 0) {
    upgradePlan.push(`Quedan ${freeRamSlots} ranura(s) de RAM libres para ampliar memoria sin tirar lo actual.`);
  }
  if (!gpu) {
    upgradePlan.push("Sin GPU dedicada de inicio: puedes anadirla mas adelante si necesitas mas potencia grafica o VRAM, comprobando fuente y espacio.");
  }
  upgradePlan.push("Evita planificar cambios frecuentes de CPU o placa base: implican desmontaje y mayor coste de transicion.");

  return {
    input,
    build,
    activeItems,
    totals,
    alerts,
    assumptions,
    upgradePlan
  };
}
