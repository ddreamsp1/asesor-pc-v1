export function renderComponentCard(container, item) {
  if (!item) {
    container.innerHTML = `
      <div class="alert info">
        <span class="alert-badge">[Opcional]</span>
        <strong>Sin tarjeta grafica dedicada en esta configuracion.</strong>
        Puedes anadirla desde el carrito o pasar a la fase de enfoque completo.
      </div>
    `;
    return;
  }

  const t = item.tradeoffs || {};
  container.innerHTML = `
    <div class="card-header">
      <svg viewBox="0 0 48 48" role="img" aria-label="Icono de pieza ${item.name}">
        <rect x="4" y="4" width="40" height="40" rx="10" fill="var(--color-accent-soft)" stroke="var(--color-accent)" stroke-width="1.5" />
        <rect x="15" y="15" width="18" height="18" rx="4" fill="var(--color-accent)" />
      </svg>
      <div>
        <strong>${item.name}</strong><br />
        <span class="hint">Estimado: ~${item.specs?.price_eur ?? "-"} EUR</span>
      </div>
    </div>

    <div class="card-grid">
      <div><strong>Donde va:</strong> ${item.location_in_case}</div>
      <div><strong>Para que sirve:</strong> ${item.what_it_does}</div>
      <div>
        <strong>Que implica:</strong>
        <ul class="tradeoff-list">
          <li><strong>Potencia:</strong> ${t.power || "-"}</li>
          <li><strong>Tamano:</strong> ${t.size || "-"}</li>
          <li><strong>Precio:</strong> ${t.price_tier || "-"}</li>
          <li><strong>Calor:</strong> ${t.heat || "-"}</li>
          <li><strong>Ruido:</strong> ${t.noise || "-"}</li>
        </ul>
      </div>
      <div><strong>Ampliacion:</strong> ${item.upgrade_note}</div>
    </div>
  `;
}
