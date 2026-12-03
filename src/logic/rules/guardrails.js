// Guardarraíles de compatibilidad, uso, presupuesto y limitaciones físicas.
// Cada regla es independiente: el orden de esta lista define el orden de las alertas.

const HEAVY_GOAL_WARNINGS = {
  gaming:
    "Sin tarjeta gráfica dedicada podrás jugar solo a títulos ligeros o antiguos; para juegos exigentes necesitarás una GPU.",
  local_ai:
    "Sin tarjeta gráfica dedicada, ejecutar modelos de IA en local será lento o quedará limitado por memoria y potencia. Valora si te compensa usar la nube para cargas puntuales."
};

const UNKNOWN_GOAL_WARNING =
  "Si quieres jugar o usar IA local, sin tarjeta gráfica dedicada tendrás límites: los juegos exigentes y la IA local pesada necesitarán una GPU.";

const DEFAULT_CASE_WEIGHT_KG = 5.5;

const sataCapacity = (build) => ({
  ports: build.motherboard?.specs?.sata_ports ?? 0,
  bays: build.storage?.specs?.bays_35 ?? 0
});

export const GUARDRAIL_RULES = [
  {
    code: "NO_VIDEO_OUTPUT",
    level: "error",
    applies: ({ hasGpu, cpuHasIgpu }) => !hasGpu && !cpuHasIgpu,
    message: () =>
      "La CPU elegida no tiene gráfica integrada y no hay GPU dedicada: el PC no dará imagen."
  },
  {
    code: "NO_DEDICATED_GPU_FOR_HEAVY_TASK",
    level: "warning",
    applies: ({ hasGpu, input, missing }) =>
      !hasGpu && (["gaming", "local_ai"].includes(input.goal) || missing.includes("goal")),
    message: ({ input, missing }) =>
      missing.includes("goal") ? UNKNOWN_GOAL_WARNING : HEAVY_GOAL_WARNINGS[input.goal]
  },
  {
    code: "COOLER_TOO_TALL",
    level: "error",
    applies: ({ build }) =>
      Boolean(build.cooler && build.case) &&
      build.cooler.specs?.height_mm > build.case.specs?.max_cooler_mm,
    message: ({ build }) =>
      `El disipador (${build.cooler.specs.height_mm} mm) supera el máximo de la caja (${build.case.specs.max_cooler_mm} mm).`
  },
  {
    code: "GPU_TOO_LONG",
    level: "error",
    applies: ({ hasGpu, build }) =>
      hasGpu && Boolean(build.case) && build.gpu.specs?.length_mm > build.case.specs?.max_gpu_mm,
    message: ({ build }) =>
      `La GPU (${build.gpu.specs.length_mm} mm) supera el espacio libre de la caja (${build.case.specs.max_gpu_mm} mm).`
  },
  {
    code: "LEGACY_SATA_LIMIT",
    level: "warning",
    applies: ({ input, build }) => {
      const needed = input.legacy_sata_drives;
      const { ports, bays } = sataCapacity(build);
      return needed > 0 && (needed > ports || needed > bays);
    },
    message: ({ input, build }) => {
      const { ports, bays } = sataCapacity(build);
      return `Tienes ${input.legacy_sata_drives} disco(s) SATA antiguos: revisa puertos SATA (${ports}), bahías (${bays}) o usa una carcasa/adaptador USB para los discos que uses ocasionalmente.`;
    }
  },
  {
    code: "DVI_ADAPTER_NEEDED",
    level: "info",
    applies: ({ input }) => input.monitor_dvi_only,
    message: () =>
      "Las placas y gráficas actuales priorizan HDMI/DisplayPort: necesitarás un cable o adaptador compatible con tu entrada DVI."
  },
  {
    code: "OPTICAL_USB_ALTERNATIVE",
    level: "info",
    applies: ({ input, build }) =>
      input.needs_optical_drive && Boolean(build.case) && !build.case.specs?.has_525_bay,
    message: () =>
      "Esta caja no incluye bahía frontal para lector de CD/DVD: una lectora externa por USB evita usar una caja más pesada o anticuada."
  },
  {
    code: "HIGH_POWER_HEAT_NOISE_VS_LIGHT_QUIET",
    level: "warning",
    applies: ({ input, hasGpu }) =>
      input.goal === "local_ai" && hasGpu && input.prefer_light_quiet,
    message: ({ build }) =>
      `Pediste IA local con GPU y a la vez ligereza/silencio: la GPU añade peso (${build.case?.specs?.weight_kg ?? DEFAULT_CASE_WEIGHT_KG} kg + tarjeta), calor y ruido bajo carga.`
  },
  {
    code: "OVER_BUDGET",
    level: "warning",
    applies: ({ input, totals }) =>
      Boolean(input.budget_eur) && totals.estimated_eur > input.budget_eur,
    message: ({ input, totals }) =>
      `La configuración estimada (${totals.estimated_eur} EUR) supera tu presupuesto indicado (${input.budget_eur} EUR).`
  }
];
