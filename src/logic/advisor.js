// Compone la configuración final a partir de sus piezas independientes:
// entrada → selección de piezas → precios → totales → reglas → resultado.

import { normalizeInput } from "./input.js";
import { createPartResolver, preferProducts } from "./catalog.js";
import { planParts } from "./selection.js";
import { summarizeTotals } from "./totals.js";
import { buildUpgradePlan } from "./upgrade-plan.js";
import { evaluateRules } from "./rules/engine.js";
import { GUARDRAIL_RULES } from "./rules/guardrails.js";
import { stockFindings } from "./rules/stock.js";
import { assumptionsFor } from "./rules/assumptions.js";
import { compatibilityFindings } from "./compatibility.js";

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

// `overrides` es { [slot]: productId } con las piezas que el usuario ha elegido explícitamente.
export function buildConfiguration(rawInput, catalog, overrides = {}) {
  const { input, missing } = normalizeInput(rawInput);
  const plan = planParts(input);
  const preferred = {};
  for (const [slot, productId] of Object.entries(overrides)) {
    if (plan[slot]) preferred[plan[slot]] = productId;
  }
  const resolver = createPartResolver({
    ...catalog,
    priceCatalog: preferProducts(catalog.priceCatalog || {}, preferred)
  });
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
    alerts: [...stockFindings(build), ...evaluateRules(GUARDRAIL_RULES, context), ...compatibilityFindings(build)],
    assumptions: assumptionsFor(missing),
    upgradePlan: buildUpgradePlan(build),
    priceSnapshotUpdatedAt: resolver.lastCheckedAt
  };
}
