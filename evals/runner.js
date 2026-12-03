import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfiguration } from "../src/logic/advisor.js";

const evalsDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(evalsDir, "..");

const readJson = (filePath) => JSON.parse(fs.readFileSync(filePath, "utf8"));

const catalog = {
  ...readJson(path.join(rootDir, "src/data/components.json")),
  priceCatalog: readJson(path.join(rootDir, "src/data/catalog.json"))
};
const cases = readJson(path.join(evalsDir, "cases.json"));

const VALID_CATEGORIES = new Set([
  "cpu",
  "motherboard",
  "ram",
  "storage",
  "cooler",
  "psu",
  "case",
  "gpu"
]);
const REQUIRED_TEXT_FIELDS = ["id", "name", "location_in_case", "what_it_does", "upgrade_note"];
const REQUIRED_TRADEOFFS = ["power", "size", "price_tier", "heat", "noise"];
const MIN_TEXT_LENGTH = 5;

function checkComponentFormat(item) {
  const label = item.id || "pieza";

  if (!VALID_CATEGORIES.has(item.category)) {
    return `Categoría no válida en ${label}: ${item.category}`;
  }
  for (const field of REQUIRED_TEXT_FIELDS) {
    if (!item[field] || String(item[field]).trim().length < MIN_TEXT_LENGTH) {
      return `Campo vacío o muy corto en ${label}: ${field}`;
    }
  }
  const tradeoffs = item.tradeoffs || {};
  for (const key of REQUIRED_TRADEOFFS) {
    if (!tradeoffs[key]) {
      return `Falta tradeoff '${key}' en ${label}`;
    }
  }
  return null;
}

function checkCase(testCase) {
  const result = buildConfiguration(testCase.input, catalog);
  const codes = result.alerts.map((alert) => alert.code);
  const errors = [];

  for (const expected of testCase.expectAlertCodes || []) {
    if (!codes.includes(expected)) {
      errors.push(`se esperaba alerta ${expected}, pero se obtuvo [${codes.join(", ")}]`);
    }
  }

  const minAssumptions = testCase.expectAssumptionsCountMin;
  if (typeof minAssumptions === "number" && result.assumptions.length < minAssumptions) {
    errors.push(`se esperaban al menos ${minAssumptions} supuestos, hubo ${result.assumptions.length}`);
  }

  return {
    errors,
    summary: `${result.totals.estimated_eur} EUR | alertas: [${codes.join(", ")}]`
  };
}

const formatErrors = catalog.components
  .map((item) => checkComponentFormat(item))
  .filter(Boolean)
  .map((message) => `FAIL [format]: ${message}`);

const caseErrors = [];
for (const testCase of cases) {
  const { errors, summary } = checkCase(testCase);
  if (errors.length) {
    caseErrors.push(...errors.map((message) => `FAIL [${testCase.id}]: ${message}`));
  } else {
    console.log(`PASS [${testCase.id}] -> ${summary}`);
  }
}

const failures = [...formatErrors, ...caseErrors];
for (const message of failures) console.error(message);

if (failures.length > 0) {
  console.error(`\nTotal fallos: ${failures.length}`);
  process.exit(1);
}
console.log(`\nTodos los evals (${cases.length} casos + formato de catálogo) pasaron.`);
