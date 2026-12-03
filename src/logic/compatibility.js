// Comprobaciones de compatibilidad entre piezas (socket, memoria, formato y potencia).
// Son funciones puras: reciben piezas ya resueltas y devuelven hallazgos o alternativas.

import { totalWattsOf } from "./totals.js";

const FORM_FACTOR_FITS = {
  ATX: ["ATX", "Micro-ATX"],
  "Micro-ATX": ["Micro-ATX"]
};

const socketOf = (part) => part?.specs?.socket;
const memoryTypeOf = (part) => part?.specs?.memory_type;
const formFactorOf = (part) => part?.specs?.form_factor;

const CHECKS = [
  {
    code: "CPU_SOCKET_MISMATCH",
    level: "error",
    applies: ({ build }) => socketOf(build.cpu) && socketOf(build.motherboard) && socketOf(build.cpu) !== socketOf(build.motherboard),
    message: ({ build }) =>
      `El procesador usa socket ${socketOf(build.cpu)} y la placa ${socketOf(build.motherboard)}: no son compatibles.`
  },
  {
    code: "RAM_TYPE_MISMATCH",
    level: "error",
    applies: ({ build }) =>
      memoryTypeOf(build.ram) && memoryTypeOf(build.motherboard) && memoryTypeOf(build.ram) !== memoryTypeOf(build.motherboard),
    message: ({ build }) =>
      `La memoria es ${memoryTypeOf(build.ram)} y la placa admite ${memoryTypeOf(build.motherboard)}.`
  },
  {
    code: "BOARD_CASE_FORMAT",
    level: "error",
    applies: ({ build }) => {
      const board = formFactorOf(build.motherboard);
      const box = formFactorOf(build.case);
      return Boolean(board && box && !(FORM_FACTOR_FITS[box] || []).includes(board));
    },
    message: ({ build }) =>
      `La placa ${formFactorOf(build.motherboard)} no cabe en una caja ${formFactorOf(build.case)}.`
  },
  {
    code: "PSU_UNDERPOWERED",
    level: "error",
    applies: ({ build }) => {
      const watts = build.psu?.specs?.watts;
      return Boolean(watts) && totalWattsOf(build) > watts * 0.9;
    },
    message: ({ build }) =>
      `La fuente de ${build.psu.specs.watts} W se queda justa para unos ${totalWattsOf(build)} W de consumo estimado.`
  }
];

// Devuelve los hallazgos de incompatibilidad de una configuración completa.
export function compatibilityFindings(build) {
  const context = { build };
  return CHECKS.filter((check) => check.applies(context)).map((check) => ({
    level: check.level,
    code: check.code,
    message: check.message(context)
  }));
}

// Para un hueco concreto, indica qué candidatos siguen siendo compatibles con el resto de la configuración.
// `candidates` son piezas ya resueltas (con specs). Devuelve la lista con un campo `compatible`.
export function alternativesFor(slot, build, candidates) {
  return candidates.map((candidate) => {
    const trial = { ...build, [slot]: candidate };
    const findings = compatibilityFindings(trial);
    return {
      part: candidate,
      compatible: findings.every((finding) => finding.level !== "error"),
      findings
    };
  });
}

// Slot que hay que reemplazar para resolver cada tipo de incompatibilidad.
const SLOT_TO_FIX = {
  CPU_SOCKET_MISMATCH: "motherboard",
  RAM_TYPE_MISMATCH: "ram",
  BOARD_CASE_FORMAT: "case",
  PSU_UNDERPOWERED: "psu"
};

const hasErrors = (build) => compatibilityFindings(build).some((finding) => finding.level === "error");

// Al cambiar una pieza, recalcula en cadena las piezas que dejan de encajar.
// `optionsFor(slot)` devuelve las piezas candidatas ya resueltas para ese hueco, en orden de preferencia.
// Devuelve la configuración final, los cambios realizados y las incompatibilidades que no se pueden resolver.
export function rebalanceBuild(build, changedSlot, newPart, optionsFor) {
  let current = { ...build, [changedSlot]: newPart };
  const changes = [];
  const MAX_STEPS = 6;

  for (let step = 0; step < MAX_STEPS && hasErrors(current); step += 1) {
    const error = compatibilityFindings(current).find((finding) => finding.level === "error");
    const slot = SLOT_TO_FIX[error.code];
    if (!slot) break;

    const currentId = current[slot]?.source?.product_id;
    const replacement = optionsFor(slot).find(
      (candidate) =>
        candidate.source?.product_id !== currentId && !hasErrors({ ...current, [slot]: candidate })
    );
    if (!replacement) break;

    changes.push({ slot, from: current[slot], to: replacement, reason: error.code });
    current = { ...current, [slot]: replacement };
  }

  return { build: current, changes, unresolved: compatibilityFindings(current).filter((f) => f.level === "error") };
}
