> **Aviso WIP (Work in Progress):** Este proyecto está en desarrollo con una finalidad puramente demo para testear herramientas de IA. Los precios, especificaciones y reglas son orientativos y están sujetos a cambios.

# Asesor PC V1

Demo estática y privada (sin servidor, sin envío de datos ni consumo de tokens) para explorar piezas de ordenador de escritorio por fases, sin sobrecargar la pantalla inicial.

## Cómo funciona la experiencia

- **Fase 1 — Tu objetivo:** Eliges el uso principal (*Ofimática*, *IA en local* o *Juegos*) en tarjetas visuales grandes.
- **Fase 2 — Ritmo de compra:** Decides si empiezas *Ya con lo esencial (ampliable)* o *Ir a por todas desde el día 1*.
- **Fase 3 — Resultado y ajuste fino:** Ves el equipo recomendado, su esquema ATX, la ficha de cada pieza, el resumen de compra y un panel plegable para preferencias avanzadas (presupuesto, discos SATA, monitor DVI o lector óptico) y guardarraíles.

## Uso rápido

- **Evaluaciones (Node 18+):** `npm run eval`
- **Interfaz web:** Abre `index.html` mediante un servidor estático local (por ejemplo `npx serve .` o `python3 -m http.server`) para evitar restricciones de módulos ES en `file://`.
