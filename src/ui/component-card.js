import { getMinimalIllustration } from "./illustrations.js";

const categoryLabels = {
  cpu: "Procesador",
  motherboard: "Placa base",
  ram: "Memoria RAM",
  storage: "Almacenamiento",
  cooler: "Disipador",
  psu: "Fuente de alimentación",
  case: "Caja",
  gpu: "Tarjeta gráfica"
};

const metricDefinitions = {
  cpu: [
    ["cores", "Núcleos", ""],
    ["threads", "Hilos", ""],
    ["base_clock_ghz", "Frecuencia base", "GHz"],
    ["boost_clock_ghz", "Frecuencia máxima", "GHz"],
    ["tdp_watts", "TDP de referencia (no consumo real)", "W"],
    ["integrated_gpu_model", "Gráfica integrada", ""],
    ["integrated_graphics_compute_units", "Unidades de cómputo iGPU", ""]
  ],
  motherboard: [
    ["form_factor", "Formato", ""],
    ["socket", "Socket", ""],
    ["memory_type", "Memoria compatible", ""],
    ["ram_slots", "Ranuras RAM", ""],
    ["m2_slots", "Ranuras M.2", ""],
    ["sata_ports", "Puertos SATA", ""]
  ],
  ram: [
    ["capacity_gb", "Capacidad", "GB"],
    ["modules", "Módulos", ""],
    ["memory_type", "Tipo", ""],
    ["speed_mts", "Velocidad", "MT/s"],
    ["latency_cl", "Latencia CAS", "CL"]
  ],
  storage: [
    ["capacity_gb", "Capacidad", "GB"],
    ["interface", "Interfaz", ""],
    ["read_mbps", "Lectura secuencial", "MB/s"],
    ["write_mbps", "Escritura secuencial", "MB/s"]
  ],
  cooler: [
    ["height_mm", "Altura", "mm"],
    ["weight_g", "Peso", "g"],
    ["noise_dba", "Ruido máximo declarado", "dB(A)"],
    ["max_tdp_supported", "TDP de CPU indicado", "W"]
  ],
  psu: [
    ["watts", "Potencia nominal", "W"],
    ["efficiency_rating", "Certificación", ""],
    ["modular", "Cableado", ""],
    ["length_mm", "Longitud", "mm"]
  ],
  case: [
    ["form_factor", "Formato", ""],
    ["weight_kg", "Peso", "kg"],
    ["width_mm", "Ancho", "mm"],
    ["height_mm", "Alto", "mm"],
    ["depth_mm", "Fondo", "mm"],
    ["max_cooler_mm", "Altura máxima disipador", "mm"],
    ["max_gpu_mm", "Longitud máxima gráfica", "mm"]
  ],
  gpu: [
    ["gpu_model", "Modelo de GPU", ""],
    ["vram_gb", "Memoria gráfica", "GB"],
    ["length_mm", "Longitud", "mm"],
    ["weight_kg", "Peso", "kg"],
    ["board_power_watts", "Potencia de tarjeta (TBP)", "W"]
  ]
};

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

function formatMetric(value, unit, category, key) {
  if (typeof value === "boolean") return value ? "Sí" : "No";
  if (category === "storage" && key === "capacity_gb" && value === 1000) return "1 TB";
  if (typeof value === "number") return `${value.toLocaleString("es-ES")} ${unit}`.trim();
  return `${value}${unit ? ` ${unit}` : ""}`;
}

function renderMetrics(category, specs) {
  const definitions = metricDefinitions[category] || [];
  const metrics = definitions
    .filter(([key]) => specs?.[key] !== undefined && specs[key] !== null && specs[key] !== "")
    .map(
      ([key, label, unit]) => `
        <div class="component-metric">
          <dt>${escapeHtml(label)}</dt>
          <dd>${escapeHtml(formatMetric(specs[key], unit, category, key))}</dd>
        </div>
      `
    );

  if (!metrics.length) {
    return `<p class="component-data-note">La ficha disponible no publica medidas verificables para esta pieza.</p>`;
  }

  return `<dl class="component-metrics">${metrics.join("")}</dl>`;
}

function formatPrice(value) {
  return typeof value === "number" ? `${value.toLocaleString("es-ES")} €` : "precio no publicado";
}

function renderStockNotice(source) {
  if (!source) return "";
  const preferred = source.preferred_product;
  if (source.in_stock === false) {
    return `
      <aside class="component-stock-notice is-unavailable" aria-label="Producto sin stock">
        <strong>No hay stock de este producto ni de las alternativas revisadas.</strong>
        <p>La recomendación queda pendiente de disponibilidad; el precio no se suma al total de piezas disponibles.</p>
        ${preferred ? `<p>Último precio publicado: ${escapeHtml(formatPrice(preferred.price_eur))}.</p>` : ""}
      </aside>
    `;
  }
  if (!source.used_fallback || !preferred) return "";

  const delta = source.price_impact_eur;
  const priceImpact =
    typeof delta === "number"
      ? `${delta > 0 ? "+" : ""}${delta.toLocaleString("es-ES")} €`
      : "no calculable porque la tienda no publica uno de los precios";
  const comparedMetrics = [
    ["cores", "núcleos", ""],
    ["threads", "hilos", ""],
    ["capacity_gb", "capacidad", " GB"],
    ["vram_gb", "VRAM", " GB"],
    ["speed_mts", "velocidad RAM", " MT/s"],
    ["integrated_graphics_compute_units", "unidades de cómputo iGPU", ""]
  ]
    .map(([key, label, unit]) => {
      const oldValue = preferred.specs?.[key];
      const newValue = source.selected_product?.specs?.[key];
      if (typeof oldValue !== "number" || typeof newValue !== "number" || oldValue === newValue) {
        return "";
      }
      return `${label}: ${oldValue}${unit} → ${newValue}${unit}`;
    })
    .filter(Boolean);
  const performanceText = comparedMetrics.length
    ? `Cambio medible de especificaciones: ${comparedMetrics.map(escapeHtml).join("; ")}.`
    : "No hay una comparación de rendimiento independiente publicada para estos modelos; no se estima un porcentaje.";

  return `
    <aside class="component-stock-notice" aria-label="Alternativa por falta de stock">
      <strong>Alternativa por falta de stock</strong>
      <p>La opción prioritaria, ${escapeHtml(preferred.name)}, no está disponible. Se propone ${escapeHtml(source.selected_product.name)}.</p>
      <p><strong>Impacto de precio:</strong> ${escapeHtml(priceImpact)} frente al último precio publicado de la opción prioritaria (${escapeHtml(formatPrice(preferred.price_eur))}).</p>
      <p><strong>Impacto técnico:</strong> ${performanceText}</p>
      <p class="component-data-note">Si vuelve el stock de la opción prioritaria, su último precio conocido era ${escapeHtml(formatPrice(preferred.price_eur))}; comprueba el precio actualizado antes de comprar.</p>
    </aside>
  `;
}

function renderFutureUpgrade(source, currentPrice) {
  const future = source?.future_products?.find((product) => !product.in_stock);
  if (!future) return "";

  let futureSourceLink = "";
  try {
    const url = new URL(future.url);
    if (url.protocol === "https:" && url.hostname === "lifeinformatica.com") {
      futureSourceLink = `<a class="component-source-link" href="${escapeHtml(url.href)}" target="_blank" rel="noopener noreferrer">Ver ficha de la posible mejora</a>`;
    }
  } catch {
    futureSourceLink = "";
  }

  const priceDelta =
    typeof future.price_eur === "number" && typeof currentPrice === "number"
      ? future.price_eur - currentPrice
      : null;
  const deltaLabel =
    typeof priceDelta === "number"
      ? `${priceDelta > 0 ? "+" : ""}${priceDelta.toLocaleString("es-ES")} € frente al producto actual`
      : "diferencia no calculable mientras falte un precio válido";
  const currentGpu = source.selected_product?.specs?.gpu_model;
  const futureGpu = future.specs?.gpu_model;
  const gpuChange =
    currentGpu && futureGpu
      ? `La familia de GPU pasaría de ${escapeHtml(currentGpu)} a ${escapeHtml(futureGpu)}.`
      : "";
  const vramChange =
    typeof source.selected_product?.specs?.vram_gb === "number" &&
    typeof future.specs?.vram_gb === "number"
      ? ` La VRAM cambiaría de ${source.selected_product.specs.vram_gb} GB a ${future.specs.vram_gb} GB.`
      : "";

  return `
    <aside class="component-stock-notice component-future-upgrade" aria-label="Mejora sin stock">
      <strong>Posible mejora, ahora sin stock</strong>
      <p>${escapeHtml(future.brand)} · ${escapeHtml(future.name)} — ${escapeHtml(formatPrice(future.price_eur))} en su última consulta.</p>
      <p><strong>Impacto de precio:</strong> ${escapeHtml(deltaLabel)}.</p>
      <p><strong>Impacto técnico:</strong> ${gpuChange}${vramChange} No hay un benchmark comparable publicado aquí, así que no se estima el porcentaje de mejora.</p>
      <p class="component-data-note">La disponibilidad y el precio pueden cambiar antes de que vuelva a estar disponible.</p>
      ${futureSourceLink}
    </aside>
  `;
}

export function renderComponentCard(container, item, optionalItem) {
  if (!item) {
    container.innerHTML = `
      <article class="component-card component-card-empty" aria-labelledby="component-empty-title">
        <span class="component-section-label">Ampliación opcional</span>
        <h3 id="component-empty-title">Aún no hay tarjeta gráfica dedicada</h3>
        <p>El procesador aporta salida de imagen para el escritorio. Para juegos exigentes o modelos de IA grandes, una GPU dedicada puede aumentar la memoria gráfica disponible y el rendimiento paralelo.</p>
        <p class="component-data-note">La mejora depende del modelo concreto; se mostrarán precio, VRAM y consumo cuando se seleccione una opción disponible.</p>
        ${optionalItem?.source ? renderFutureUpgrade(optionalItem.source, optionalItem.specs?.price_eur) : ""}
      </article>
    `;
    return;
  }

  const source = item.source || {};
  const price = item.specs?.price_eur;
  const stockLabel =
    source.in_stock === true
      ? "Disponible en tienda"
      : source.in_stock === false
        ? "Sin stock"
        : "Stock no consultado";
  let sourceLink = "";
  if (source.url) {
    try {
      const url = new URL(source.url);
      if (url.protocol === "https:" && url.hostname === "lifeinformatica.com") {
        sourceLink = `<a class="component-source-link" href="${escapeHtml(url.href)}" target="_blank" rel="noopener noreferrer">Ver ficha en Life Informàtica</a>`;
      }
    } catch {
      sourceLink = "";
    }
  }
  const brand = source.brand || item.brand;
  const purpose = item.what_it_does || "Función del componente no especificada.";
  const priceLabel =
    typeof price === "number" ? `${price.toLocaleString("es-ES")} €` : "No disponible";
  const category = escapeHtml(categoryLabels[item.category] || item.category);
  const name = escapeHtml(item.name);
  const icon = getMinimalIllustration(item.category, item.name);

  container.innerHTML = `
    <article class="component-card" aria-labelledby="component-name">
      <header class="component-card-header">
        <div class="card-illustration" aria-hidden="true">
          ${icon}
        </div>
        <div class="component-card-title">
          <span class="component-section-label">${category}</span>
          <h3 id="component-name">${name}</h3>
          ${brand ? `<span class="component-brand">Marca: <strong>${escapeHtml(brand)}</strong></span>` : ""}
        </div>
      </header>

      <section class="component-purpose" aria-labelledby="component-purpose-title">
        <h4 id="component-purpose-title">Qué hace en tu equipo</h4>
        <p>${escapeHtml(purpose)}</p>
      </section>

      <section class="component-facts" aria-labelledby="component-facts-title">
        <div class="component-section-heading">
          <h4 id="component-facts-title">Datos concretos</h4>
          <span>Solo especificaciones publicadas</span>
        </div>
        ${renderMetrics(item.category, item.specs)}
      </section>

      ${renderStockNotice(source)}
      ${renderFutureUpgrade(source, price)}

      <footer class="component-card-footer">
        <div class="component-price">
          <span>Precio en tienda</span>
          <strong>${priceLabel}</strong>
          <span class="component-stock ${source.in_stock === false ? "out-of-stock" : ""}">${stockLabel}</span>
        </div>
        ${sourceLink}
      </footer>
    </article>
  `;
}
