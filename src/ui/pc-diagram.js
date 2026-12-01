export function renderPcDiagram(container, selectedCategory, onSelectCategory) {
  const zones = [
    { key: "cpu", label: "CPU", x: 125, y: 74, w: 72, h: 42 },
    { key: "cooler", label: "Disipador", x: 125, y: 122, w: 72, h: 42 },
    { key: "ram", label: "RAM", x: 206, y: 74, w: 58, h: 90 },
    { key: "storage", label: "Disco", x: 272, y: 180, w: 68, h: 46 },
    { key: "gpu", label: "GPU", x: 125, y: 180, w: 139, h: 46 },
    { key: "psu", label: "Fuente", x: 76, y: 242, w: 140, h: 46 },
    { key: "case", label: "Caja ATX", x: 224, y: 242, w: 116, h: 46 }
  ];

  const zoneMarkup = zones
    .map((z) => {
      const active = selectedCategory === z.key;
      const bgFill = active ? "var(--color-accent)" : "var(--color-accent-soft)";
      const stroke = active ? "var(--color-accent-hover)" : "var(--color-accent)";
      const textFill = active ? "var(--color-on-accent)" : "var(--color-ink)";
      const marker = active ? " [Activa]" : "";

      return `
        <g
          class="svg-zone-group"
          data-cat="${z.key}"
          role="button"
          tabindex="0"
          aria-pressed="${active}"
          aria-label="Inspeccionar ${z.label}${marker}"
        >
          <rect
            x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="6"
            fill="${bgFill}"
            stroke="${stroke}"
            stroke-width="${active ? "3" : "1.5"}"
          />
          <text
            x="${z.x + z.w / 2}" y="${z.y + z.h / 2 + 4}"
            text-anchor="middle" font-size="11.5" font-weight="700"
            fill="${textFill}"
          >${z.label}</text>
        </g>
      `;
    })
    .join("");

  container.innerHTML = `
    <svg
      viewBox="0 0 360 306"
      role="img"
      aria-label="Esquema simplificado de zonas dentro de la torre ATX. Selecciona una zona para ver su ficha."
    >
      <rect
        x="62" y="16" width="290" height="282" rx="10"
        fill="var(--color-surface-subtle)"
        stroke="var(--color-border-strong)"
        stroke-width="2"
      />
      <text
        x="207" y="36"
        text-anchor="middle" font-size="12" font-weight="700"
        fill="var(--color-ink)"
      >
        Interior Torre ATX (zona seleccionada: ${selectedCategory.toUpperCase()})
      </text>
      <rect
        x="114" y="54" width="160" height="180" rx="6"
        fill="none" stroke="var(--color-border-strong)" stroke-dasharray="4 3"
      />
      <text
        x="194" y="67"
        text-anchor="middle" font-size="10" font-weight="600"
        fill="var(--color-ink-muted)"
      >
        Placa base ATX
      </text>
      ${zoneMarkup}
    </svg>
  `;

  container.querySelectorAll("[data-cat]").forEach((el) => {
    const cat = el.getAttribute("data-cat");
    el.addEventListener("click", () => onSelectCategory(cat));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onSelectCategory(cat);
      }
    });
  });
}
