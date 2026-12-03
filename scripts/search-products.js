// Busca productos en la tienda configurada y muestra sus IDs, precios y stock.
// No modifica ningún fichero: sirve para elegir IDs que luego se añaden a catalog-source.json.
// Uso: node scripts/search-products.js "Intel Core i5"

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const sourcePath = path.join(scriptDir, "..", "src", "data", "catalog-source.json");
const source = JSON.parse(await readFile(sourcePath, "utf8"));

const term = process.argv.slice(2).join(" ").trim();
if (!term) {
  throw new Error("Indica un término de búsqueda.");
}

const endpoint = new URL(source.base_url);
if (endpoint.protocol !== "https:") {
  throw new Error("La fuente de precios debe usar HTTPS.");
}
endpoint.searchParams.set("search", term);
endpoint.searchParams.set("per_page", "20");

const response = await fetch(endpoint, {
  headers: { Accept: "application/json" },
  signal: AbortSignal.timeout(30000)
});
if (!response.ok) {
  throw new Error(`La fuente de precios respondió con HTTP ${response.status}.`);
}

const items = await response.json();
if (!Array.isArray(items)) {
  throw new Error("La respuesta de la fuente de precios no tiene el formato esperado.");
}

const rows = items.map((item) => {
  const parsed = Number(item.prices?.price);
  const minorUnit = Number(item.prices?.currency_minor_unit);
  const price =
    Number.isFinite(parsed) && parsed > 0 && Number.isInteger(minorUnit)
      ? (parsed / 10 ** minorUnit).toFixed(2)
      : "-";
  const name = String(item.name || "").replace(/<[^>]*>/g, "").trim();
  return `| ${item.id} | ${name} | ${price} | ${item.is_in_stock ? "sí" : "no"} |`;
});

const table = ["| ID | Producto | Precio (€) | En stock |", "| --- | --- | --- | --- |", ...rows];
console.log(`Resultados para "${term}": ${items.length}\n`);
console.log(table.join("\n"));
