import { getMinimalIllustration } from "./illustrations.js";

export function renderCartSummary(container, { result, selectedCategory, onSelectCategory, onToggleGpu }) {
  const activeItems = result.activeItems || [];
  const budget = result.input?.budget_eur ?? null;
  const totalEur = result.totals?.estimated_eur ?? 0;
  const diffBudget = budget !== null ? budget - totalEur : null;

  const budgetLine =
    budget === null
      ? `<span class="hint">Añade un presupuesto para ver cuánto margen tienes.</span>`
      : diffBudget >= 0
        ? `<span class="budget-ok">Te quedan ${diffBudget} € de margen sobre tu presupuesto.</span>`
        : `<span class="budget-over">Superas tu presupuesto por ${Math.abs(diffBudget)} €.</span>`;

  const rowsHtml = activeItems
    .map((item) => {
      const price = item.specs?.price_eur ?? 0;
      const isSelected = selectedCategory === item.category;
      return `
        <li class="cart-item ${isSelected ? "is-selected" : ""}">
          <button
            type="button"
            class="cart-item-btn"
            data-select-cat="${item.category}"
            aria-pressed="${isSelected}"
            aria-label="Ver detalles de ${item.name}"
          >
            <span class="cart-item-thumb" aria-hidden="true">
              ${getMinimalIllustration(item.category, item.name)}
            </span>
            <span class="cart-item-main">
              <span class="cart-item-cat">${item.category.toUpperCase()} · 1 unidad</span>
              <strong class="cart-item-name">${item.name}</strong>
              <span class="cart-item-detail-link">Ver detalles</span>
            </span>
            <span class="cart-item-price">${price} €</span>
          </button>
        </li>
      `;
    })
    .join("");

  const gpuIncluded = Boolean(result.build?.gpu);
  const gpuActionLabel = gpuIncluded
    ? "Quitar tarjeta gráfica"
    : "Añadir tarjeta gráfica";

  container.innerHTML = `
    <div class="cart-heading">
      <div>
        <span class="cart-kicker">Tu cesta</span>
        <strong class="cart-title">Configuración PC</strong>
        <span class="hint">${activeItems.length} artículos · ${result.totals?.estimated_watts ?? 0} W estimados</span>
      </div>
      <span class="cart-count-badge" aria-hidden="true">${activeItems.length}</span>
    </div>

    <ul class="cart-list" aria-label="Piezas incluidas en la configuración">
      ${rowsHtml}
    </ul>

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
      <span class="cart-gpu-toggle-price">${gpuIncluded ? "−520 €" : "+520 €"}</span>
    </button>

    <div class="cart-footer">
      <div class="cart-subtotal-row">
        <span>Subtotal estimado</span>
        <strong>${totalEur} €</strong>
      </div>
      <div class="cart-shipping-row">
        <span>Envío</span>
        <span>Se calcula en tienda</span>
      </div>
      <div class="cart-total-row">
        <span>Total de componentes</span>
        <strong>${totalEur} €</strong>
      </div>
      <div class="cart-budget-line">${budgetLine}</div>
      <p class="cart-disclaimer">Precios orientativos. Esta demo no procesa compras ni calcula gastos de envío.</p>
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
