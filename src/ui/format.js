// Utilidades de formato compartidas por los componentes de la interfaz.

const HTML_ENTITIES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => HTML_ENTITIES[character]);
}

// Formato español fijo (miles con punto, decimales con coma), independiente del navegador.
export function formatEur(value) {
  const [integer, decimals] = Math.abs(Number(value)).toFixed(2).split(".");
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${Number(value) < 0 ? "−" : ""}${grouped},${decimals} €`;
}
