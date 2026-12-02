import catalog from "../data/components.json" with { type: "json" };
import lifeProducts from "../data/life-informatica-products.json" with { type: "json" };
import presetsData from "../data/presets.json" with { type: "json" };
import { buildConfiguration } from "../logic/advisor.js";
import { createStore } from "../logic/state.js";
import { getMinimalIllustration } from "./illustrations.js";
import { renderPcDiagram } from "./pc-diagram.js";
import { renderComponentCard } from "./component-card.js";
import { renderCartSummary } from "./cart-summary.js";

const store = createStore({
  input: { ...presetsData.presets[0].input },
  selectedCategory: "cpu",
  phase: 1,
  showAdvanced: false
});

const stageViewEl = document.getElementById("stage-view");

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };
    return entities[character];
  });
}

function formatEur(value) {
  return `${Number(value).toLocaleString("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })} €`;
}

function renderPhaseNav(activePhase) {
  document.querySelectorAll(".phase-pill").forEach((btn) => {
    const p = Number(btn.getAttribute("data-phase"));
    const isCurrent = p === activePhase;
    btn.setAttribute("aria-pressed", String(isCurrent));
    btn.classList.toggle("active", isCurrent);
  });
}

function badgeForLevel(level) {
  if (level === "error") return "[Bloqueo]";
  if (level === "warning") return "[Aviso]";
  return "[Nota]";
}

function renderPhase1(input) {
  const goals = [
    {
      id: "office",
      title: "Trabajo diario y ofimática",
      desc: "Navegador, documentos, multitarea fluida, bajo ruido y consumo contenido.",
      meta: "Gráfica integrada · Silencioso"
    },
    {
      id: "local_ai",
      title: "IA en local",
      desc: "Ejecutar modelos en tu equipo con margen de memoria y opción de gráfica dedicada.",
      meta: "32 GB RAM · Escalable a GPU"
    },
    {
      id: "gaming",
      title: "Juegos",
      desc: "Rendimiento gráfico y margen térmico para títulos actuales o futuros.",
      meta: "Enfoque gráfico · Ampliable"
    }
  ];

  stageViewEl.innerHTML = `
    <section class="phase-card-screen" aria-labelledby="p1-title">
      <div class="phase-intro">
        <span class="eyebrow">Fase 1 de 3</span>
        <h2 id="p1-title" class="editorial-heading">
          Objetivo. <span class="editorial-heading-muted">¿Para qué vas a usar el ordenador?</span>
        </h2>
        <p>Empezamos por lo esencial. Podrás afinar detalles después sin rellenar formularios de golpe.</p>
      </div>

      <div class="choice-grid-3" role="group" aria-label="Elige el uso principal">
        ${goals
          .map((g) => {
            const selected = input.goal === g.id;
            return `
              <button
                type="button"
                class="visual-choice ${selected ? "is-selected" : ""}"
                data-goal="${g.id}"
                aria-pressed="${selected}"
              >
                <div class="visual-illustration" aria-hidden="true">
                  ${getMinimalIllustration(g.id, g.title)}
                </div>
                <span class="visual-choice-title">${g.title}</span>
                <span class="visual-choice-desc">${g.desc}</span>
                <span class="visual-choice-meta">${g.meta}</span>
              </button>
            `;
          })
          .join("")}
      </div>

      <div class="phase-actions">
        <span class="hint">Seleccionado: <strong>${goals.find((g) => g.id === input.goal)?.title || "Ofimática"}</strong></span>
        <button type="button" class="primary-cta" id="go-phase-2">Continuar a enfoque</button>
      </div>
    </section>
  `;

  stageViewEl.querySelectorAll("[data-goal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const goal = btn.getAttribute("data-goal");
      store.setState({
        input: {
          ...store.getState().input,
          goal,
          want_gpu_now: goal === "office" ? false : store.getState().input.want_gpu_now
        }
      });
    });
  });

  document.getElementById("go-phase-2").addEventListener("click", () => {
    store.setState({ phase: 2 });
  });
}

function renderPhase2(input) {
  const modeEssential = !input.want_gpu_now;
  const gpuProductIds = lifeProducts.component_options?.["gpu-local-ai"] || [];
  const gpuProducts = gpuProductIds
    .map((id) => lifeProducts.products?.[String(id)])
    .filter(Boolean);
  const availableGpu = gpuProducts.find((product) => product.in_stock) || gpuProducts[0];
  const gpuPriceLabel =
    availableGpu?.in_stock === false
      ? "Sin stock"
      : typeof availableGpu?.price_eur === "number"
        ? `+${formatEur(availableGpu.price_eur)}`
        : "Precio no publicado";
  const gpuStockLabel =
    availableGpu?.in_stock === false
      ? "Alternativas sin stock"
      : availableGpu?.in_stock === true
        ? "Precio consultado en Life Informàtica"
        : "Disponibilidad no consultada";
  const gpuModel = availableGpu?.name || "tarjeta gráfica dedicada";
  const gpuVram = availableGpu?.specs?.vram_gb;
  const gpuBenefit = typeof gpuVram === "number" ? `${gpuVram} GB de VRAM` : "memoria gráfica dedicada";
  const gpuDescription =
    availableGpu?.in_stock === false
      ? `La última opción consultada es ${gpuModel} con ${gpuBenefit}, pero ahora no hay stock de las alternativas revisadas.`
      : `Incluye ${gpuModel} con ${gpuBenefit}. Una GPU dedicada puede aumentar la capacidad gráfica para IA local o juegos, a cambio de más coste, calor y consumo.`;

  stageViewEl.innerHTML = `
    <section class="phase-card-screen" aria-labelledby="p2-title">
      <div class="phase-intro">
        <span class="eyebrow">Fase 2 de 3</span>
        <h2 id="p2-title" class="editorial-heading">
          Enfoque. <span class="editorial-heading-muted">¿Cómo prefieres empezar?</span>
        </h2>
        <p>Compara empezar con una base contenida y ampliable o incluir GPU dedicada desde el primer día.</p>
      </div>

      <div class="choice-grid-2" role="group" aria-label="Elige tu ritmo de compra">
        <button
          type="button"
          class="visual-choice ${modeEssential ? "is-selected" : ""}"
          id="pick-essential"
          aria-pressed="${modeEssential}"
        >
          <div class="visual-illustration" aria-hidden="true">
            ${getMinimalIllustration("essential", "Base esencial y ampliable")}
          </div>
          <span class="visual-choice-title">Base esencial y ampliable</span>
          <span class="visual-choice-desc">Menor coste inicial, menos calor y ruido al principio, con ranuras libres para añadir tarjeta gráfica más adelante.</span>
          <span class="visual-choice-meta">Sin GPU dedicada inicial · Ranuras libres</span>
        </button>

        <button
          type="button"
          class="visual-choice ${!modeEssential ? "is-selected" : ""}"
          id="pick-full-gpu"
          aria-pressed="${!modeEssential}"
        >
          <div class="visual-illustration" aria-hidden="true">
            ${getMinimalIllustration("full_gpu", "Con GPU dedicada desde el día 1")}
          </div>
          <span class="visual-choice-title">Con GPU dedicada desde el día 1</span>
          <span class="visual-choice-desc">${escapeHtml(gpuDescription)}</span>
          <span class="visual-choice-meta">${escapeHtml(gpuPriceLabel)} · ${escapeHtml(gpuStockLabel)}</span>
        </button>
      </div>

      <div class="phase-actions">
        <button type="button" id="back-phase-1">Atrás: Objetivo</button>
        <button type="button" class="primary-cta" id="go-phase-3">Ver mi equipo</button>
      </div>
    </section>
  `;

  document.getElementById("pick-essential").addEventListener("click", () => {
    store.setState({ input: { ...store.getState().input, want_gpu_now: false } });
  });

  document.getElementById("pick-full-gpu").addEventListener("click", () => {
    store.setState({ input: { ...store.getState().input, want_gpu_now: true } });
  });

  document.getElementById("back-phase-1").addEventListener("click", () => {
    store.setState({ phase: 1 });
  });

  document.getElementById("go-phase-3").addEventListener("click", () => {
    store.setState({ phase: 3 });
  });
}

function renderPhase3(state) {
  const result = buildConfiguration(state.input, { ...catalog, lifeProducts });
  const { input, selectedCategory, showAdvanced } = state;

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

  const activeEntry = categories.find((c) => c.cat === selectedCategory);

  const alertHtml = [
    ...result.assumptions.map(
      (a) => `<div class="alert info"><span class="alert-badge">[Supuesto]</span> ${escapeHtml(a)}</div>`
    ),
    ...result.alerts.map(
      (al) => `<div class="alert ${al.level}"><span class="alert-badge">${badgeForLevel(al.level)}</span> ${escapeHtml(al.message)}</div>`
    )
  ].join("");

  const highlights = [
    {
      icon: "cpu",
      text: result.build.cpu?.name || "Procesador base"
    },
    {
      icon: "ram",
      text: `${result.build.ram?.specs?.capacity_gb ?? 16} GB de memoria RAM`
    },
    {
      icon: "storage",
      text: `${result.build.storage?.specs?.capacity_gb ?? 1000} GB de almacenamiento SSD`
    },
    {
      icon: result.build.gpu ? "gpu" : "case",
      text: result.build.gpu
        ? typeof result.build.gpu.specs?.vram_gb === "number"
          ? `GPU dedicada de ${result.build.gpu.specs.vram_gb} GB VRAM`
          : "GPU dedicada · VRAM no publicada"
        : "Gráfica integrada · Ampliable"
    }
  ];

  stageViewEl.innerHTML = `
    <div class="phase-card-screen" style="gap: var(--space-4);">
      <div class="phase-actions" style="border-top: 0; padding-top: 0; flex-wrap: wrap;">
        <div>
          <span class="eyebrow">Fase 3 de 3 · Configuración propuesta</span>
          <h2 class="editorial-heading" style="margin-bottom: 0;">
            Tu equipo ATX. <span class="editorial-heading-muted">Desde ${formatEur(result.totals.estimated_eur)} estimados.</span>
          </h2>
        </div>
        <div style="display: flex; gap: var(--space-2); flex-wrap: wrap;">
          <button type="button" id="toggle-advanced-btn" aria-expanded="${showAdvanced}" aria-pressed="${showAdvanced}">
            ${showAdvanced ? "Ocultar ajustes y avisos" : "Ajustar preferencias y avisos"}
          </button>
          <button type="button" id="restart-flow-btn">Cambiar objetivo</button>
        </div>
      </div>

      <div class="spec-highlights" aria-label="Resumen de especificaciones clave">
        ${highlights
          .map(
            (h) => `
            <div class="spec-highlight-item">
              <div class="spec-highlight-icon" aria-hidden="true">${getMinimalIllustration(h.icon, h.text)}</div>
              <span class="spec-highlight-label">${escapeHtml(h.text)}</span>
            </div>
          `
          )
          .join("")}
      </div>

      <div id="advanced-drawer" ${showAdvanced ? "" : "hidden"}>
        <div class="drawer-panel">
          <strong>Ajustes opcionales y compatibilidad heredada</strong>
          <div class="drawer-grid">
            <div class="field">
              <label for="budget-input">Presupuesto orientativo (€)</label>
              <input id="budget-input" type="number" min="300" step="50" value="${input.budget_eur ?? ""}" placeholder="Ej. 1000" />
            </div>
            <div class="field">
              <label for="sata-input">Discos SATA antiguos</label>
              <input id="sata-input" type="number" min="0" max="6" value="${input.legacy_sata_drives ?? 0}" />
            </div>
          </div>

          <div class="drawer-grid">
            <label class="checkbox-row">
              <input id="light-quiet-check" type="checkbox" ${input.prefer_light_quiet ? "checked" : ""} />
              <span>Priorizar ligereza y silencio</span>
            </label>
            <label class="checkbox-row">
              <input id="dvi-check" type="checkbox" ${input.monitor_dvi_only ? "checked" : ""} />
              <span>Monitor solo DVI</span>
            </label>
            <label class="checkbox-row">
              <input id="optical-check" type="checkbox" ${input.needs_optical_drive ? "checked" : ""} />
              <span>Necesito lector CD/DVD</span>
            </label>
          </div>

          <div class="alerts-box">
            ${alertHtml || `<div class="alert info"><span class="alert-badge">[OK]</span> Sin alertas activas.</div>`}
          </div>

          <div class="summary-box">
            <strong>Plan de ampliación:</strong>
            <ul>
              ${result.upgradePlan.map((line) => `<li>${line}</li>`).join("")}
            </ul>
          </div>
        </div>
      </div>

      <div class="result-grid">
        <section class="surface-box" aria-label="Esquema y ficha de componente">
          <div id="pc-diagram" class="diagram-container"></div>
          <div id="component-selector" class="component-tabs" role="group" aria-label="Piezas"></div>
          <div id="component-card"></div>
        </section>

        <section class="surface-box" aria-label="Resumen de compra">
          <h2>Resumen de compra</h2>
          <div id="shopping-cart"></div>
        </section>
      </div>
    </div>
  `;

  renderPcDiagram(
    document.getElementById("pc-diagram"),
    selectedCategory,
    (cat) => store.setState({ selectedCategory: cat }),
    Boolean(result.build.gpu)
  );

  const selectorEl = document.getElementById("component-selector");
  selectorEl.innerHTML = categories
    .map((c) => {
      const active = selectedCategory === c.cat;
      return `<button type="button" data-cat-btn="${c.cat}" aria-pressed="${active}">${c.label}</button>`;
    })
    .join("");

  selectorEl.querySelectorAll("[data-cat-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      store.setState({ selectedCategory: btn.getAttribute("data-cat-btn") });
    });
  });

  renderComponentCard(
    document.getElementById("component-card"),
    activeEntry?.item || null,
    selectedCategory === "gpu" ? result.optionalGpu : null
  );

  renderCartSummary(document.getElementById("shopping-cart"), {
    result,
    selectedCategory,
    onSelectCategory: (cat) => store.setState({ selectedCategory: cat }),
    onToggleGpu: () => {
      const current = store.getState().input;
      store.setState({ input: { ...current, want_gpu_now: !current.want_gpu_now } });
    }
  });

  document.getElementById("toggle-advanced-btn").addEventListener("click", () => {
    store.setState({ showAdvanced: !store.getState().showAdvanced });
  });

  document.getElementById("restart-flow-btn").addEventListener("click", () => {
    store.setState({ phase: 1 });
  });

  if (showAdvanced) {
    document.getElementById("budget-input").addEventListener("change", (e) => {
      const val = e.target.value ? Number(e.target.value) : null;
      store.setState({ input: { ...store.getState().input, budget_eur: val } });
    });
    document.getElementById("sata-input").addEventListener("change", (e) => {
      store.setState({ input: { ...store.getState().input, legacy_sata_drives: Number(e.target.value || 0) } });
    });
    document.getElementById("light-quiet-check").addEventListener("change", (e) => {
      store.setState({ input: { ...store.getState().input, prefer_light_quiet: e.target.checked } });
    });
    document.getElementById("dvi-check").addEventListener("change", (e) => {
      store.setState({ input: { ...store.getState().input, monitor_dvi_only: e.target.checked } });
    });
    document.getElementById("optical-check").addEventListener("change", (e) => {
      store.setState({ input: { ...store.getState().input, needs_optical_drive: e.target.checked } });
    });
  }
}

function renderState(state) {
  renderPhaseNav(state.phase);
  if (state.phase === 1) renderPhase1(state.input);
  else if (state.phase === 2) renderPhase2(state.input);
  else renderPhase3(state);
}

document.querySelectorAll(".phase-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    store.setState({ phase: Number(btn.getAttribute("data-phase")) });
  });
});

store.subscribe(renderState);
renderState(store.getState());
