> **Aviso WIP (Work in Progress):** Este proyecto está en desarrollo con una finalidad puramente demo para testear herramientas de IA. Los precios, especificaciones y reglas son orientativos y están sujetos a cambios.

# Asesor PC V1

Demo estática y privada (sin servidor, sin envío de datos ni consumo de tokens) para explorar piezas de ordenador de escritorio por fases, con ilustraciones vectoriales minimalistas y jerarquía tipográfica editorial.

## Novedades de esta versión

- **Ilustraciones vectoriales minimalistas (`src/ui/illustrations.js`):** Cada objetivo, enfoque y componente cuenta con un icono/ilustración de línea fina (1.5 px) y esquemas limpios sin depender de fotografías externas.
- **Jerarquía tipográfica editorial:** Títulos con contraste entre idea principal y subtítulo suave («Objetivo. Elige tu punto de partida.»), tarjetas limpias de selección y cuadrícula de especificaciones clave con iconos de línea.
- **Ortografía cuidada y accesibilidad WCAG AA:** Textos revisados con tildes y signos de interrogación completos, contraste verificado y navegación por teclado.

## Uso rápido

- **Evaluaciones (Node 18+):** `npm run eval`
- **Interfaz web:** Abre `index.html` mediante un servidor estático local (por ejemplo `npx serve .` o `python3 -m http.server`) para evitar restricciones de módulos ES en `file://`.
