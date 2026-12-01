import catalog from "../data/components.json" with { type: "json" };
import presetsData from "../data/presets.json" with { type: "json" };
import { buildConfiguration } from "../logic/advisor.js";
import { createStore } from "../logic/state.js";
import { renderPcDiagram } from "./pc-diagram.js";
import { renderComponentCard } from "./component-card.js";
import { renderCartSummary } from "./cart-summary.js";

const store = createStore({
  input: { ...presetsData.presets[0].input },
  selectedCategory: "cpu",
  activeStep: 1
});

const presetBarEl = document.getElementById("preset-bar");
const formEl = document.getElementById("advisor-form");
const guardrailsEl = document.getElementById("guardrails-box");
const summaryEl = document.getElementById("summary-box");
const diagramEl = document.getElementById("pc-diagram");
const selectorEl = document.getElementById("component-selector");
const cardEl = document.getElementById("component-card");
const cartEl = document.getElementById("shopping-cart");

function renderPresets(activeInput) {
  presetBarEl.innerHTML = presetsData.presets
    .map((p) => {
      const isCurrent = JSON.stringify(p.input) === JSON.stringify(activeInput);
      return `<button type="button" data-preset="${p.id}" aria-pressed="${isCurrent}">${p.label}</button>`;
    })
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

function renderStepper(activeStep) {
  document.querySelectorAll(".step-btn").forEach((btn) => {
    const stepNum = Number(btn.getAttribute("data-step"));
    const isCurrent = stepNum === activeStep;
    btn.setAttribute("aria-pressed", String(isCurrent));
    btn.classList.toggle("active", isCurrent);
  });
}

function renderForm(input, activeStep) {
  renderStepper(activeStep);

  if (activeStep === 1) {
    formEl.innerHTML = `
      <div class="field">
        <label for="goal-select">1. Uso principal del ordenador</label>
        <select id="goal-select" aria-describedby="goal-help">
          <option value="office" ${input.goal === "office" ? "selected" : ""}>Ofimatica y trabajo diario</option>
          <option value="local_ai" ${input.goal === "local_ai" ? "selected" : ""}>IA en local</option>
          <option value="gaming" ${input.goal === "gaming" ? "selected" : ""}>Juegos</option>
        </select>
        <span id="goal-help" class="hint">La GPU dedicada se consulta en base a si vas a jugar o correr IA en local.</span>
      </div>

      <label class="checkbox-row">
        <input id="gpu-now-check" type="checkbox" ${input.want_gpu_now ? "checked" : ""} />
        <span>Incluir tarjeta grafica dedicada desde el inicio (recomendada si buscas IA local fluida o juegos exigentes)</span>
      </label>

      <div class="field">
        <label for="upgradable-select">Ampliar manteniendo la estructura base (opcional)</label>
        <select id="upgradable-select" aria-describedby="upg-help">
          <option value="unknown" ${input.wants_upgradable === null ? "selected" : ""}>No lo se aun</option>
          <option value="true" ${input.wants_upgradable === true ? "selected" : ""}>Si, quiero margen para ampliar</option>
          <option value="false" ${input.wants_upgradable === false ? "selected" : ""}>No necesariamente</option>
        </select>
        <span id="upg-help" class="hint">Si no lo sabes, dejamos una base estandar con ranuras libres.</span>
      </div>

      <div class="step-nav-footer">
        <span></span>
        <button type="button" id="next-step-btn">Siguiente: Compatibilidad</button>
      </div>
    `;

    document.getElementById("goal-select").addEventListener("change", (e) => {
      store.setState({ input: { ...store.getState().input, goal: e.target.value } });
    });
    document.getElementById("gpu-now-check").addEventListener("change", (e) => {
      store.setState({ input: { ...store.getState().input, want_gpu_now: e.target.checked } });
    });
    document.getElementById("upgradable-select").addEventListener("change", (e) => {
      const v = e.target.value;
      store.setState({
        input: { ...store.getState().input, wants_upgradable: v === "unknown" ? null : v === "true" }
      });
    });
    document.getElementById("next-step-btn").addEventListener("click", () => {
      store.setState({ activeStep: 2 });
    });
    return;
  }

  if (activeStep === 2) {
    formEl.innerHTML = `
      <label class="checkbox-row">
        <input id="light-quiet-check" type="checkbox" ${input.prefer_light_quiet ? "checked" : ""} />
        <span>Priorizar caja ligera y funcionamiento silencioso</span>
      </label>

      <div class="field">
        <label for="sata-input">Discos SATA antiguos a conservar</label>
        <input id="sata-input" type="number" min="0" max="6" value="${input.legacy_sata_drives ?? 0}" />
      </div>

      <label class="checkbox-row">
        <input id="dvi-check" type="checkbox" ${input.monitor_dvi_only ? "checked" : ""} />
        <span>Mi monitor solo tiene entrada DVI</span>
      </label>

      <label class="checkbox-row">
        <input id="optical-check" type="checkbox" ${input.needs_optical_drive ? "checked" : ""} />
        <span>Necesito lector de CD/DVD</span>
      </label>

      <div class="step-nav-footer">
        <button type="button" id="prev-step-btn">Anterior: Uso y base</button>
        <button type="button" id="next-step-btn">Siguiente: Presupuesto</button>
      </div>
    `;

    document.getElementById("light-quiet-check").addEventListener("change", (e) => {
      store.setState({ input: { ...store.getState().input, prefer_light_quiet: e.target.checked } });
    });
    document.getElementById("sata-input").addEventListener("change", (e) => {
      store.setState({ input: { ...store.getState().input, legacy_sata_drives: Number(e.target.value || 0) } });
    });
    document.getElementById("dvi-check").addEventListener("change", (e) => {
      store.setState({ input: { ...store.getState().input, monitor_dvi_only: e.target.checked } });
    });
    document.getElementById("optical-check").addEventListener("change", (e) => {
      store.setState({ input: { ...store.getState().input, needs_optical_drive: e.target.checked } });
    });
    document.getElementById("prev-step-btn").addEventListener("click", () => {
      store.setState({ activeStep: 1 });
    });
    document.getElementById("next-step-btn").addEventListener("click", () => {
      store.setState({ activeStep: 3 });
    });
    return;
  }

  formEl.innerHTML = `
    <div class="field">
      <label for="budget-input">Presupuesto orientativo (EUR, opcional)</label>
      <input
        id="budget-input"
        type="number"
        min="300"
        step="50"
        value="${input.budget_eur ?? ""}"
        placeholder="Ej. 1000"
        aria-describedby="budget-help"
      />
      <span id="budget-help" class="hint">Compara el total estimado frente a tu limite deseado.</span>
    </div>

    <div class="step-nav-footer">
      <button type="button" id="prev-step-btn">Anterior: Compatibilidad</button>
      <button type="button" id="reset-step-btn">Volver al paso 1</button>
    </div>
  `;

  document.getElementById("budget-input").addEventListener("change", (e) => {
    const val = e.target.value ? Number(e.target.value) : null;
    store.setState({ input: { ...store.getState().input, budget_eur: val } });
  });
  document.getElementById("prev-step-btn").addEventListener("click", () => {
    store.setState({ activeStep: 2 });
  });
  document.getElementById("reset-step-btn").addEventListener("click", () => {
    store.setState({ activeStep: 1 });
  });
}

function badgeForLevel(level) {
  if (level === "error") return "[Bloqueo]";
  if (level === "warning") return "[Aviso]";
  return "[Nota]";
}

function renderAll(state) {
  const result = buildConfiguration(state.input, catalog);
  renderPresets(state.input);

  const alertHtml = [
    ...result.assumptions.map(
      (a) => `<div class="alert info"><span class="alert-badge">[Supuesto]</span> ${a}</div>`
    ),
    ...result.alerts.map(
      (al) => `<div class="alert ${al.level}"><span class="alert-badge">${badgeForLevel(al.level)}</span> ${al.message}</div>`
    )
  ].join("");

  guardrailsEl.innerHTML =
    alertHtml || `<div class="alert info"><span class="alert-badge">[OK]</span> Sin alertas activas para esta combinacion.</div>`;

  summaryEl.innerHTML = `
    <strong>Coste estimado:</strong> ~${result.totals.estimated_eur} EUR · <strong>Consumo base estimado:</strong> ~${result.totals.estimated_watts} W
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
    .map((c) => {
      const active = state.selectedCategory === c.cat;
      return `<button type="button" data-cat-btn="${c.cat}" aria-pressed="${active}">${c.label}</button>`;
    })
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

document.querySelectorAll(".step-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    store.setState({ activeStep: Number(btn.getAttribute("data-step")) });
  });
});

store.subscribe((s) => {
  renderForm(s.input, s.activeStep);
  renderAll(s);
});

renderForm(store.getState().input, store.getState().activeStep);
renderAll(store.getState());
