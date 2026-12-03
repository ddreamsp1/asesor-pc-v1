// Decide qué pieza base usar para cada hueco, según el objetivo y el presupuesto.
// Solo devuelve identificadores: no sabe nada de precios ni de stock.

const HEAVY_GOALS = new Set(["local_ai", "gaming"]);
const HIGH_POWER_BUDGET_EUR = 1300;
const LARGE_RAM_BUDGET_EUR = 1000;

export function needsHighPowerCpu(input) {
  if (input.goal !== "local_ai") return false;
  return Boolean(
    input.want_gpu_now ||
      (input.budget_eur && input.budget_eur >= HIGH_POWER_BUDGET_EUR) ||
      !input.prefer_light_quiet
  );
}

export function needsLargeRam(input) {
  return HEAVY_GOALS.has(input.goal) || Boolean(input.budget_eur && input.budget_eur >= LARGE_RAM_BUDGET_EUR);
}

export function planParts(input) {
  const highPowerCpu = needsHighPowerCpu(input);

  return {
    cpu: highPowerCpu ? "cpu-power-igpu" : "cpu-office-igpu",
    motherboard: "mobo-atx-std",
    ram: needsLargeRam(input) ? "ram-32gb-2sticks" : "ram-16gb-1stick",
    storage: "storage-1tb-nvme",
    cooler: highPowerCpu ? "cooler-air-heavy" : "cooler-air-quiet",
    psu: "psu-650w-gold",
    case: "case-atx-light",
    gpu: input.want_gpu_now ? "gpu-local-ai" : null,
    optionalGpu: "gpu-local-ai"
  };
}
