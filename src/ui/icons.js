// Iconos de línea para cada tipo de pieza. Trazo en currentColor, 24 × 24.

const SVG = (body) =>
  `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

const ICONS = {
  cpu: SVG(`<rect x="7" y="7" width="10" height="10" rx="1.5"/><rect x="10" y="10" width="4" height="4"/><path d="M9 4v3M12 4v3M15 4v3M9 17v3M12 17v3M15 17v3M4 9h3M4 12h3M4 15h3M17 9h3M17 12h3M17 15h3"/>`),
  motherboard: SVG(`<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><rect x="6" y="6" width="5" height="5"/><path d="M13 6h5M13 9h5M6 14h12M6 17h7"/>`),
  ram: SVG(`<rect x="2.5" y="8" width="19" height="8" rx="1"/><path d="M6 8v-2M10 8v-2M14 8v-2M18 8v-2M5 12h2M9 12h2M13 12h2M17 12h2"/>`),
  storage: SVG(`<rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 12h6M16 12h1"/>`),
  cooler: SVG(`<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/><path d="M12 10c0-3 2-4 3-3M14 12c3 0 4 2 3 3M12 14c0 3-2 4-3 3M10 12c-3 0-4-2-3-3"/>`),
  psu: SVG(`<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="15" cy="12" r="3.5"/><path d="M6 9h3M6 12h3M6 15h3"/>`),
  case: SVG(`<rect x="5.5" y="2.5" width="13" height="19" rx="2"/><circle cx="12" cy="7" r="1"/><path d="M8.5 12h7M8.5 15h7M8.5 18h4"/>`),
  gpu: SVG(`<rect x="2.5" y="7" width="19" height="10" rx="1.5"/><circle cx="8" cy="12" r="2.5"/><circle cx="16" cy="12" r="2.5"/><path d="M4.5 17v2M19.5 17v2"/>`)
};

export function iconFor(slot) {
  return ICONS[slot] || "";
}
