import { getMinimalIllustration } from "./illustrations.js";

export function renderComponentCard(container, item) {
  if (!item) {
    container.innerHTML = `
      <div class="alert info">
        <span class="alert-badge">[Opcional]</span>
        <strong>Sin tarjeta gráfica dedicada en esta configuración.</strong>
        Puedes añadirla desde el resumen de compra o volver a la fase de enfoque.
      </div>
    `;
    return;
  }

  const t = item.tradeoffs || {};
  container.innerHTML = `
    <div class="card-header">
      <div class="card-illustration" aria-hidden="true">
        ${getMinimalIllustration(item.category, item.name)}
      </div>
      <div>
        <strong>${item.name}</strong><br />
        <span class="hint">Precio estimado: ~${item.specs?.price_eur ?? "-"} €</span>
      </div>
    </div>

    <div class="card-grid">
      <div><strong>Dónde va:</strong> ${item.location_in_case}</div>
      <div><strong>Para qué sirve:</strong> ${item.what_it_does}</div>
      <div>
        <strong>Qué implica:</strong>
        <ul class="tradeoff-list">
          <li><strong>Potencia:</strong> ${t.power || "-"}</li>
          <li><strong>Tamaño:</strong> ${t.size || "-"}</li>
          <li><strong>Precio:</strong> ${t.price_tier || "-"}</li>
          <li><strong>Calor:</strong> ${t.heat || "-"}</li>
          <li><strong>Ruido:</strong> ${t.noise || "-"}</li>
        </ul>
      </div>
      <div><strong>Ampliación:</strong> ${item.upgrade_note}</div>
    </div>
  `;
}
