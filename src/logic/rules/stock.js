// Avisos sobre el estado de stock de cada pieza de la configuración.

function stockAlertFor(item) {
  const { source } = item;

  if (source.in_stock === false) {
    return {
      level: "error",
      code: "COMPONENT_OUT_OF_STOCK",
      message: `${item.name} y las alternativas verificadas no tienen stock; no se incluye en el total de piezas disponibles.`
    };
  }

  if (source.used_fallback) {
    const change = typeof source.price_impact_eur === "number" ? source.price_impact_eur : null;
    const priceChange =
      change === null
        ? ""
        : ` El cambio de precio frente al último precio publicado es ${change > 0 ? "+" : ""}${change} €.`;
    return {
      level: "warning",
      code: "COMPONENT_SUBSTITUTED",
      message: `La opción prioritaria para ${item.category} está sin stock; se propone ${item.name}.${priceChange}`
    };
  }

  return null;
}

export function stockFindings(build) {
  return Object.values(build)
    .filter((item) => item?.source)
    .map(stockAlertFor)
    .filter(Boolean);
}
