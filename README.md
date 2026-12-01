> **Aviso WIP (Work in Progress):** Este proyecto está en desarrollo con una finalidad puramente demo para testear herramientas de IA. Los precios, especificaciones y reglas son orientativos y están sujetos a cambios.

# Asesor PC V1

Demo estática y privada (sin servidor, sin envío de datos ni consumo de tokens) para explorar piezas de ordenador de escritorio, su ubicación en un chasis ATX, trade-offs, ampliabilidad y reglas de compatibilidad.

## Novedades de diseño y accesibilidad (WCAG AA)

- **Design tokens (`src/styles/tokens.css`):** Variables semánticas de color, superficie, foco, tipografía, espaciado y radios, con contrastes verificados (>= 4.5:1 en texto normal) y soporte para `prefers-reduced-motion` y `prefers-contrast`.
- **Flujo guiado en 3 pasos:** Divide la configuración en *1. Uso y base*, *2. Compatibilidad y legado* y *3. Revisión y presupuesto*, evitando formularios largos de golpe.
- **Esquema SVG y controles accesibles:** Etiquetas semánticas, soporte de teclado (`Enter` / `Space` y `:focus-visible`), indicadores textuales además del color y regiones `aria-live="polite"` para actualizaciones dinámicas.

## Uso rápido

- **Evaluaciones (Node 18+):** `npm run eval`
- **Interfaz web:** Abre `index.html` mediante un servidor estático local (por ejemplo `npx serve .` o `python3 -m http.server`) para evitar restricciones de módulos ES en `file://`.
