// Esquema 2D del equipo. Cada pieza tiene una zona pulsable (data-slot) y puede resaltarse.
// Las coordenadas vienen del diseño aprobado (viewBox 760 × 560).

import { escapeHtml, formatEur } from "./format.js";

const LEFT_LABELS = [
  { slot: "cpu", y: 234, leaderY: 229, hit: [20, 212, 180, 48] },
  { slot: "storage", y: 280, leaderY: 275, hit: [20, 262, 180, 40] },
  { slot: "gpu", y: 373, leaderY: 368, hit: [20, 350, 180, 46] },
  { slot: "psu", y: 478, leaderY: 473, hit: [20, 456, 180, 40] }
];

const RIGHT_LABELS = [
  { slot: "cooler", y: 131, leaderY: 126, hit: [560, 110, 180, 40] },
  { slot: "ram", y: 234, leaderY: 229, hit: [560, 212, 180, 40] },
  { slot: "motherboard", y: 305, leaderY: 300, hit: [560, 284, 180, 40] },
  { slot: "case", y: 505, leaderY: 500, hit: [560, 484, 180, 40] }
];

const NAMES = {
  cpu: "Procesador",
  storage: "Disco",
  gpu: "Gráfica",
  psu: "Fuente",
  cooler: "Disipador",
  ram: "Memoria",
  motherboard: "Placa base",
  case: "Caja"
};

const priceText = (item) =>
  item && typeof item.specs?.price_eur === "number" ? formatEur(item.specs.price_eur) : "—";

function labelGroup(entry, build, highlight, reserveGpu) {
  const isHighlighted = highlight === entry.slot;
  const item = build[entry.slot];
  const isMissing = entry.slot === "gpu" && !item;
  const titleColor = isHighlighted ? "#0071e3" : "#1d1d1f";
  const priceColor = isHighlighted ? "#0071e3" : "#6e6e73";
  const left = entry.hit[0] <= 100;
  const x = left ? 40 : 600;
  const leaderX1 = left ? 186 : 596;
  const leaderX2 = left ? (entry.slot === "psu" ? 290 : entry.slot === "storage" ? 262 : entry.slot === "gpu" ? 246 : 340) : (entry.slot === "case" ? 560 : entry.slot === "motherboard" ? 536 : entry.slot === "ram" ? 498 : 438);
  const stroke = isHighlighted ? "#0071e3" : "#8e8e93";
  const priceLabel = isMissing ? (reserveGpu ? "Espacio reservado" : "Sin gráfica") : priceText(item);
  const titleLabel = isMissing && reserveGpu ? "Espacio para gráfica" : NAMES[entry.slot];

  return `
    <g class="schematic-part" data-slot="${entry.slot}" role="button" tabindex="0" aria-label="${escapeHtml(NAMES[entry.slot])}">
      <rect x="${entry.hit[0]}" y="${entry.hit[1]}" width="${entry.hit[2]}" height="${entry.hit[3]}" fill="transparent"/>
      <line x1="${leaderX1}" y1="${entry.leaderY}" x2="${leaderX2}" y2="${entry.leaderY}" stroke="${stroke}" stroke-width="2"/>
      <text x="${x}" y="${entry.y}" font-size="15" font-weight="600" fill="${titleColor}">${escapeHtml(titleLabel)}</text>
      <text x="${x}" y="${entry.y + 20}" font-size="14" fill="${priceColor}">${escapeHtml(priceLabel)}</text>
    </g>`;
}

export function renderSchematic(build, { highlight = null, reserveGpu = false } = {}) {
  const gpuFrame = build.gpu
    ? `<rect x="246" y="340" width="276" height="56" rx="6" fill="#1d1d1f" ${highlight === "gpu" ? 'stroke="#0071e3" stroke-width="3"' : ""}/>`
    : `<rect x="246" y="340" width="276" height="56" rx="6" fill="none" stroke="#0071e3" stroke-width="2" stroke-dasharray="8 6"/>`;
  const cpuHighlight = highlight === "cpu" ? 'stroke="#0071e3" stroke-width="3"' : "";
  const ramHighlight = highlight === "ram" ? "#0071e3" : "#1d1d1f";
  const coolerHighlight = highlight === "cooler" ? 'stroke="#0071e3" stroke-width="3"' : "";
  const boardHighlight = highlight === "motherboard" ? 'stroke="#0071e3" stroke-width="3"' : 'stroke="#aeaeb2"';
  const caseHighlight = highlight === "case" ? 'stroke="#0071e3" stroke-width="3"' : 'stroke="#c7c7cc"';

  return `
  <svg class="schematic" viewBox="0 0 760 560" width="100%" role="group" aria-label="Esquema del equipo">
    <rect x="200" y="40" width="360" height="480" rx="28" fill="#fff" ${caseHighlight} stroke-width="2"/>
    <rect x="236" y="80" width="300" height="380" rx="6" fill="#e5e5ea" ${boardHighlight} stroke-width="2"/>
    <rect x="252" y="366" width="256" height="16" rx="3" fill="#aeaeb2"/>
    <rect x="332" y="96" width="106" height="60" rx="6" fill="#d2d2d7" ${coolerHighlight}/>
    <rect x="336" y="156" width="98" height="26" rx="4" fill="#8e8e93"/>
    <rect x="340" y="184" width="90" height="90" rx="8" fill="#aeaeb2" ${cpuHighlight}/>
    <rect x="352" y="196" width="66" height="66" rx="6" fill="#636366"/>
    <rect x="474" y="140" width="10" height="170" rx="2" fill="${ramHighlight}"/>
    <rect x="488" y="140" width="10" height="170" rx="2" fill="${ramHighlight}"/>
    <rect x="262" y="268" width="72" height="14" rx="3" fill="#1d1d1f"/>
    <rect x="246" y="340" width="276" height="56" rx="6" fill="none" stroke="none"/>
    ${gpuFrame}
    <rect x="290" y="432" width="190" height="82" rx="8" fill="#3a3a3c"/>
    <circle cx="385" cy="473" r="26" fill="#1d1d1f" stroke="#636366" stroke-width="2"/>
    ${[...LEFT_LABELS, ...RIGHT_LABELS].map((entry) => labelGroup(entry, build, highlight, reserveGpu)).join("")}
  </svg>`;
}
