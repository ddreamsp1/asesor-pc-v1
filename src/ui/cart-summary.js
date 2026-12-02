import { getMinimalIllustration } from "./illustrations.js";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return entities[character];
  });
}

function formatEur(value) {
  return `${Number(value).toLocaleString("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })} €`;
}

export function renderCartSummary(container, { result, selectedCategory, onSelectCategory, onToggleGpu }) {
  const activeItems = result.activeItems || [];
  const unavailableItems = Object.values(result.build || {}).filter(
    (item) => item?.source?.in_stock === false
  );
  const unpricedItems = result.unpricedItems || [];
  const budget = result.input?.budget_eur ?? null;
  const totalEur = result.totals?.estimated_eur ?? 0;
  const diffBudget = budget !== null ? budget - totalEur : null;
  const gpuIncluded = Boolean(result.build?.gpu);
  const optionalGpu = result.optionalGpu || result.build?.gpu;
  const optionalGpuPrice = optionalGpu?.specs?.price_eur;
  const gpuTogglePrice =
    optionalGpu?.source?.in_stock === false
      ? "No hay stock"
      : typeof optionalGpuPrice === "number"
        ? `${gpuIncluded ? "−" : "+"}${formatEur(optionalGpuPrice)}`
        : "Precio pendiente";
  const validTimestamp =
    result.priceSnapshotUpdatedAt && Number.isFinite(Date.parse(result.priceSnapshotUpdatedAt));
  const checkedAt = validTimestamp
    ? new Intl.DateTimeFormat("es-ES", {
        dateStyle: "medium",
        timeStyle: "short"
      }).format(new Date(result.priceSnapshotUpdatedAt))
    : "sin consulta registrada";

  const budgetLine =
    unpricedItems.length
      ? `<span class="budget-over">Falta el precio de ${unpricedItems.length} pieza(s); el total y el margen son parciales.</span>`
      : budget === null
      ? `<span class="hint">Añade un presupuesto para ver cuánto margen tienes.</span>`
        : diffBudget >= 0
        ? `<span class="budget-ok">Las piezas disponibles quedan ${formatEur(diffBudget)} por debajo de tu presupuesto.</span>`
        : `<span class="budget-over">Las piezas disponibles superan tu presupuesto por ${formatEur(Math.abs(diffBudget))}.</span>`;

  const rowsHtml = activeItems
    .map((item) => {
      const price = item.specs?.price_eur ?? 0;
      const isSelected = selectedCategory === item.category;
      const brand = item.brand || item.source?.brand || "";
      return `
        <li class="cart-item ${isSelected ? "is-selected" : ""}">
          <button
            type="button"
            class="cart-item-btn"
            data-select-cat="${item.category}"
            aria-pressed="${isSelected}"
            aria-label="Ver detalles de ${escapeHtml(item.name)}"
          >
            <span class="cart-item-thumb" aria-hidden="true">
              ${getMinimalIllustration(item.category, item.name)}
            </span>
            <span class="cart-item-main">
              <span class="cart-item-cat">${item.category.toUpperCase()} · 1 unidad</span>
              <strong class="cart-item-name">${escapeHtml(brand ? `${brand} · ` : "")}${escapeHtml(item.name)}</strong>
              <span class="cart-item-detail-link">Ver detalles</span>
            </span>
            <span class="cart-item-price">${typeof item.specs?.price_eur === "number" ? `${price.toLocaleString("es-ES")} €` : "Precio pendiente"}</span>
          </button>
        </li>
      `;
    })
    .join("");

  const unavailableHtml = unavailableItems.length || unpricedItems.length
    ? `
      <div class="cart-unavailable">
        ${unavailableItems.length ? `<strong>Pendiente de stock</strong>
          <ul>${unavailableItems.map((item) => `<li>${escapeHtml(item.name)}</li>`).join("")}</ul>
          <span>Estas piezas no se suman al total hasta encontrar disponibilidad.</span>` : ""}
        ${unpricedItems.length ? `<strong>Precio pendiente</strong>
          <ul>${unpricedItems.map((item) => `<li>${escapeHtml(item.name)}</li>`).join("")}</ul>
          <span>El total no incluye estas piezas hasta obtener un precio válido.</span>` : ""}
      </div>
    `
    : "";

  const gpuActionLabel = gpuIncluded
    ? "Quitar tarjeta gráfica"
    : "Añadir tarjeta gráfica";

  container.innerHTML = `
    <div class="cart-heading">
      <div>
        <span class="cart-kicker">Tu cesta</span>
        <strong class="cart-title">Configuración PC</strong>
        <span class="hint">${activeItems.length} piezas disponibles · ${result.totals?.estimated_watts ?? 0} W estimados</span>
      </div>
      <span class="cart-count-badge" aria-hidden="true">${activeItems.length}</span>
    </div>

    <ul class="cart-list" aria-label="Piezas incluidas en la configuración">
      ${rowsHtml}
    </ul>

    ${unavailableHtml}

    <div class="cart-price-refresh">
      <div>
        <strong>Precios de Life Informàtica</strong>
        <span>Última consulta: ${checkedAt}</span>
      </div>
      <a
        class="cart-update-button"
        href="https://github.com/ddreamsp1/asesor-pc-v1/actions/workflows/update-life-prices.yml"
        target="_blank"
        rel="noopener noreferrer"
      >Obtener últimos precios <span aria-hidden="true">↗</span></a>
      <p>En GitHub, selecciona <strong>Run workflow</strong>. Al terminar, vuelve a cargar esta página.</p>
    </div>

    <button
      type="button"
      class="cart-gpu-toggle ${gpuIncluded ? "is-included" : ""}"
      id="cart-toggle-gpu-btn"
      aria-pressed="${gpuIncluded}"
    >
      <span class="cart-gpu-toggle-icon" aria-hidden="true">${gpuIncluded ? "−" : "+"}</span>
      <span class="cart-gpu-toggle-copy">
        <strong>${gpuActionLabel}</strong>
        <small>${gpuIncluded ? "Retirar de la configuración" : "Ampliar el rendimiento gráfico"}</small>
      </span>
      <span class="cart-gpu-toggle-price">${gpuTogglePrice}</span>
    </button>

    <div class="cart-footer">
      <div class="cart-subtotal-row">
        <span>Subtotal de piezas con precio</span>
        <strong>${formatEur(totalEur)}</strong>
      </div>
      <div class="cart-shipping-row">
        <span>Envío</span>
        <span>No incluido</span>
      </div>
      <div class="cart-total-row">
        <span>Total parcial estimado</span>
        <strong>${formatEur(totalEur)}</strong>
      </div>
      <div class="cart-budget-line">${budgetLine}</div>
      <p class="cart-disclaimer">Precios y existencias consultados en Life Informàtica; pueden cambiar antes de comprar. Envío excluido. La potencia es una estimación a partir de especificaciones, no una medición del enchufe. Esta demo no procesa compras.</p>
    </div>
  `;

  container.querySelectorAll("[data-select-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      onSelectCategory(btn.getAttribute("data-select-cat"));
    });
  });

  const toggleGpuBtn = document.getElementById("cart-toggle-gpu-btn");
  if (toggleGpuBtn && typeof onToggleGpu === "function") {
    toggleGpuBtn.addEventListener("click", onToggleGpu);
  }
}
