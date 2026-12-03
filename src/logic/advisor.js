// Compone la configuración final a partir de sus piezas independientes:
// entrada → selección de piezas → precios → totales → reglas → resultado.

import { normalizeInput } from "./input.js";
import { createPartResolver } from "./catalog.js";
import { planParts } from "./selection.js";
import { summarizeTotals } from "./totals.js";
import { buildUpgradePlan } from "./upgrade-plan.js";
import { evaluateRules } from "./rules/engine.js";
import { GUARDRAIL_RULES } from "./rules/guardrails.js";
import { stockFindings } from "./rules/stock.js";
import { assumptionsFor } from "./rules/assumptions.js";

function resolveBuild(plan, resolver) {
  return {
    cpu: resolver.resolve(plan.cpu),
    motherboard: resolver.resolve(plan.motherboard),
    ram: resolver.resolve(plan.ram),
    storage: resolver.resolve(plan.storage),
    cooler: resolver.resolve(plan.cooler),
    psu: resolver.resolve(plan.psu),
    case: resolver.resolve(plan.case),
    gpu: resolver.resolve(plan.gpu)
  };
}

export function buildConfiguration(rawInput, catalog) {
  const { input, missing } = normalizeInput(rawInput);
  const resolver = createPartResolver(catalog);
  const plan = planParts(input);
  const build = resolveBuild(plan, resolver);

  const activeItems = Object.values(build).filter(
    (item) => item && item.source?.in_stock !== false
  );
  const unpricedItems = activeItems.filter((item) => typeof item.specs?.price_eur !== "number");
  const totals = summarizeTotals(activeItems, build);

  const context = {
    input,
    missing,
    build,
    totals,
    hasGpu: Boolean(build.gpu),
    cpuHasIgpu: Boolean(build.cpu?.specs?.has_igpu)
  };

  return {
    input,
    build,
    optionalGpu: resolver.resolve(plan.optionalGpu),
    activeItems,
    unpricedItems,
    totals,
    alerts: [...stockFindings(build), ...evaluateRules(GUARDRAIL_RULES, context)],
    assumptions: assumptionsFor(missing),
    upgradePlan: buildUpgradePlan(build),
    priceSnapshotUpdatedAt: resolver.lastCheckedAt
  };
}
