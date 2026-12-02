import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(scriptDir, "..");
const sourcePath = path.join(rootDir, "src", "data", "life-informatica-sources.json");
const snapshotPath = path.join(rootDir, "src", "data", "life-informatica-products.json");
const source = JSON.parse(await readFile(sourcePath, "utf8"));
const productIds = [
  ...new Set([
    ...Object.values(source.component_options).flat(),
    ...Object.values(source.future_options || {}).flat()
  ])
];
const endpoint = new URL(source.base_url);

if (endpoint.protocol !== "https:" || endpoint.hostname !== "lifeinformatica.com") {
  throw new Error("La fuente de precios debe ser la API oficial de Life Informàtica.");
}

endpoint.searchParams.set("include", productIds.join(","));
endpoint.searchParams.set("per_page", String(productIds.length));

const response = await fetch(endpoint, {
  headers: { Accept: "application/json" },
  signal: AbortSignal.timeout(30000)
});

if (!response.ok) {
  throw new Error(`Life Informàtica respondió con HTTP ${response.status}.`);
}

const responseProducts = await response.json();
if (!Array.isArray(responseProducts)) {
  throw new Error("La respuesta de Life Informàtica no tiene el formato esperado.");
}

const decodeEntities = (text) =>
  text
    .replace(/&amp;#8211;|&#8211;/gi, "–")
    .replace(/&amp;#8212;|&#8212;/gi, "—")
    .replace(/&amp;#8217;|&#8217;/gi, "’")
    .replace(/&amp;#8243;|&#8243;/gi, "″")
    .replace(/&amp;nbsp;|&nbsp;/gi, " ")
    .replace(/&amp;quot;|&quot;/gi, '"')
    .replace(/&amp;/gi, "&")
    .replace(/&#(\d+);/g, (_, value) => String.fromCodePoint(Number(value)));

const products = {};
for (const item of responseProducts) {
  if (!productIds.includes(item.id)) continue;
  const parsedPrice = Number(item.prices?.price);
  const minorUnit = Number(item.prices?.currency_minor_unit);
  const price =
    Number.isFinite(parsedPrice) && parsedPrice > 0 && Number.isInteger(minorUnit)
      ? parsedPrice / 10 ** minorUnit
      : null;
  let url = null;
  try {
    const productUrl = new URL(item.permalink);
    if (productUrl.protocol === "https:" && productUrl.hostname === "lifeinformatica.com") {
      url = productUrl.href;
    }
  } catch {
    url = null;
  }

  if (!item.id || !item.name || !url || typeof item.is_in_stock !== "boolean") {
    throw new Error(`La ficha de Life Informàtica ${item.id ?? "(sin ID)"} está incompleta.`);
  }

  const weight = Number.parseFloat(item.weight);
  const dimensions = {};
  for (const [key, value] of Object.entries(item.dimensions || {})) {
    const parsed = Number.parseFloat(value);
    if (Number.isFinite(parsed) && parsed > 0) dimensions[key] = parsed;
  }

  products[String(item.id)] = {
    id: item.id,
    name: decodeEntities(item.name).replace(/<[^>]*>/g, "").trim(),
    sku: typeof item.sku === "string" ? item.sku : "",
    brand: source.brands[String(item.id)] || "",
    url,
    price_eur: price,
    in_stock: item.is_in_stock,
    weight_kg: Number.isFinite(weight) && weight > 0 ? weight : null,
    dimensions_cm: dimensions,
    specs: source.product_facts[String(item.id)] || {}
  };
}

const missingIds = productIds.filter((id) => !products[String(id)]);
if (missingIds.length) {
  throw new Error(`La API no devolvió todos los productos configurados: ${missingIds.join(", ")}.`);
}

const snapshot = {
  retailer: "Life Informàtica",
  source_url: "https://lifeinformatica.com/",
  last_checked_at: new Date().toISOString(),
  component_options: source.component_options,
  future_options: source.future_options || {},
  products
};

await writeFile(snapshotPath, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
console.log(`Actualizados ${Object.keys(products).length} productos; consulta ${snapshot.last_checked_at}.`);
