> **Aviso WIP (Work in Progress):** Este proyecto está en desarrollo con una finalidad puramente demo para testear herramientas de IA. Los precios, especificaciones y reglas son orientativos y están sujetos a cambios.

# Asesor PC V1

Demo estática y privada (sin servidor, sin envío de datos ni consumo de tokens) para explorar piezas de ordenador de escritorio, su ubicación en un chasis ATX, trade-offs, ampliabilidad y reglas de compatibilidad.

## Enfoque visual y de accesibilidad (WCAG AA)

- **Estética de producto limpia (`src/styles/tokens.css` y `src/styles/main.css`):** Superficies neutras claras (`#f5f5f7` / `#ffffff`), bordes sutiles, tipografía escalonada, amplio respiro visual y tarjetas de componente orientadas a qué aporta cada pieza y cómo encaja.
- **Guía en 3 pasos + presets:** En lugar de un formulario técnico denso por piezas, parte de tu uso, compatibilidad heredada y presupuesto, manteniendo avisos de compatibilidad y trade-offs claros.
- **Accesibilidad WCAG 2.1/2.2 AA:** Contrastes verificados (>= 4.5:1 en texto normal), navegación por teclado (`Tab`, `Enter`, `Space`), `:focus-visible`, etiquetas explícitas y regiones `aria-live="polite"`.

## Uso rápido

- **Evaluaciones (Node 18+):** `npm run eval`
- **Interfaz web:** Abre `index.html` mediante un servidor estático local (por ejemplo `npx serve .` o `python3 -m http.server`) para evitar restricciones de módulos ES en `file://`.
