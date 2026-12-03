// Resuelve un componente del catálogo base enriquecido con el precio y stock de la tienda.
// Si no hay ningún producto con datos para ese componente, devuelve el componente base.

export function createPartResolver({ components = [], priceCatalog = {} } = {}) {
  const componentsById = new Map(components.map((component) => [component.id, component]));
  const productsById = priceCatalog.products || {};

  const productOf = (productId) => productsById[String(productId)];

  const resolve = (componentId) => {
    if (!componentId) return null;

    const component = componentsById.get(componentId);
    if (!component) return undefined;

    const productIds = priceCatalog.component_options?.[componentId] || [];
    if (!productIds.length) return component;

    const products = productIds.map(productOf).filter(Boolean);
    const preferredProduct = products[0];
    const selectedProduct = products.find((product) => product.in_stock) || preferredProduct;
    if (!selectedProduct) return component;

    const futureProducts = (priceCatalog.future_options?.[componentId] || [])
      .map(productOf)
      .filter(Boolean);

    return {
      ...component,
      name: selectedProduct.name,
      brand: selectedProduct.brand,
      specs: {
        ...selectedProduct.specs,
        price_eur: selectedProduct.price_eur,
        weight_kg: selectedProduct.weight_kg,
        dimensions_cm: selectedProduct.dimensions_cm
      },
      source: {
        product_id: selectedProduct.id,
        sku: selectedProduct.sku,
        brand: selectedProduct.brand,
        in_stock: selectedProduct.in_stock,
        checked_at: priceCatalog.last_checked_at,
        used_fallback: selectedProduct.id !== preferredProduct.id,
        preferred_product: preferredProduct,
        selected_product: selectedProduct,
        future_products: futureProducts,
        price_impact_eur:
          typeof preferredProduct.price_eur === "number" &&
          typeof selectedProduct.price_eur === "number"
            ? selectedProduct.price_eur - preferredProduct.price_eur
            : null
      }
    };
  };

  return {
    resolve,
    lastCheckedAt: priceCatalog.last_checked_at || null
  };
}
