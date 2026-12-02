> **Aviso WIP (Work in Progress):** Este proyecto está en desarrollo con una finalidad puramente demo para testear herramientas de IA. Los precios, especificaciones y reglas son orientativos y están sujetos a cambios.

# Asesor PC V1

Configurador estático de ordenador de escritorio por fases. Incluye un esquema 2D interactivo, fichas de componentes con datos medibles y un catálogo seleccionado de Life Informàtica. No procesa compras ni necesita credenciales en el navegador.

## Novedades de esta versión

- **Esquema 2D interactivo (`src/ui/pc-diagram.js`):** Piezas con siluetas diferenciadas, selección con ratón o teclado y GPU opcional.
- **Fichas medibles (`src/ui/component-card.js`):** Muestra solo especificaciones disponibles, con unidades y marca/modelo de tienda; no inventa decibelios ni dimensiones ausentes.
- **Precios y stock:** Snapshot inicial del catálogo de Life Informàtica en `src/data/life-informatica-products.json`. La lista de productos compatibles está acotada en `src/data/life-informatica-sources.json`; se excluyen reacondicionados.
- **Atribución:** La interfaz indica GitHub Copilot y deja claro que no se ha declarado un modelo concreto.

## Uso rápido

- **Evaluaciones (Node 18+):** `npm run eval`
- **Interfaz web:** Abre `index.html` mediante un servidor estático local (por ejemplo `npx serve .` o `python3 -m http.server`) para evitar restricciones de módulos ES en `file://`.

## Actualizar precios y disponibilidad

En el resumen de compra, pulsa **Obtener últimos precios**. GitHub abrirá la acción **Actualizar precios de Life Informàtica**. Selecciona la rama `main` y pulsa **Run workflow**. Cuando termine en verde, el workflow guarda el nuevo snapshot en el repositorio y GitHub Pages lo publica; recarga la web para ver los datos.

También se puede iniciar desde GitHub: **Actions → Actualizar precios de Life Informàtica → Run workflow**. La acción consulta solo los IDs incluidos en `src/data/life-informatica-sources.json`, valida la respuesta y actualiza `src/data/life-informatica-products.json`. No se guarda ningún token en la web. Si falla la consulta, el snapshot existente no se sobrescribe.

La fuente es la [Store API pública de Life Informàtica](https://lifeinformatica.com/wp-json/wc/store/products). Precio y stock pueden cambiar después de la consulta. La tienda no siempre publica medidas; cuando faltan, se omiten en lugar de estimarlas.
