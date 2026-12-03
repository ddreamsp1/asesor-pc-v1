// Explica qué cambia al sustituir una pieza por otra, a partir de las especificaciones publicadas.
// Devuelve frases cortas; si no hay diferencias medibles, lo indica en lugar de inventar nada.

const differs = (a, b) => a !== undefined && b !== undefined && a !== null && b !== null && a !== b;

const RULES = {
  cpu: [
    (c, n) =>
      c.cores === n.cores && c.threads === n.threads
        ? `Mismos núcleos (${n.cores}) e hilos (${n.threads}): la potencia en tareas con varios hilos se mantiene.`
        : `Núcleos: ${c.cores} → ${n.cores}, hilos: ${c.threads} → ${n.threads}. Más núcleos ayudan en multitarea y cargas largas.`,
    (c, n) =>
      differs(c.boost_clock_ghz, n.boost_clock_ghz)
        ? `Frecuencia máxima ${c.boost_clock_ghz} GHz → ${n.boost_clock_ghz} GHz: más frecuencia responde mejor en tareas de un solo hilo.`
        : null,
    (c, n) =>
      differs(c.integrated_graphics_compute_units, n.integrated_graphics_compute_units)
        ? `Gráfica integrada ${c.integrated_gpu_model} (${c.integrated_graphics_compute_units} unidades) → ${n.integrated_gpu_model} (${n.integrated_graphics_compute_units} unidades). Afecta al vídeo y a los gráficos sin tarjeta dedicada.`
        : null,
    (c, n) =>
      differs(c.tdp_watts, n.tdp_watts)
        ? `TDP de referencia ${c.tdp_watts} W → ${n.tdp_watts} W: influye en el calor y en el disipador.`
        : null,
    (c, n) => (differs(c.socket, n.socket) ? `Cambia el socket (${c.socket} → ${n.socket}): obliga a cambiar la placa.` : null)
  ],
  motherboard: [
    (c, n) => (differs(c.form_factor, n.form_factor) ? `Formato ${c.form_factor} → ${n.form_factor}: debe caber en tu caja.` : null),
    (c, n) => (differs(c.ram_slots, n.ram_slots) ? `Ranuras de memoria ${c.ram_slots} → ${n.ram_slots}: limitan cuánta RAM puedes ampliar.` : null),
    (c, n) => (differs(c.m2_slots, n.m2_slots) ? `Ranuras M.2 ${c.m2_slots} → ${n.m2_slots}: cuántos discos NVMe puedes añadir.` : null),
    (c, n) => (differs(c.sata_ports, n.sata_ports) ? `Puertos SATA ${c.sata_ports} → ${n.sata_ports}.` : null)
  ],
  ram: [
    (c, n) =>
      differs(c.capacity_gb, n.capacity_gb)
        ? `Capacidad ${c.capacity_gb} GB → ${n.capacity_gb} GB: más memoria evita ralentizaciones con varias aplicaciones y modelos grandes.`
        : null,
    (c, n) => (differs(c.speed_mts, n.speed_mts) ? `Velocidad ${c.speed_mts} → ${n.speed_mts} MT/s: efecto pequeño en uso normal.` : null),
    (c, n) => (differs(c.latency_cl, n.latency_cl) ? `Latencia CL${c.latency_cl} → CL${n.latency_cl}: efecto pequeño en uso normal.` : null),
    (c, n) => (differs(c.modules, n.modules) ? `Módulos ${c.modules} → ${n.modules}: con dos módulos se aprovecha el doble canal.` : null)
  ],
  storage: [
    (c, n) => (differs(c.capacity_gb, n.capacity_gb) ? `Capacidad ${c.capacity_gb} GB → ${n.capacity_gb} GB de espacio para sistema y archivos.` : null),
    (c, n) => (differs(c.interface, n.interface) ? `Interfaz ${c.interface} → ${n.interface}.` : null)
  ],
  cooler: [() => "Sin altura ni nivel de ruido publicados en la ficha: compara las medidas del fabricante antes de comprar."],
  psu: [
    (c, n) => (differs(c.watts, n.watts) ? `Potencia ${c.watts} W → ${n.watts} W: más margen para ampliar la gráfica.` : null),
    (c, n) =>
      differs(c.efficiency_rating, n.efficiency_rating)
        ? `Certificación ${c.efficiency_rating} → ${n.efficiency_rating}: la de mayor nivel desperdicia menos energía con carga alta.`
        : null
  ],
  case: [
    (c, n) => (differs(c.form_factor, n.form_factor) ? `Formato ${c.form_factor} → ${n.form_factor}: admite placas de ese tamaño.` : null)
  ],
  gpu: [
    (c, n) => (differs(c.vram_gb, n.vram_gb) ? `Memoria de vídeo ${c.vram_gb} GB → ${n.vram_gb} GB: más VRAM permite modelos de IA más grandes.` : null),
    (c, n) => (differs(c.board_power_watts, n.board_power_watts) ? `Consumo ${c.board_power_watts} W → ${n.board_power_watts} W: más consumo, más calor.` : null)
  ]
};

export function impactLines(slot, current, candidate) {
  const c = current?.specs || {};
  const n = candidate?.specs || {};
  const rules = RULES[slot] || [];
  const lines = rules.map((rule) => rule(c, n)).filter(Boolean);
  if (!lines.length) return ["Las especificaciones publicadas son equivalentes; la diferencia está sobre todo en el precio."];
  return lines;
}
