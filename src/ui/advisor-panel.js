import catalog from "../data/components.json" with { type: "json" };
import presetsData from "../data/presets.json" with { type: "json" };
import { buildConfiguration } from "../logic/advisor.js";
import { createStore } from "../logic/state.js";
import { renderPcDiagram } from "./pc-diagram.js";
import { renderComponentCard } from "./component-card.js";
import { renderCartSummary } from "./cart-summary.js";

const store = createStore({
  input: { ...presetsData.presets[0].input },
  selectedCategory: "cpu"
});

const presetBarEl = document.getElementById("preset-bar");
const formEl = document.getElementById("advisor-form");
const guardrailsEl = document.getElementById("guardrails-box");
const summaryEl = document.getElementById("summary-box");
const diagramEl = document.getElementById("pc-diagram");
const selectorEl = document.getElementById("component-selector");
const cardEl = document.getElementById("component-card");
const cartEl = document.getElementById("shopping-cart");

function renderPresets() {
  presetBarEl.innerHTML = presetsData.presets
    .map((p) => `<button type="button" data-preset="${p.id}">${p.label}</button>`)
    .join("");

  presetBarEl.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const found = presetsData.presets.find((p) => p.id === btn.getAttribute("data-preset"));
      if (found) {
        store.setState({ input: { ...found.input } });
      }
    });
  });
}

function renderForm(input) {
  formEl.innerHTML = `
    <div class="field">
      <label for="goal-select">Uso principal</label>
      <select id="goal-select">
        <option value="office" ${input.goal === "office" ? "selected" : ""}>Ofimatica y trabajo diario</option>
        <option value="local_ai" ${input.goal === "local_ai" ? "selected" : ""}>IA en local</option>
        <option value="gaming" ${input.goal === "gaming" ? "selected" : ""}>Juegos</option>
      </select>
    </div>

    <div class="field">
      <label for="budget-input">Presupuesto orientativo (EUR, opcional)</label>
      <input id="budget-input" type="number" min="300" step="50" value="${input.budget_eur ?? ""}" placeholder="Ej. 1000" />
    </div>

    <div class="field">
      <label for="upgradable-select">Ampliar manteniendo la base (opcional)</label>
      <select id="upgradable-select">
        <option value="unknown" ${input.wants_upgradable === null ? "selected" : ""}>No lo se aun</option>
        <option value="true" ${input.wants_upgradable === true ? "selected" : ""}>Si, quiero margen para ampliar</option>
        <option value="false" ${input.wants_upgradable === false ? "selected" : ""}>No necesariamente</option>
      </select>
    </div>

    <label class="checkbox-row">
      <input id="gpu-now-check" type="checkbox" ${input.want_gpu_now ? "checked" : ""} />
      Incluir tarjeta grafica dedicada desde el inicio
    </label>

    <label class="checkbox-row">
      <input id="light-quiet-check" type="checkbox" ${input.prefer_light_quiet ? "checked" : ""} />
      Priorizar caja ligera y funcionamiento silencioso
    </label>

    <div class="field">
      <label for="sata-input">Discos SATA antiguos a conservar</label>
      <input id="sata-input" type="number" min="0" max="6" value="${input.legacy_sata_drives ?? 0}" />
    </div>

    <label class="checkbox-row">
      <input id="dvi-check" type="checkbox" ${input.monitor_dvi_only ? "checked" : ""} />
      Mi monitor solo tiene entrada DVI
    </label>

    <label class="checkbox-row">
      <input id="optical-check" type="checkbox" ${input.needs_optical_drive ? "checked" : ""} />
      Necesito lector de CD/DVD
    </label>
  `;

  const updateInput = (patch) => {
    store.setState({ input: { ...store.getState().input, ...patch } });
  };

  document.getElementById("goal-select").addEventListener("change", (e) => {
    updateInput({ goal: e.target.value });
  });
  document.getElementById("budget-input").addEventListener("change", (e) => {
    const val = e.target.value ? Number(e.target.value) : null;
    updateInput({ budget_eur: val });
  });
  document.getElementById("upgradable-select").addEventListener("change", (e) => {
    const v = e.target.value;
    updateInput({ wants_upgradable: v === "unknown" ? null : v === "true" });
  });
  document.getElementById("gpu-now-check").addEventListener("change", (e) => {
    updateInput({ want_gpu_now: e.target.checked });
  });
  document.getElementById("light-quiet-check").addEventListener("change", (e) => {
    updateInput({ prefer_light_quiet: e.target.checked });
  });
  document.getElementById("sata-input").addEventListener("change", (e) => {
    updateInput({ legacy_sata_drives: Number(e.target.value || 0) });
  });
  document.getElementById("dvi-check").addEventListener("change", (e) => {
    updateInput({ monitor_dvi_only: e.target.checked });
  });
  document.getElementById("optical-check").addEventListener("change", (e) => {
    updateInput({ needs_optical_drive: e.target.checked });
  });
}

function renderAll(state) {
  const result = buildConfiguration(state.input, catalog);

  const alertHtml = [
    ...result.assumptions.map(
      (a) => `<div class="alert info"><strong>Supuesto aplicado:</strong> ${a}</div>`
    ),
    ...result.alerts.map(
      (al) => `<div class="alert ${al.level}">${al.message}</div>`
    )
  ].join("");
  guardrailsEl.innerHTML = alertHtml;

  summaryEl.innerHTML = `
    <strong>Resumen estimado:</strong> ~${result.totals.estimated_eur} EUR · consumo estimado ~${result.totals.estimated_watts} W
    <ul>
      ${result.upgradePlan.map((line) => `<li>${line}</li>`).join("")}
    </ul>
  `;

  renderPcDiagram(diagramEl, state.selectedCategory, (cat) => {
    store.setState({ selectedCategory: cat });
  });

  const categories = [
    { cat: "cpu", label: "CPU", item: result.build.cpu },
    { cat: "motherboard", label: "Placa", item: result.build.motherboard },
    { cat: "ram", label: "RAM", item: result.build.ram },
    { cat: "storage", label: "Disco", item: result.build.storage },
    { cat: "cooler", label: "Disipador", item: result.build.cooler },
    { cat: "psu", label: "Fuente", item: result.build.psu },
    { cat: "case", label: "Caja", item: result.build.case },
    { cat: "gpu", label: "GPU", item: result.build.gpu }
  ];

  selectorEl.innerHTML = categories
    .map(
      (c) =>
        `<button type="button" data-cat-btn="${c.cat}" class="${
          state.selectedCategory === c.cat ? "active" : ""
        }">${c.label}</button>`
    )
    .join("");

  selectorEl.querySelectorAll("[data-cat-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      store.setState({ selectedCategory: btn.getAttribute("data-cat-btn") });
    });
  });

  const activeEntry = categories.find((c) => c.cat === state.selectedCategory);
  renderComponentCard(cardEl, activeEntry?.item || null);

  renderCartSummary(cartEl, {
    result,
    selectedCategory: state.selectedCategory,
    onSelectCategory: (cat) => {
      store.setState({ selectedCategory: cat });
    },
    onToggleGpu: () => {
      const current = store.getState().input;
      store.setState({
        input: { ...current, want_gpu_now: !current.want_gpu_now }
      });
    }
  });
}

renderPresets();
store.subscribe((s) => {
  renderForm(s.input);
  renderAll(s);
});
renderForm(store.getState().input);
renderAll(store.getState());
