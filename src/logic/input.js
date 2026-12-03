// Normaliza la entrada del usuario y registra qué datos faltan.
// Los valores que faltan se rellenan con un valor por defecto y se anotan en `missing`,
// para que las reglas puedan explicar las suposiciones hechas.

const DEFAULT_GOAL = "office";

export function normalizeInput(raw = {}) {
  const wantsUpgradableRaw = raw?.wants_upgradable;

  const input = {
    goal: raw?.goal || DEFAULT_GOAL,
    want_gpu_now: Boolean(raw?.want_gpu_now),
    wants_upgradable: wantsUpgradableRaw === undefined ? true : wantsUpgradableRaw,
    budget_eur: raw?.budget_eur ? Number(raw.budget_eur) : null,
    prefer_light_quiet: Boolean(raw?.prefer_light_quiet),
    legacy_sata_drives: Number(raw?.legacy_sata_drives || 0),
    monitor_dvi_only: Boolean(raw?.monitor_dvi_only),
    needs_optical_drive: Boolean(raw?.needs_optical_drive)
  };

  const missing = [];
  if (!raw?.goal) missing.push("goal");
  if (wantsUpgradableRaw === undefined || wantsUpgradableRaw === null) {
    missing.push("wants_upgradable");
  }

  return { input, missing };
}
