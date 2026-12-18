> **Aviso WIP (Work in Progress):** Este proyecto está en desarrollo con una finalidad puramente demo para testear herramientas de IA. Los precios, especificaciones y reglas son orientativos y están sujetos a cambios.

# Asesor PC V1

Configurador estático de ordenador de escritorio: uso, propuesta, espacio para gráfica y detalle de cada pieza. Incluye un esquema 2D interactivo, fichas de componentes con datos medibles y un catálogo de piezas con precios de demostración. No procesa compras ni necesita credenciales en el navegador.

## Novedades de esta versión

- **Esquema 2D interactivo (`src/ui/schematic.js`):** Cada pieza se selecciona con ratón o teclado; muestra el espacio reservado para gráfica.
- **Detalle de pieza (`src/ui/piece-copy.js`):** Explica qué hace cada pieza, dónde va y qué implica cambiarla, con alternativas compatibles en "Cambiar pieza".
- **Precios y stock de demostración:** Snapshot inicial del catálogo en `src/data/catalog.json`. La lista de componentes compatibles está en `src/data/catalog-source.json`; se excluyen reacondicionados.
- **Atribución:** La interfaz indica GitHub Copilot y deja claro que no se ha declarado un modelo concreto.

## Uso rápido

- **Evaluaciones (Node 18+):** `npm run eval`
- **Interfaz web:** Abre `index.html` mediante un servidor estático local (por ejemplo `npx serve .` o `python3 -m http.server`) para evitar restricciones de módulos ES en `file://`.

## Actualizar precios de demostración

Los precios solo se actualizan manualmente. En el resumen de compra, pulsa **Actualizar precios demo**. GitHub abrirá la acción **Actualizar precios demo**. Selecciona la rama `main` y pulsa **Run workflow**. Cuando termine en verde, el workflow guarda el nuevo snapshot en el repositorio y GitHub Pages lo publica; recarga la web para ver los datos.

También se puede iniciar desde GitHub: **Actions → Actualizar precios demo → Run workflow**. La acción consulta solo los IDs incluidos en `src/data/catalog-source.json`, valida la respuesta y actualiza `src/data/catalog.json`. No se guarda ningún token en la web. Si falla la consulta, el snapshot existente no se sobrescribe.

Los precios y el stock son de demostración: pueden no reflejar el momento actual y no deben usarse para comprar.

## Licencia

El código está bajo licencia [MIT](./LICENSE). Los nombres de marcas y productos del catálogo pertenecen a sus respectivos titulares.
