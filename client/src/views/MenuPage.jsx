import {useEffect, useState} from 'react';
import {fetchData} from '../utils/fetchData';
import AdminProducts from '../components/AdminProducts';

/**
 * Displays the product menu and lets visitors add products to their cart.
 *
 * @param {Object} props
 * @param {Function} props.addToCart - Adds a product to the shared cart.
 * @returns {JSX.Element} The menu page.
 */
function MenuPage({addToCart}) {
  const [products, setProducts] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [addedItem, setAddedItem] = useState(null);
  const [isAddedItemVisible, setIsAddedItemVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchProducts() {
      try {
        const result = await fetchData('/api/v1/products');

        if (!cancelled) {
          setProducts(result);
          setErrorMsg(null);
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMsg(
            error instanceof Error ? error.message : 'Failed to load products',
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchProducts();

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  useEffect(() => {
    if (!addedItem) return undefined;

    setIsAddedItemVisible(true);
    const fadeTimeout = window.setTimeout(
      () => setIsAddedItemVisible(false),
      2500,
    );
    const removeTimeout = window.setTimeout(() => setAddedItem(null), 3000);

    return () => {
      window.clearTimeout(fadeTimeout);
      window.clearTimeout(removeTimeout);
    };
  }, [addedItem]);

  function changeQuantity(productId, change) {
    setQuantities((current) => ({
      ...current,
      [productId]: Math.max(1, (current[productId] ?? 1) + change),
    }));
  }

  function handleAddToCart(product) {
    const quantity = quantities[product.product_id] ?? 1;
    addToCart(product, quantity);
    setAddedItem({productId: product.product_id, quantity});

    // Palauta valitsin yhteen tuotteen lisäämisen jälkeen.
    setQuantities((current) => ({
      ...current,
      [product.product_id]: 1,
    }));
  }

  const groupedProducts = products.reduce((groups, product) => {
    const category = product.category || 'Other';
    if (!groups[category]) groups[category] = [];
    groups[category].push(product);
    return groups;
  }, {});

  return (
    <main>
      <AdminProducts
        onChanged={() => setRefreshKey((current) => current + 1)}
      />
      <section id="menu">
        {loading ? (
          <p>Loading menu...</p>
        ) : errorMsg ? (
          <p role="alert" className="text-red-300">
            Error: {errorMsg}
          </p>
        ) : products.length === 0 ? (
          <p>No products found.</p>
        ) : (
          Object.entries(groupedProducts).map(
            ([category, categoryProducts]) => (
              <section key={category}>
                <h2>{category}</h2>
                <ul style={{listStyle: 'none', padding: 0}}>
                  {categoryProducts.map((product) => (
                    <li
                      key={product.product_id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem',
                        border: '1px solid rgba(251, 246, 238, 0.18)',
                        backgroundColor: 'var(--color-surface)',
                        borderRadius: '8px',
                        padding: '1.25rem',
                        marginBottom: '1rem',
                      }}
                    >
                      <div style={{flex: 1, minWidth: 0}}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <h3 style={{margin: 0, fontSize: '1.2rem'}}>
                            #{product.product_id} — {product.name}
                          </h3>
                          <strong style={{fontSize: '1.1rem'}}>
                            {Number(product.price).toFixed(2)} €
                          </strong>
                        </div>

                        <p
                          style={{
                            margin: '0.5rem 0',
                            color: 'var(--color-ink)',
                          }}
                        >
                          {product.description}
                        </p>

                        <div
                          style={{
                            fontSize: '0.9rem',
                            color: 'rgba(251, 246, 238, 0.72)',
                            marginTop: '0.75rem',
                          }}
                        >
                          <p style={{margin: '0.25rem 0'}}>
                            <strong>Dietary & Allergens:</strong> Vegetarian:{' '}
                            {product.veg ? 'Yes' : 'No'} | Gluten-free:{' '}
                            {product.glut ? 'Yes' : 'No'} | Lactose-free:{' '}
                            {product.lacto ? 'Yes' : 'No'}
                          </p>
                          <div className="mt-3 flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                changeQuantity(product.product_id, -1)
                              }
                              aria-label={`Decrease ${product.name} quantity`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded border"
                            >
                              −
                            </button>
                            <span aria-live="polite">
                              {quantities[product.product_id] ?? 1}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                changeQuantity(product.product_id, 1)
                              }
                              aria-label={`Increase ${product.name} quantity`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded border"
                            >
                              +
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAddToCart(product)}
                              className="inline-flex h-8 items-center justify-center rounded border border-emerald-800 bg-emerald-800 px-3 text-white transition-colors hover:border-emerald-700 hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                            >
                              Add to cart
                            </button>
                          </div>
                          {addedItem?.productId === product.product_id && (
                            <p
                              role="status"
                              aria-live="polite"
                              className={`mt-2 text-sm text-emerald-300 transition-opacity duration-500 ${
                                isAddedItemVisible ? 'opacity-100' : 'opacity-0'
                              }`}
                            >
                              Added {addedItem.quantity} × {product.name} to
                              cart.
                            </p>
                          )}
                        </div>
                      </div>

                      {(product.image_url || product['image url']) && (
                        <img
                          src={product.image_url || product['image url']}
                          alt={product.name}
                          style={{
                            width: '140px',
                            height: '110px',
                            objectFit: 'cover',
                            borderRadius: '6px',
                            flexShrink: 0,
                          }}
                        />
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ),
          )
        )}
      </section>
    </main>
  );
}

export default MenuPage;
