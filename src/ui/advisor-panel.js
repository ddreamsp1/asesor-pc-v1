// Controlador del asesor. Pantallas: uso → ordenador propuesto → espacio para gráfica → ordenador final.
// La pieza seleccionada no cambia de pantalla: se muestra en su panel junto al esquema,
// y la lista de la compra queda visible a la derecha en todo momento.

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
import { PIECE_COPY, SLOT_LABEL, SLOT_NUMBER, SLOT_ORDER } from "./piece-copy.js";
import { impactLines } from "../logic/impact.js";
import { iconFor } from "./icons.js";
import { escapeHtml, formatEur } from "./format.js";

const CATALOG = { components: components.components ?? components, priceCatalog };

const GOAL_CONTEXT_ALERT = "NO_DEDICATED_GPU_FOR_HEAVY_TASK";

const GOALS = [
  { id: "office", title: "Trabajo y ofimática", desc: "Navegar, documentos y varias ventanas a la vez. Silencioso y de bajo consumo." },
  { id: "local_ai", title: "IA en local", desc: "Ejecutar modelos de IA en tu propio equipo. Necesita memoria y, según el caso, una gráfica." },
  { id: "gaming", title: "Juegos", desc: "Rendimiento gráfico para títulos actuales. Necesita una tarjeta gráfica dedicada." }
];

const store = createStore({
  step: "uso",
  input: { ...presetsData.presets[1].input },
  reserveGpu: true,
  overrides: {},
  slot: null,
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
  return { result, optionsFor };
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

// --- Piezas comunes -----------------------------------------------------------

function pageHeader(stepLabel) {
  return stepLabel ? `<div class="step-label">${escapeHtml(stepLabel)}</div>` : "";
}

function noticeBanner(state) {
  return state.notice ? `<div class="notice" role="status">${escapeHtml(state.notice)}</div>` : "";
}

function alertsList(result) {
  const items = result.alerts.filter((a) => a.code !== GOAL_CONTEXT_ALERT).slice(0, 3);
  if (!items.length) return "";
  return `<ul class="notes">${items
    .map((a) => `<li class="note note-${escapeHtml(a.level)}">${escapeHtml(a.message)}</li>`)
    .join("")}</ul>`;
}

// --- Pantallas ----------------------------------------------------------------

function screenUso(state) {
  return `
    <section class="screen">
      ${pageHeader("Paso 1 de 3")}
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

function cartRow(slot, result, selectedSlot) {
  const part = result.build[slot];
  const selected = selectedSlot === slot;
  if (!part) {
    return `
      <button type="button" class="cart-row is-empty ${selected ? "is-selected" : ""}" data-action="piece" data-slot="${slot}">
        <span class="icon">${iconFor(slot)}</span>
        <span class="cart-text"><span class="cat">${SLOT_NUMBER[slot]}. ${SLOT_LABEL[slot]}</span><span class="model">Sin gráfica dedicada · añadir opcional</span></span>
        <span class="cart-price muted">—</span>
      </button>`;
  }
  return `
    <button type="button" class="cart-row ${selected ? "is-selected" : ""}" data-action="piece" data-slot="${slot}">
      <span class="icon">${iconFor(slot)}</span>
      <span class="cart-text"><span class="cat">${SLOT_NUMBER[slot]}. ${SLOT_LABEL[slot]}</span><span class="model">${escapeHtml(modelLine(part))}</span></span>
      <span class="cart-price price-value">${formatEur(part.specs.price_eur)}</span>
    </button>`;
}

function cartPanel(state, v) {
  const { result } = v;
  const count = SLOT_ORDER.filter((slot) => result.build[slot]).length;
  return `
    <aside class="panel panel-cart" aria-label="Tu configuración">
      <div class="panel-head">
        <h2 class="panel-title">Tu configuración</h2>
        <span class="muted small">${count} piezas</span>
      </div>
      <div class="cart-list">
        ${SLOT_ORDER.map((slot) => cartRow(slot, result, state.slot)).join("")}
      </div>
      <div class="cart-total">
        <div class="total-line">
          <span>Total estimado</span>
          <strong class="total">${formatEur(result.totals.estimated_eur)}</strong>
        </div>
        <span class="muted small">Precios de demostración · ${result.totals.estimated_watts} W estimados${state.reserveGpu ? " · espacio reservado para gráfica" : ""}</span>
        ${alertsList(result)}
      </div>
      <div class="cart-footer">
        <button type="button" class="link" data-action="change-use">Cambiar uso</button>
        ${
          state.step === "final"
            ? `<button type="button" class="cta small-cta" data-action="go" data-to="espacio">Cambiar espacio</button>`
            : `<button type="button" class="cta small-cta" data-action="go" data-to="espacio">Continuar</button>`
        }
      </div>
    </aside>`;
}

function alternativeStatus(rebalanced) {
  if (rebalanced.unresolved.length) return "No encaja y no hay alternativa en el catálogo";
  if (rebalanced.changes.length) {
    return `Obliga a cambiar también: ${rebalanced.changes.map((c) => SLOT_LABEL[c.slot].toLowerCase()).join(", ")}`;
  }
  return "Encaja con el resto de tu equipo";
}

function alternativesBlock(v, slot) {
  const current = v.result.build[slot];
  const options = v.optionsFor(slot);
  if (!options.length) return `<p class="muted small">No hay otras opciones en el catálogo para esta pieza.</p>`;

  return options
    .map((candidate) => {
      const isCurrent = current?.source?.product_id === candidate.source.product_id;
      if (isCurrent) {
        return `
          <div class="alt is-current">
            <div class="alt-info">
              <span class="alt-name">${escapeHtml(modelLine(candidate))}</span>
              <span class="muted small">Pieza actual</span>
            </div>
            <div class="alt-prices"><span class="alt-price price-value">${formatEur(candidate.specs.price_eur)}</span></div>
            <span></span>
          </div>`;
      }
      const rebalanced = rebalanceBuild(v.result.build, slot, candidate, v.optionsFor);
      const blocked = rebalanced.unresolved.length > 0;
      const teamTotal = totalOf(rebalanced.build);
      return `
        <div class="alt">
          <div class="alt-info">
            <span class="alt-name">${escapeHtml(modelLine(candidate))}</span>
            <span class="muted small">${escapeHtml(alternativeStatus(rebalanced))}</span>
            <ul class="impact">${impactLines(slot, current, candidate).map((line) => `<li>${escapeHtml(line)}</li>`).join("")}</ul>
          </div>
          <div class="alt-prices">
            <span class="alt-price price-value">Pieza ${formatEur(candidate.specs.price_eur)}</span>
            <span class="muted small">Equipo completo <span class="price-value">${formatEur(teamTotal)}</span></span>
          </div>
          <button type="button" class="pill" data-action="alt" data-slot="${slot}" data-product="${candidate.source.product_id}" ${blocked ? "disabled" : ""}>Elegir</button>
        </div>`;
    })
    .join("");
}

function explainPanel(state, v) {
  const slot = state.slot;
  if (!slot) {
    return `
      <section class="panel panel-explain" aria-live="polite">
        <h2 class="panel-title">Cada pieza, explicada</h2>
        <p class="lead-small">Toca una pieza del esquema o de tu configuración para ver qué hace, dónde va y qué implica cambiarla.</p>
        <p class="muted small">Los precios son de demostración. Confirma compatibilidad y precio antes de comprar.</p>
      </section>`;
  }

  const copy = PIECE_COPY[slot];
  const item = v.result.build[slot];
  const title = item ? shortName(item) : "Gráfica dedicada (opcional)";
  const pieceLine = item ? `Precio de la pieza: ${formatEur(item.specs.price_eur)}` : "Opcional · no incluida en el total";
  const order = SLOT_ORDER.filter((s) => s !== "gpu" || v.result.build.gpu);
  const index = order.indexOf(slot);
  const nextSlotValue = index >= 0 && index < order.length - 1 ? order[index + 1] : null;

  return `
    <section class="panel panel-explain" aria-live="polite">
      <div class="explain-head">
        <span class="icon icon-lg">${iconFor(slot)}</span>
        <div class="explain-title">
          <span class="cat">${SLOT_NUMBER[slot]}. ${SLOT_LABEL[slot]}</span>
          <h2>${escapeHtml(title)}</h2>
          <span class="muted small">${escapeHtml(pieceLine)}</span>
        </div>
        <button type="button" class="link" data-action="clear">Cerrar</button>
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
        <div class="alts">${alternativesBlock(v, slot)}</div>
      </div>
      <div class="explain-footer">
        ${nextSlotValue ? `<button type="button" class="link" data-action="piece" data-slot="${nextSlotValue}">Siguiente pieza →</button>` : `<span></span>`}
      </div>
    </section>`;
}

function profileBlock(state, v) {
  const goal = GOALS.find((g) => g.id === state.input.goal)?.title || GOALS[0].title;
  const gpuState = v.result.build.gpu ? "Con gráfica dedicada" : "Sin gráfica dedicada";
  const note = v.result.alerts.find((a) => a.code === GOAL_CONTEXT_ALERT);
  return `
    <div class="profile">
      <div class="profile-head">
        <span class="profile-goal">Tu equipo · ${escapeHtml(goal)}</span>
        <span class="profile-gpu">${gpuState}</span>
      </div>
      ${note ? `<p class="profile-note">${escapeHtml(note.message)}</p>` : ""}
    </div>`;
}

function screenEquipo(state, v, stepLabel) {
  return `
    <section class="screen">
      ${pageHeader(stepLabel)}
      ${noticeBanner(state)}
      ${profileBlock(state, v)}
      <div class="equipo">
        <div class="equipo-main">
          <section class="panel panel-visual">
            ${renderSchematic(v.result.build, { highlight: state.slot, reserveGpu: state.reserveGpu, interactive: true })}
            <span class="caption">Toca una pieza para verla y cambiarla.</span>
          </section>
          ${explainPanel(state, v)}
        </div>
        ${cartPanel(state, v)}
      </div>
    </section>`;
}

function screenEspacio(state, v) {
  const yes = state.reserveGpu;
  return `
    <section class="screen">
      ${pageHeader("Paso 3 de 3")}
      <div class="screen-intro">
        <h1>¿Dejamos sitio para una gráfica?</h1>
        <p class="lead">No la compras ahora. Solo decides si la caja y la fuente quedan preparadas para añadirla más adelante.</p>
      </div>
      <div class="split">
        <section class="panel panel-visual">
          ${renderSchematic(v.result.build, { reserveGpu: yes, interactive: false })}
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
          <div class="screen-footer">
            <span class="muted">Total sin cambios: <strong>${formatEur(v.result.totals.estimated_eur)}</strong></span>
            <button type="button" class="cta" data-action="go" data-to="final">Ver mi ordenador final</button>
          </div>
        </section>
      </div>
    </section>`;
}

// --- Renderizado y eventos ----------------------------------------------------

let lastStep = null;

function render(state) {
  const v = view(state);
  const screens = {
    uso: () => screenUso(state),
    ordenador: () => screenEquipo(state, v, "Paso 2 de 3"),
    espacio: () => screenEspacio(state, v),
    final: () => screenEquipo(state, v, "Tu ordenador")
  };
  stage.innerHTML = screens[state.step]();
  if (lastStep !== state.step) {
    window.scrollTo({ top: 0 });
    lastStep = state.step;
  }
}

const handlers = {
  goal(d) {
    const { input } = store.getState();
    store.setState({
      input: { ...input, goal: d.value, want_gpu_now: d.value === "office" ? false : input.want_gpu_now },
      overrides: {},
      slot: null
    });
  },
  go(d) {
    store.setState({ step: d.to, notice: null });
  },
  reserve(d) {
    store.setState({ reserveGpu: d.value === "yes" });
  },
  "change-use"() {
    store.setState({ step: "uso", notice: null, slot: null });
  },
  piece(d) {
    const { step } = store.getState();
    store.setState({ slot: d.slot, notice: null, step: step === "uso" || step === "espacio" ? "final" : step });
  },
  clear() {
    store.setState({ slot: null });
  },
  next() {
    const state = store.getState();
    const v = view(state);
    const order = SLOT_ORDER.filter((s) => s !== "gpu" || v.result.build.gpu);
    const index = order.indexOf(state.slot);
    store.setState({ slot: index >= 0 && index < order.length - 1 ? order[index + 1] : null });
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
  const changed = rebalanced.changes.map((c) => SLOT_LABEL[c.slot].toLowerCase());
  const notice = changed.length
    ? `Cambiado a ${shortName(candidate)}. Se han actualizado también: ${changed.join(" y ")}.`
    : `Cambiado a ${shortName(candidate)}.`;

  store.setState({
    overrides,
    input,
    notice,
    step: state.step === "uso" || state.step === "espacio" ? "final" : state.step
  });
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
