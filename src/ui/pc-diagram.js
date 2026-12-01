export function renderPcDiagram(container, selectedCategory, onSelectCategory) {
  const zones = [
    { key: "cpu", label: "CPU", x: 135, y: 78, w: 68, h: 68 },
    { key: "cooler", label: "Disipador", x: 125, y: 68, w: 88, h: 88 },
    { key: "ram", label: "RAM", x: 215, y: 78, w: 34, h: 68 },
    { key: "storage", label: "Almacenamiento", x: 258, y: 165, w: 72, h: 52 },
    { key: "gpu", label: "GPU (opcional)", x: 115, y: 168, w: 125, h: 36 },
    { key: "psu", label: "Fuente (PSU)", x: 75, y: 232, w: 120, h: 54 },
    { key: "motherboard", label: "Placa ATX", x: 105, y: 55, w: 160, h: 170 }
  ];

  const zoneMarkup = zones
    .filter((z) => z.key !== "motherboard")
    .map((z) => {
      const active = selectedCategory === z.key;
      return `
        <g data-cat="${z.key}" style="cursor:pointer">
          <rect
            x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="5"
            fill="${active ? "#0f6cbd" : "#e8f2fc"}"
            stroke="${active ? "#09467c" : "#0f6cbd"}"
            stroke-width="${active ? "2.5" : "1.5"}"
          />
          <text
            x="${z.x + z.w / 2}" y="${z.y + z.h / 2 + 4}"
            text-anchor="middle" font-size="11" font-weight="600"
            fill="${active ? "#ffffff" : "#16202a"}"
          >${z.label}</text>
        </g>
      `;
    })
    .join("");

  const caseActive = selectedCategory === "case";

  container.innerHTML = `
    <svg viewBox="0 0 360 315" role="img" aria-label="Esquema 2D de torre ATX">
      <rect
        x="60" y="20" width="280" height="280" rx="10"
        fill="#f9fbfd"
        stroke="${caseActive ? "#0f6cbd" : "#334155"}"
        stroke-width="${caseActive ? "4" : "2.5"}"
      />
      <text x="200" y="40" text-anchor="middle" font-size="12" font-weight="700" fill="#16202a">
        Torre ATX (click en una pieza para inspeccionar)
      </text>
      <rect
        x="105" y="55" width="160" height="170" rx="6"
        fill="none" stroke="#94a3b8" stroke-dasharray="4 3"
      />
      ${zoneMarkup}
    </svg>
  `;

  container.querySelectorAll("[data-cat]").forEach((el) => {
    el.addEventListener("click", () => {
      onSelectCategory(el.getAttribute("data-cat"));
    });
  });
}
