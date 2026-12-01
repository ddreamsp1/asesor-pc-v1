import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfiguration } from "../src/logic/advisor.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const catalog = JSON.parse(
  fs.readFileSync(path.join(rootDir, "src/data/components.json"), "utf8")
);
const cases = JSON.parse(
  fs.readFileSync(path.join(__dirname, "cases.json"), "utf8")
);

let failed = 0;

function checkToneAndFormat(item) {
  const requiredFields = [
    "id",
    "category",
    "name",
    "location_in_case",
    "what_it_does",
    "upgrade_note"
  ];
  for (const field of requiredFields) {
    if (!item[field] || String(item[field]).trim().length < 5) {
      return `Campo vacio o muy corto en ${item.id || "pieza"}: ${field}`;
    }
  }
  const t = item.tradeoffs || {};
  for (const k of ["power", "size", "price_tier", "heat", "noise"]) {
    if (!t[k]) {
      return `Falta tradeoff '${k}' en ${item.id}`;
    }
  }
  return null;
}

for (const item of catalog.components) {
  const err = checkToneAndFormat(item);
  if (err) {
    console.error("FAIL [format]:", err);
    failed++;
  }
}

for (const testCase of cases) {
  const res = buildConfiguration(testCase.input, catalog);
  const codes = res.alerts.map((a) => a.code);

  for (const expectedCode of testCase.expectAlertCodes || []) {
    if (!codes.includes(expectedCode)) {
      console.error(
        `FAIL [${testCase.id}]: se esperaba alerta ${expectedCode}, pero se obtuvo [${codes.join(", ")}]`
      );
      failed++;
    }
  }

  if (
    typeof testCase.expectAssumptionsCountMin === "number" &&
    res.assumptions.length < testCase.expectAssumptionsCountMin
  ) {
    console.error(
      `FAIL [${testCase.id}]: se esperaban al menos ${testCase.expectAssumptionsCountMin} supuestos, hubo ${res.assumptions.length}`
    );
    failed++;
  }

  console.log(`PASS [${testCase.id}] -> ${res.totals.estimated_eur} EUR | alertas: [${codes.join(", ")}]`);
}

if (failed > 0) {
  console.error(`\nTotal fallos: ${failed}`);
  process.exit(1);
} else {
  console.log(`\nTodos los evals (${cases.length} casos + formato de catalogo) pasaron.`);
}
