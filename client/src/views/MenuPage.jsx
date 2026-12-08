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

  const groupedProducts = products.reduce((groups, product) => {
    const category = product.category || 'Other';
    if (!groups[category]) groups[category] = [];
    groups[category].push(product);
    return groups;
  }, {});

  return (
    <main>
      <AdminProducts onChanged={() => setRefreshKey((current) => current + 1)} />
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
                          <button
                            type="button"
                            onClick={() => addToCart(product)}
                            className="cursor-pointer underline-offset-4 hover:font-bold hover:underline"
                          >
                            Add to cart
                          </button>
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
