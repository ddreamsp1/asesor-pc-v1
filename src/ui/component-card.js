export function renderComponentCard(container, item) {
  if (!item) {
    container.innerHTML = `
      <div class="alert info">
        <strong>Sin tarjeta grafica dedicada configurada.</strong>
        Si marcas que quieres GPU o eliges un perfil con grafica dedicada, apareceran aqui sus detalles.
      </div>
    `;
    return;
  }

  const t = item.tradeoffs || {};
  container.innerHTML = `
    <div class="card-header">
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <rect x="6" y="6" width="36" height="36" rx="6" fill="#e8f2fc" stroke="#0f6cbd" stroke-width="2" />
        <rect x="15" y="15" width="18" height="18" rx="3" fill="#0f6cbd" />
      </svg>
      <div>
        <strong>${item.name}</strong><br />
        <span class="hint">Precio estimado: ~${item.specs?.price_eur ?? "-"} EUR</span>
      </div>
    </div>

    <div class="card-grid">
      <div><strong>Donde va:</strong> ${item.location_in_case}</div>
      <div><strong>Para que sirve:</strong> ${item.what_it_does}</div>
      <div>
        <strong>Como afecta al equipo:</strong>
        <ul class="tradeoff-list">
          <li><strong>Potencia:</strong> ${t.power || "-"}</li>
          <li><strong>Tamano:</strong> ${t.size || "-"}</li>
          <li><strong>Precio:</strong> ${t.price_tier || "-"}</li>
          <li><strong>Calor:</strong> ${t.heat || "-"}</li>
          <li><strong>Ruido:</strong> ${t.noise || "-"}</li>
        </ul>
      </div>
      <div><strong>Ampliacion futura:</strong> ${item.upgrade_note}</div>
    </div>
  `;
}
