// Esquema 2D del equipo. Cada pieza física es un grupo pulsable (data-slot) con su etiqueta.
// Las coordenadas vienen del diseño aprobado (viewBox 760 × 560).

import { escapeHtml } from "./format.js";
import { SLOT_LABEL, SLOT_NUMBER } from "./piece-copy.js";

const LABEL_POS = {
  cpu: { side: "left", y: 234, leaderY: 229 },
  storage: { side: "left", y: 280, leaderY: 275 },
  gpu: { side: "left", y: 373, leaderY: 368 },
  psu: { side: "left", y: 478, leaderY: 473 },
  cooler: { side: "right", y: 131, leaderY: 126 },
  ram: { side: "right", y: 234, leaderY: 229 },
  motherboard: { side: "right", y: 305, leaderY: 300 },
  case: { side: "right", y: 505, leaderY: 500 }
};

const LEADER_END = {
  cpu: 340,
  storage: 262,
  gpu: 246,
  psu: 290,
  cooler: 438,
  ram: 498,
  motherboard: 536,
  case: 560
};

const SHAPE_STYLE = { fill: "#aeaeb2" };

function labelFor(slot, built, reserveGpu) {
  const number = SLOT_NUMBER[slot];
  if (slot === "gpu" && !built) return `${number} · ${reserveGpu ? "Espacio para gráfica" : "Añadir gráfica"}`;
  return `${number} · ${SLOT_LABEL[slot]}`;
}

function partGroup(slot, shapes, label, { highlight, interactive, built, reserveGpu }) {
  const isSelected = highlight === slot;
  const attrs = interactive
    ? ` class="schematic-part${isSelected ? " is-selected" : ""}" data-slot="${slot}" role="button" tabindex="0" aria-label="${escapeHtml(label)}"`
    : "";
  const pos = LABEL_POS[slot];
  const x = pos.side === "left" ? 20 : 560;
  const hit = `<rect x="${x}" y="${pos.y - 24}" width="200" height="46" fill="transparent"/>`;
  return `<g${attrs}>${shapes}${labelGroup(slot, built, reserveGpu, highlight)}${interactive ? hit : ""}</g>`;
}

function labelGroup(slot, built, reserveGpu, highlight) {
  const pos = LABEL_POS[slot];
  const isSelected = highlight === slot;
  const x = pos.side === "left" ? 40 : 600;
  const leaderX1 = pos.side === "left" ? 186 : 596;
  const color = isSelected ? "#0071e3" : "#1d1d1f";
  const stroke = isSelected ? "#0071e3" : "#8e8e93";
  const label = labelFor(slot, built, reserveGpu);
  return `
    <line x1="${leaderX1}" y1="${pos.leaderY}" x2="${LEADER_END[slot]}" y2="${pos.leaderY}" stroke="${stroke}" stroke-width="2"/>
    <text x="${x}" y="${pos.y}" font-size="15" font-weight="600" fill="${color}">${escapeHtml(label)}</text>`;
}

export function renderSchematic(build, { highlight = null, reserveGpu = false, interactive = true } = {}) {
  const sel = (slot) => (highlight === slot ? ' stroke="#0071e3" stroke-width="3"' : "");
  const opts = { highlight, interactive, reserveGpu };
  const gpuShape = build.gpu
    ? `<rect x="246" y="340" width="276" height="56" rx="6" fill="#1d1d1f"${sel("gpu")}/>`
    : `<rect x="246" y="340" width="276" height="56" rx="6" fill="none" stroke="#0071e3" stroke-width="2" stroke-dasharray="8 6"/>`;
  const gpuHit = `<rect x="240" y="334" width="288" height="68" fill="transparent"/>`;
  const ramColor = highlight === "ram" ? "#0071e3" : "#1d1d1f";

  const parts = [
    partGroup("case", `<rect x="200" y="40" width="360" height="480" rx="28" fill="#fff" stroke="#c7c7cc" stroke-width="2"${sel("case")}/>`, SLOT_LABEL.case, opts),
    partGroup(
      "motherboard",
      `<rect x="236" y="80" width="300" height="380" rx="6" fill="#e5e5ea" stroke="#aeaeb2" stroke-width="2"${sel("motherboard")}/>
       <rect x="252" y="366" width="256" height="16" rx="3" fill="#aeaeb2"/>`,
      SLOT_LABEL.motherboard,
      opts
    ),
    partGroup(
      "cooler",
      `<rect x="332" y="96" width="106" height="60" rx="6" fill="#d2d2d7"${sel("cooler")}/>
       <rect x="336" y="156" width="98" height="26" rx="4" fill="#8e8e93"/>`,
      SLOT_LABEL.cooler,
      opts
    ),
    partGroup(
      "cpu",
      `<rect x="340" y="184" width="90" height="90" rx="8" fill="#aeaeb2"${sel("cpu")}/>
       <rect x="352" y="196" width="66" height="66" rx="6" fill="#636366"/>`,
      SLOT_LABEL.cpu,
      opts
    ),
    partGroup(
      "ram",
      `<rect x="474" y="140" width="10" height="170" rx="2" fill="${ramColor}"/>
       <rect x="488" y="140" width="10" height="170" rx="2" fill="${ramColor}"/>
       <rect x="468" y="134" width="30" height="182" fill="transparent"/>`,
      SLOT_LABEL.ram,
      opts
    ),
    partGroup(
      "storage",
      `<rect x="262" y="268" width="72" height="14" rx="3" fill="#1d1d1f"${sel("storage")}/>
       <rect x="256" y="262" width="84" height="26" fill="transparent"/>`,
      SLOT_LABEL.storage,
      opts
    ),
    partGroup("gpu", `${gpuShape}${gpuHit}`, labelFor("gpu", build.gpu, reserveGpu), { ...opts, built: build.gpu }),
    partGroup(
      "psu",
      `<rect x="290" y="432" width="190" height="82" rx="8" fill="#3a3a3c"${sel("psu")}/>
       <circle cx="385" cy="473" r="26" fill="#1d1d1f" stroke="#636366" stroke-width="2"/>`,
      SLOT_LABEL.psu,
      opts
    )
  ].join("");

  return `
  <svg class="schematic" viewBox="0 0 760 560" width="100%" role="group" aria-label="Esquema del equipo">
    ${parts}
  </svg>`;
}
