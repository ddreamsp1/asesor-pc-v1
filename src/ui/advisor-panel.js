// Controlador del asesor: guarda el estado, decide la pantalla y responde a los clics.
// Flujo: uso → ordenador propuesto → espacio para gráfica → ordenador final → detalle de pieza.

import components from "../data/components.json" with { type: "json" };
import priceCatalog from "../data/catalog.json" with { type: "json" };
import presetsData from "../data/presets.json" with { type: "json" };
import { buildConfiguration } from "../logic/advisor.js";
import { normalizeInput } from "../logic/input.js";
import { planParts } from "../logic/selection.js";
import { candidatesFor } from "../logic/catalog.js";
import { rebalanceBuild } from "../logic/compatibility.js";
import { createStore } from "../logic/state.js";
import { renderSchematic } from "./schematic.js";
import { PIECE_COPY, SLOT_LABEL, SLOT_ORDER } from "./piece-copy.js";
import { escapeHtml, formatEur } from "./format.js";

const CATALOG = { components: components.components ?? components, priceCatalog };

const GOALS = [
  {
    id: "office",
    title: "Trabajo y ofimática",
    desc: "Navegar, documentos y varias ventanas a la vez. Silencioso y de bajo consumo."
  },
  {
    id: "local_ai",
    title: "IA en local",
    desc: "Ejecutar modelos de IA en tu propio equipo. Necesita memoria y, según el caso, una gráfica."
  },
  {
    id: "gaming",
    title: "Juegos",
    desc: "Rendimiento gráfico para títulos actuales. Necesita una tarjeta gráfica dedicada."
  }
];

const store = createStore({
  step: "uso",
  input: { ...presetsData.presets[1].input },
  reserveGpu: true,
  overrides: {},
  slot: null,
  showSummary: false,
  notice: null
});

const stage = document.getElementById("stage-view");

// --- Cálculo ------------------------------------------------------------------

function view(state) {
  const plan = planParts(normalizeInput(state.input).input);
  const componentIdFor = (slot) => (slot === "gpu" ? plan.optionalGpu : plan[slot]);
  const optionsFor = (slot) => {
    const id = componentIdFor(slot);
    return id ? candidatesFor(id, CATALOG) : [];
  };
  const result = buildConfiguration(state.input, CATALOG, state.overrides);
  return { result, componentIdFor, optionsFor };
}

const totalOf = (build) =>
  Object.values(build).reduce((sum, part) => sum + (typeof part?.specs?.price_eur === "number" ? part.specs.price_eur : 0), 0);

const shortName = (part) => (part?.name || "").split("|")[0].trim();
const brandOf = (part) => part?.brand || part?.source?.brand || "";
const modelLine = (part) => {
  const brand = brandOf(part);
  const name = shortName(part);
  if (!brand || name.toLowerCase().startsWith(brand.toLowerCase())) return name;
  return `${brand} · ${name}`;
};

const signedEur = (delta) => {
  if (Math.abs(delta) < 0.005) return "Mismo precio";
  return delta > 0 ? `+${formatEur(delta)}` : `−${formatEur(Math.abs(delta))}`;
};

// --- Piezas de texto ----------------------------------------------------------

function header(label) {
  return `
    <header class="app-header">
      <span class="brand">Asesor PC</span>
      <span class="step-label">${escapeHtml(label)}</span>
    </header>`;
}

function alertsList(result) {
  const items = result.alerts.slice(0, 3);
  if (!items.length) return "";
  return `
    <ul class="notes">
      ${items.map((a) => `<li class="note note-${escapeHtml(a.level)}">${escapeHtml(a.message)}</li>`).join("")}
    </ul>`;
}

// --- Pantallas ----------------------------------------------------------------

function screenUso(state) {
  return `
    <section class="screen">
      ${header("Paso 1 de 3")}
      <div class="screen-intro">
        <h1>¿Para qué vas a usar tu ordenador?</h1>
        <p class="lead">Elige lo que más se parezca a tu día a día.</p>
      </div>
      <div class="choice-row">
        ${GOALS.map(
          (goal) => `
          <button type="button" class="choice ${state.input.goal === goal.id ? "is-selected" : ""}"
            data-action="goal" data-value="${goal.id}" aria-pressed="${state.input.goal === goal.id}">
            <span class="choice-title">${escapeHtml(goal.title)}</span>
            <span class="choice-desc">${escapeHtml(goal.desc)}</span>
          </button>`
        ).join("")}
      </div>
      <footer class="screen-footer">
        <span></span>
        <button type="button" class="cta" data-action="go" data-to="ordenador">Continuar</button>
      </footer>
    </section>`;
}

function configurationList(result) {
  return SLOT_ORDER.filter((slot) => result.build[slot])
    .map(
      (slot) => `
      <div class="row">
        <div>
          <div class="cat">${escapeHtml(SLOT_LABEL[slot])}</div>
          <div class="model">${escapeHtml(modelLine(result.build[slot]))}</div>
        </div>
        <span class="price">${formatEur(result.build[slot].specs.price_eur)}</span>
      </div>`
    )
    .join("");
}

function screenOrdenador(state, v, isFinal) {
  const { result } = v;
  const pieces = SLOT_ORDER.filter((slot) => result.build[slot]).length;
  const reservedNote = state.reserveGpu ? " · espacio reservado para gráfica" : "";
  return `
    <section class="screen">
      ${header(isFinal ? "Tu ordenador" : "Paso 2 de 3")}
      ${state.notice ? `<div class="notice" role="status">${escapeHtml(state.notice)}</div>` : ""}
      <div class="split">
        <section class="panel panel-visual">
          ${renderSchematic(result.build, { reserveGpu: state.reserveGpu })}
          <span class="caption">Toca una pieza para ver qué hace y cómo cambiarla.</span>
        </section>
        <section class="panel panel-list">
          <div class="panel-head">
            <span class="panel-title">Tu configuración</span>
            <span class="muted">${pieces} piezas</span>
          </div>
          ${configurationList(result)}
          <div class="total-block">
            <div class="total-line">
              <span class="muted">Total estimado</span>
              <span class="total">${formatEur(result.totals.estimated_eur)}</span>
            </div>
            <span class="muted small">${result.totals.estimated_watts} W estimados · Precios de demostración${escapeHtml(reservedNote)}</span>
            ${alertsList(result)}
          </div>
          <div class="screen-footer compact">
            <button type="button" class="link" data-action="change-use">Cambiar uso</button>
            ${
              isFinal
                ? `<button type="button" class="cta" data-action="go" data-to="espacio">Cambiar espacio para gráfica</button>`
                : `<button type="button" class="cta" data-action="go" data-to="espacio">Continuar</button>`
            }
          </div>
        </section>
      </div>
    </section>`;
}

function screenEspacio(state, v) {
  const yes = state.reserveGpu;
  return `
    <section class="screen">
      ${header("Paso 3 de 3")}
      <div class="screen-intro">
        <h1>¿Dejamos sitio para una gráfica?</h1>
        <p class="lead">No la compras ahora. Solo decides si la caja y la fuente quedan preparadas para añadirla más adelante.</p>
      </div>
      <div class="split">
        <section class="panel panel-visual">
          ${renderSchematic(v.result.build, { reserveGpu: yes })}
        </section>
        <section class="stack">
          <button type="button" class="choice wide ${yes ? "is-selected" : ""}" data-action="reserve" data-value="yes" aria-pressed="${yes}">
            <span class="choice-title">Sí, dejar espacio</span>
            <span class="choice-desc">La caja admite gráficas de hasta 310 mm. La fuente de 850 W tiene margen para una tarjeta de unos 180 W.</span>
          </button>
          <button type="button" class="choice wide ${!yes ? "is-selected" : ""}" data-action="reserve" data-value="no" aria-pressed="${!yes}">
            <span class="choice-title">No, no lo necesito</span>
            <span class="choice-desc">Tu configuración queda como está, sin espacio reservado.</span>
          </button>
          <div class="screen-footer compact">
            <span class="muted">Total sin cambios: <strong>${formatEur(v.result.totals.estimated_eur)}</strong></span>
            <button type="button" class="cta" data-action="go" data-to="final">Ver mi ordenador final</button>
          </div>
        </section>
      </div>
    </section>`;
}

function alternativeStatus(rebalanced) {
  if (rebalanced.unresolved.length) return "No encaja y no hay alternativa en el catálogo";
  if (rebalanced.changes.length) {
    return `Cambia también: ${rebalanced.changes.map((c) => SLOT_LABEL[c.slot].toLowerCase()).join(", ")}`;
  }
  return "Encaja con tu equipo";
}

function alternativesBlock(state, v, slot) {
  const current = v.result.build[slot];
  const options = v.optionsFor(slot);
  if (!options.length) {
    return `<p class="muted">No hay otras opciones en el catálogo para esta pieza.</p>`;
  }
  const baseTotal = totalOf(v.result.build);
  return options
    .map((candidate) => {
      const isCurrent = current?.source?.product_id === candidate.source.product_id;
      const rebalanced = isCurrent
        ? null
        : rebalanceBuild(v.result.build, slot, candidate, v.optionsFor);
      const delta = rebalanced ? totalOf(rebalanced.build) - baseTotal : 0;
      const blocked = rebalanced?.unresolved.length > 0;
      return `
        <div class="alt ${isCurrent ? "is-current" : ""}">
          <div class="alt-info">
            <span class="alt-name">${escapeHtml(modelLine(candidate))}</span>
            <span class="muted small">${isCurrent ? "Pieza actual" : escapeHtml(alternativeStatus(rebalanced))}</span>
          </div>
          <span class="alt-price">${formatEur(candidate.specs.price_eur)}${isCurrent ? "" : ` · ${escapeHtml(signedEur(delta))}`}</span>
          ${
            isCurrent
              ? ""
              : `<button type="button" class="pill" data-action="alt" data-slot="${slot}" data-product="${candidate.source.product_id}" ${blocked ? "disabled" : ""}>Cambiar</button>`
          }
        </div>`;
    })
    .join("");
}

function screenPieza(state, v) {
  const slot = state.slot;
  const label = SLOT_LABEL[slot];
  const item = v.result.build[slot];
  const copy = PIECE_COPY[slot];
  const title = item ? shortName(item) : "Sin gráfica dedicada";
  const price = item ? formatEur(item.specs.price_eur) : "Sin coste";

  const summaryCount = SLOT_ORDER.filter((s) => v.result.build[s]).length;
  const summaryList = state.showSummary
    ? `<section class="panel summary-open">${configurationList(v.result)}</section>`
    : "";

  return `
    <section class="screen">
      ${header(`Tu ordenador · ${label}`)}
      ${state.notice ? `<div class="notice" role="status">${escapeHtml(state.notice)}</div>` : ""}
      <div class="split">
        <section class="panel panel-visual">
          ${renderSchematic(v.result.build, { highlight: slot, reserveGpu: state.reserveGpu })}
        </section>
        <section class="panel panel-detail">
          <div class="detail-head">
            <span class="muted">${escapeHtml(label)} · ${escapeHtml(price)}</span>
            <h1>${escapeHtml(title)}</h1>
          </div>
          ${[
            ["Qué hace", copy.what],
            ["Dónde va", copy.where],
            ["Si la cambias más adelante", copy.change],
            ["Lo que notarás", copy.notice]
          ]
            .map(
              ([heading, text]) => `
              <div class="detail-block">
                <span class="muted small">${escapeHtml(heading)}</span>
                <p>${escapeHtml(text)}</p>
              </div>`
            )
            .join("")}
          <div class="detail-block">
            <span class="muted small">${item ? "Cambiar pieza" : "Añadir gráfica"}</span>
            <div class="alts">${alternativesBlock(state, v, slot)}</div>
          </div>
          <div class="screen-footer compact">
            <button type="button" class="link" data-action="back">Volver a mi ordenador</button>
            <button type="button" class="cta" data-action="next">Siguiente pieza</button>
          </div>
        </section>
      </div>
      ${summaryList}
      <div class="summary-bar">
        <span>Tu configuración · ${summaryCount} piezas${state.reserveGpu ? " · espacio reservado para gráfica" : ""}</span>
        <button type="button" class="summary-toggle" data-action="toggle-summary" aria-expanded="${state.showSummary}">
          <strong>${formatEur(v.result.totals.estimated_eur)}</strong>
          <span>${state.showSummary ? "Ocultar resumen ↓" : "Ver resumen ↑"}</span>
        </button>
      </div>
    </section>`;
}

// --- Renderizado y eventos ----------------------------------------------------

let lastStep = null;

function render(state) {
  const v = view(state);
  const screens = {
    uso: () => screenUso(state),
    ordenador: () => screenOrdenador(state, v, false),
    espacio: () => screenEspacio(state, v),
    final: () => screenOrdenador(state, v, true),
    pieza: () => screenPieza(state, v)
  };
  stage.innerHTML = screens[state.step]();
  if (lastStep !== state.step) {
    window.scrollTo({ top: 0 });
    lastStep = state.step;
  }
}

function nextSlot(state, v) {
  const order = SLOT_ORDER.filter((s) => s !== "gpu" || v.result.build.gpu);
  const index = order.indexOf(state.slot);
  return index >= 0 && index < order.length - 1 ? order[index + 1] : null;
}

const handlers = {
  goal(d) {
    const { input } = store.getState();
    store.setState({
      input: { ...input, goal: d.value, want_gpu_now: d.value === "office" ? false : input.want_gpu_now },
      overrides: {}
    });
  },
  go(d) {
    store.setState({ step: d.to, notice: null, showSummary: false });
  },
  reserve(d) {
    store.setState({ reserveGpu: d.value === "yes" });
  },
  "change-use"() {
    store.setState({ step: "uso", notice: null });
  },
  piece(d) {
    store.setState({ step: "pieza", slot: d.slot, notice: null, showSummary: false });
  },
  back() {
    store.setState({ step: "final", notice: null, showSummary: false });
  },
  next() {
    const state = store.getState();
    const v = view(state);
    const following = nextSlot(state, v);
    if (following) store.setState({ slot: following, notice: null });
    else store.setState({ step: "final", notice: null, showSummary: false });
  },
  "toggle-summary"() {
    store.setState({ showSummary: !store.getState().showSummary });
  },
  alt(d) {
    applyAlternative(d.slot, Number(d.product));
  }
};

function applyAlternative(slot, productId) {
  const state = store.getState();
  const v = view(state);
  const candidate = v.optionsFor(slot).find((p) => p.source.product_id === productId);
  if (!candidate) return;

  const rebalanced = rebalanceBuild(v.result.build, slot, candidate, v.optionsFor);
  if (rebalanced.unresolved.length) return;

  const overrides = { ...state.overrides, [slot]: productId };
  for (const change of rebalanced.changes) {
    overrides[change.slot] = change.to.source.product_id;
  }

  const input = slot === "gpu" ? { ...state.input, want_gpu_now: true } : state.input;
  const changedLabels = rebalanced.changes.map((c) => SLOT_LABEL[c.slot].toLowerCase());
  const notice = changedLabels.length
    ? `Pieza cambiada: ${shortName(candidate)}. También se ha cambiado ${changedLabels.join(" y ")} para que encaje.`
    : `Pieza cambiada: ${shortName(candidate)}.`;

  store.setState({ overrides, input, step: "final", notice, showSummary: false });
}

stage.addEventListener("click", (event) => {
  const part = event.target.closest(".schematic-part");
  if (part) {
    handlers.piece({ slot: part.dataset.slot });
    return;
  }
  const control = event.target.closest("[data-action]");
  if (!control || control.disabled) return;
  const action = handlers[control.dataset.action];
  if (action) action(control.dataset);
});

stage.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const part = event.target.closest?.(".schematic-part");
  if (!part) return;
  event.preventDefault();
  handlers.piece({ slot: part.dataset.slot });
});

store.subscribe(render);
render(store.getState());
