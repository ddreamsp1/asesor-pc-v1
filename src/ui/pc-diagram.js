const partLabels = {
  cpu: "Procesador",
  motherboard: "Placa base",
  ram: "Memoria RAM",
  storage: "SSD M.2",
  cooler: "Disipador",
  psu: "Fuente de alimentación",
  case: "Caja",
  gpu: "Tarjeta gráfica"
};

function partGroup(key, label, selectedCategory, shapes, missing = false) {
  const active = selectedCategory === key;
  const stateClass = active ? "is-active" : "";
  const missingClass = missing ? "is-missing" : "";
  const stateLabel = active ? " seleccionada" : "";
  return `
    <g class="diagram-part ${stateClass} ${missingClass}" data-cat="${key}"
      role="button" tabindex="0" aria-pressed="${active}"
      aria-label="Ver ${label}${missing ? ", todavía no incluida" : ""}${stateLabel}">
      ${shapes}
      <title>${label}${missing ? " (opcional)" : ""}</title>
    </g>
  `;
}

export function renderPcDiagram(container, selectedCategory, onSelectCategory, hasGpu = true) {
  const board = partGroup(
    "motherboard",
    partLabels.motherboard,
    selectedCategory,
    `
      <rect class="part-body" x="112" y="58" width="184" height="174" rx="8" />
      <circle class="board-screw" cx="121" cy="68" r="2" />
      <circle class="board-screw" cx="287" cy="68" r="2" />
      <circle class="board-screw" cx="121" cy="222" r="2" />
      <circle class="board-screw" cx="287" cy="222" r="2" />
      <path class="board-trace" d="M168 102h20m-20 8h20m-20 8h20M222 169h42m-42 6h42" />
    `
  );

  const casePart = partGroup(
    "case",
    partLabels.case,
    selectedCategory,
    `
      <rect class="case-outline" x="42" y="22" width="318" height="284" rx="18" />
      <path class="case-glass" d="M59 40h278v254H59z" />
      <rect class="case-front" x="342" y="39" width="9" height="255" rx="4" />
      <circle class="case-detail" cx="346.5" cy="52" r="2" />
      <path class="case-detail" d="M346 66v26" />
    `
  );

  const parts = [
    casePart,
    board,
    partGroup(
      "cpu",
      partLabels.cpu,
      selectedCategory,
      `
        <rect class="part-body" x="128" y="91" width="58" height="58" rx="7" />
        <rect class="part-detail" x="139" y="102" width="36" height="36" rx="4" />
        <path class="part-line" d="M136 86v5m12-5v5m12-5v5m12-5v5m-36 58v5m12-5v5m12-5v5m12-5v5" />
        <text class="part-label" x="157" y="124">CPU</text>
      `
    ),
    partGroup(
      "cooler",
      partLabels.cooler,
      selectedCategory,
      `
        <rect class="part-body" x="194" y="82" width="72" height="72" rx="10" />
        <circle class="part-detail" cx="230" cy="118" r="25" />
        <circle class="part-center" cx="230" cy="118" r="5" />
        <path class="fan-blade" d="M230 113c-1-12 6-16 12-15 2 7-2 12-12 15Zm5 5c12-1 16 6 15 12-7 2-12-2-15-12Zm-5 5c1 12-6 16-12 15-2-7 2-12 12-15Zm-5-5c-12 1-16-6-15-12 7-2 12 2 15 12Z" />
      `
    ),
    partGroup(
      "ram",
      partLabels.ram,
      selectedCategory,
      `
        <rect class="part-body" x="264" y="81" width="15" height="91" rx="3" />
        <rect class="part-body" x="283" y="81" width="8" height="91" rx="3" />
        <path class="part-line" d="M268 92h7m-7 8h7m-7 8h7m-7 8h7m-7 8h7m-7 8h7m-7 8h7m-7 8h7m-4 24v4m7-4v4" />
      `
    ),
    partGroup(
      "storage",
      partLabels.storage,
      selectedCategory,
      `
        <rect class="part-body" x="191" y="174" width="74" height="14" rx="4" />
        <circle class="part-center" cx="201" cy="181" r="2" />
        <path class="part-line" d="M211 181h36m6-4v8" />
      `
    ),
    partGroup(
      "gpu",
      partLabels.gpu,
      selectedCategory,
      `
        <rect class="part-body" x="126" y="198" width="154" height="29" rx="5" />
        <path class="part-line" d="M137 227v6m8-6v6m113-6v6m8-6v6" />
        ${
          hasGpu
            ? `<circle class="part-detail" cx="169" cy="212.5" r="9" />
               <circle class="part-detail" cx="201" cy="212.5" r="9" />
               <circle class="part-center" cx="169" cy="212.5" r="2" />
               <circle class="part-center" cx="201" cy="212.5" r="2" />`
            : `<path class="part-line" d="M151 213h102" />
               <text class="part-label part-label-small" x="202" y="216">GPU opcional</text>`
        }
      `,
      !hasGpu
    ),
    partGroup(
      "psu",
      partLabels.psu,
      selectedCategory,
      `
        <rect class="part-body" x="70" y="250" width="112" height="50" rx="7" />
        <circle class="part-detail" cx="112" cy="275" r="16" />
        <circle class="part-center" cx="112" cy="275" r="3" />
        <path class="fan-blade" d="M112 272c-1-6 3-9 7-8 1 4-1 7-7 8Zm3 4c6-1 9 3 8 7-4 1-7-1-8-7Zm-3 3c1 6-3 9-7 8-1-4 1-7 7-8Zm-3-4c-6 1-9-3-8-7 4-1 7 1 8 7Z" />
        <path class="part-line" d="M147 266h24m-24 7h24m-24 7h18" />
      `
    ),
  ];

  container.innerHTML = `
    <div class="diagram-heading">
      <div>
        <span class="diagram-kicker">Explora el interior</span>
        <strong>Tu PC, pieza a pieza</strong>
      </div>
      <span class="diagram-instruction">Pulsa un componente para ver sus datos</span>
    </div>
    <svg viewBox="0 0 402 326" aria-labelledby="pc-diagram-title pc-diagram-desc">
      <title id="pc-diagram-title">Esquema 2D de un ordenador de sobremesa</title>
      <desc id="pc-diagram-desc">Vista frontal de la caja abierta con placa base, procesador, disipador, memoria, SSD, gráfica y fuente seleccionables.</desc>
      <defs>
        <linearGradient id="case-panel-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="var(--color-surface)" />
          <stop offset="1" stop-color="var(--color-surface-elevated)" />
        </linearGradient>
      </defs>
      ${parts.join("")}
    </svg>
    <div class="diagram-legend" aria-hidden="true">
      <span><i class="legend-dot included"></i>Incluido</span>
      <span><i class="legend-dot optional"></i>Ampliación posible</span>
    </div>
  `;

  container.querySelectorAll("[data-cat]").forEach((el) => {
    const category = el.getAttribute("data-cat");
    el.addEventListener("click", () => onSelectCategory(category));
    el.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onSelectCategory(category);
      }
    });
  });
}
