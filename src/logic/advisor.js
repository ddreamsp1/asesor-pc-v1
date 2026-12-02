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

  const byId = (id) => {
    const component = catalog.components.find((item) => item.id === id);
    if (!component) return undefined;

    const productIds = catalog.lifeProducts?.component_options?.[id] || [];
    if (!productIds.length) return component;

    const products = productIds
      .map((productId) => catalog.lifeProducts.products?.[String(productId)])
      .filter(Boolean);
    const preferredProduct = products[0];
    const selectedProduct = products.find((product) => product.in_stock) || preferredProduct;
    if (!selectedProduct) return component;

    return {
      ...component,
      name: selectedProduct.name,
      brand: selectedProduct.brand,
      specs: {
        ...selectedProduct.specs,
        price_eur: selectedProduct.price_eur,
        weight_kg: selectedProduct.weight_kg,
        dimensions_cm: selectedProduct.dimensions_cm
      },
      source: {
        retailer: catalog.lifeProducts.retailer,
        product_id: selectedProduct.id,
        sku: selectedProduct.sku,
        url: selectedProduct.url,
        brand: selectedProduct.brand,
        in_stock: selectedProduct.in_stock,
        checked_at: catalog.lifeProducts.last_checked_at,
        used_fallback: selectedProduct.id !== preferredProduct.id,
        preferred_product: preferredProduct,
        selected_product: selectedProduct,
        future_products: (catalog.lifeProducts.future_options?.[id] || [])
          .map((productId) => catalog.lifeProducts.products?.[String(productId)])
          .filter(Boolean),
        price_impact_eur:
          typeof preferredProduct.price_eur === "number" &&
          typeof selectedProduct.price_eur === "number"
            ? selectedProduct.price_eur - preferredProduct.price_eur
            : null
      }
    };
  };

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
  const optionalGpu = gpu || byId("gpu-local-ai");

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

  const activeItems = Object.values(build).filter(
    (item) => item && item.source?.in_stock !== false
  );
  const unpricedItems = activeItems.filter(
    (item) => typeof item.specs?.price_eur !== "number"
  );
  const estimated_eur =
    activeItems.reduce(
      (acc, item) => acc + Math.round((item.specs?.price_eur || 0) * 100),
      0
    ) / 100;
  const estimated_watts =
    (cpu?.specs?.tdp_watts || 0) +
    (gpu?.specs?.board_power_watts || gpu?.specs?.extra_watts || 0) +
    60;

  const totals = { estimated_eur, estimated_watts };
  const { alerts: guardrailAlerts, assumptions } = evaluateGuardrails(input, build, totals);
  const stockAlerts = Object.values(build)
    .filter((item) => item?.source)
    .flatMap((item) => {
      if (item.source.in_stock === false) {
        return [
          {
            level: "error",
            code: "COMPONENT_OUT_OF_STOCK",
            message: `${item.name} y las alternativas verificadas no tienen stock; no se incluye en el total de piezas disponibles.`
          }
        ];
      }
      if (item.source.used_fallback) {
        const priceChange =
          typeof item.source.price_impact_eur === "number"
            ? ` El cambio de precio frente al último precio publicado es ${item.source.price_impact_eur > 0 ? "+" : ""}${item.source.price_impact_eur} €.`
            : "";
        return [
          {
            level: "warning",
            code: "COMPONENT_SUBSTITUTED",
            message: `La opción prioritaria para ${item.category} está sin stock; se propone ${item.name}.${priceChange}`
          }
        ];
      }
      return [];
    });
  const alerts = [...stockAlerts, ...guardrailAlerts];

  const upgradePlan = [];
  const ramSlots = motherboard?.specs?.ram_slots;
  const ramModules = ram?.specs?.modules;
  const freeRamSlots =
    typeof ramSlots === "number" && typeof ramModules === "number"
      ? ramSlots - ramModules
      : null;
  if (freeRamSlots !== null && freeRamSlots > 0) {
    upgradePlan.push(`Quedan ${freeRamSlots} ranura(s) de RAM libres para ampliar memoria sin tirar lo actual.`);
  } else if (freeRamSlots === null) {
    upgradePlan.push("No se ha podido confirmar cuántas ranuras de RAM quedan libres con la ficha disponible.");
  }
  if (!gpu) {
    upgradePlan.push("Sin GPU dedicada de inicio: puedes añadirla más adelante si necesitas más potencia gráfica o VRAM, comprobando fuente y espacio.");
  }
  upgradePlan.push("Evita planificar cambios frecuentes de CPU o placa base: implican desmontaje y mayor coste de transición.");

  return {
    input,
    build,
    optionalGpu,
    activeItems,
    unpricedItems,
    totals,
    alerts,
    assumptions,
    upgradePlan,
    priceSnapshotUpdatedAt: catalog.lifeProducts?.last_checked_at || null
  };
}
