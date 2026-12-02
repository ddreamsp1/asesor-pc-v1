export function evaluateGuardrails(input, build, totals) {
  const alerts = [];
  const assumptions = [];

  if (!input.goal) {
    assumptions.push("No se indicó uso principal: se asume ofimática como base mínima.");
  }
  if (input.wants_upgradable === null || input.wants_upgradable === undefined) {
    assumptions.push("No se indicó si quieres ampliar en el futuro: se deja una base con ranuras libres.");
  }

  const hasGpu = Boolean(build.gpu);
  const cpuHasIgpu = Boolean(build.cpu?.specs?.has_igpu);

  if (!hasGpu && !cpuHasIgpu) {
    alerts.push({
      level: "error",
      code: "NO_VIDEO_OUTPUT",
      message: "La CPU elegida no tiene gráfica integrada y no hay GPU dedicada: el PC no dará imagen."
    });
  }

  if (!hasGpu && (input.goal === "gaming" || input.goal === "local_ai")) {
    alerts.push({
      level: "warning",
      code: "NO_DEDICATED_GPU_FOR_HEAVY_TASK",
      message:
        input.goal === "gaming"
          ? "Sin tarjeta gráfica dedicada podrás jugar solo a títulos ligeros o antiguos; para juegos exigentes necesitarás una GPU."
          : "Sin tarjeta gráfica dedicada, ejecutar modelos de IA en local será lento o quedará limitado por memoria y potencia. Valora si te compensa usar la nube para cargas puntuales."
    });
  }

  if (build.cooler && build.case && build.cooler.specs.height_mm > build.case.specs.max_cooler_mm) {
    alerts.push({
      level: "error",
      code: "COOLER_TOO_TALL",
      message: `El disipador (${build.cooler.specs.height_mm} mm) supera el máximo de la caja (${build.case.specs.max_cooler_mm} mm).`
    });
  }

  if (hasGpu && build.case && build.gpu.specs.length_mm > build.case.specs.max_gpu_mm) {
    alerts.push({
      level: "error",
      code: "GPU_TOO_LONG",
      message: `La GPU (${build.gpu.specs.length_mm} mm) supera el espacio libre de la caja (${build.case.specs.max_gpu_mm} mm).`
    });
  }

  const sataNeeded = Number(input.legacy_sata_drives || 0);
  if (sataNeeded > 0) {
    const ports = build.motherboard?.specs?.sata_ports ?? 0;
    const bays = build.storage?.specs?.bays_35 ?? 0;
    if (sataNeeded > ports || sataNeeded > bays) {
      alerts.push({
        level: "warning",
        code: "LEGACY_SATA_LIMIT",
        message: `Tienes ${sataNeeded} disco(s) SATA antiguos: revisa puertos SATA (${ports}), bahías (${bays}) o usa una carcasa/adaptador USB para los discos que uses ocasionalmente.`
      });
    }
  }

  if (input.monitor_dvi_only) {
    alerts.push({
      level: "info",
      code: "DVI_ADAPTER_NEEDED",
      message: "Las placas y gráficas actuales priorizan HDMI/DisplayPort: necesitarás un cable o adaptador compatible con tu entrada DVI."
    });
  }

  if (input.needs_optical_drive && build.case && !build.case.specs.has_525_bay) {
    alerts.push({
      level: "info",
      code: "OPTICAL_USB_ALTERNATIVE",
      message: "Esta caja no incluye bahía frontal para lector de CD/DVD: una lectora externa por USB evita usar una caja más pesada o anticuada."
    });
  }

  if (input.goal === "local_ai" && hasGpu && input.prefer_light_quiet) {
    alerts.push({
      level: "warning",
      code: "HIGH_POWER_HEAT_NOISE_VS_LIGHT_QUIET",
      message: `Pediste IA local con GPU y a la vez ligereza/silencio: la GPU añade peso (${build.case?.specs?.weight_kg ?? 5.5} kg + tarjeta), calor y ruido bajo carga.`
    });
  }

  if (input.budget_eur && totals.estimated_eur > input.budget_eur) {
    alerts.push({
      level: "warning",
      code: "OVER_BUDGET",
      message: `La configuración estimada (${totals.estimated_eur} EUR) supera tu presupuesto indicado (${input.budget_eur} EUR).`
    });
  }

  return { alerts, assumptions };
}
