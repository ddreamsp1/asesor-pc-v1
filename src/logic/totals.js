// Calcula el coste y el consumo estimados de la configuración.

const BASE_SYSTEM_WATTS = 60;

export function totalWattsOf(build) {
  const cpuWatts = build.cpu?.specs?.tdp_watts || 0;
  const gpuWatts = build.gpu?.specs?.board_power_watts || build.gpu?.specs?.extra_watts || 0;
  return cpuWatts + gpuWatts + BASE_SYSTEM_WATTS;
}

export function summarizeTotals(activeItems, build) {
  const estimated_eur =
    activeItems.reduce((acc, item) => acc + Math.round((item.specs?.price_eur || 0) * 100), 0) / 100;

  return { estimated_eur, estimated_watts: totalWattsOf(build) };
}
