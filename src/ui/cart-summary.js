export function renderCartSummary(container, { result, selectedCategory, onSelectCategory, onToggleGpu }) {
  const activeItems = result.activeItems || [];
  const budget = result.input?.budget_eur ?? null;
  const totalEur = result.totals?.estimated_eur ?? 0;
  const diffBudget = budget !== null ? budget - totalEur : null;

  const budgetLine =
    budget === null
      ? `<span class="hint">Sin limite de presupuesto fijado</span>`
      : diffBudget >= 0
        ? `<span class="budget-ok">[OK] Dentro de presupuesto (+${diffBudget} EUR de margen sobre ${budget} EUR)</span>`
        : `<span class="budget-over">[Aviso] +${Math.abs(diffBudget)} EUR por encima de tu presupuesto (${budget} EUR)</span>`;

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
          >
            <span class="cart-item-main">
              <strong>${item.name}</strong>
              <span class="cart-item-cat">${item.category.toUpperCase()}</span>
            </span>
            <span class="cart-item-price">${price} EUR</span>
          </button>
        </li>
      `;
    })
    .join("");

  const gpuIncluded = Boolean(result.build?.gpu);
  const gpuActionLabel = gpuIncluded
    ? "Quitar GPU (-520 EUR)"
    : "Anadir GPU (+520 EUR)";

  container.innerHTML = `
    <div class="cart-header">
      <div>
        <strong>${activeItems.length} piezas seleccionadas</strong>
        <div class="hint">Consumo base estimado: ~${result.totals?.estimated_watts ?? 0} W</div>
      </div>
      <button type="button" id="cart-toggle-gpu-btn" aria-pressed="${gpuIncluded}">
        ${gpuActionLabel}
      </button>
    </div>

    <ul class="cart-list">
      ${rowsHtml}
    </ul>

    <div class="cart-footer">
      <div class="cart-total-row">
        <span>Total estimado</span>
        <strong>${totalEur} EUR</strong>
      </div>
      <div>${budgetLine}</div>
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
