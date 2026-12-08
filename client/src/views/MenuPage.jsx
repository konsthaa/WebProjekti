import {useEffect, useState} from 'react';
import {fetchData} from '../utils/fetchData';
import AdminProducts from '../components/AdminProducts';
import {DietBadges, DietLegend} from '../components/DietBadges';
import ItemCard from '../components/ItemCard';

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
      {products.length > 0 && <DietLegend />}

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
              <section key={category} className="mb-8">
                <h2>{category}</h2>
                <ul className="space-y-3">
                  {categoryProducts.map((product) => (
                    <ItemCard
                      key={product.product_id}
                      name={product.name}
                      price={product.price}
                      description={product.description}
                      imageUrl={product.image_url || product['image url']}
                      badges={
                        <DietBadges
                          veg={product.veg}
                          glut={product.glut}
                          lacto={product.lacto}
                        />
                      }
                    >
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="inline-flex h-9 items-center rounded-lg border border-ink/20">
                          <button
                            type="button"
                            onClick={() => changeQuantity(product.product_id, -1)}
                            aria-label={`Decrease ${product.name} quantity`}
                            className="inline-flex h-full w-9 cursor-pointer items-center justify-center rounded-l-lg transition-colors hover:bg-canvas"
                          >
                            −
                          </button>
                          <span
                            aria-live="polite"
                            className="min-w-8 text-center"
                          >
                            {quantities[product.product_id] ?? 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => changeQuantity(product.product_id, 1)}
                            aria-label={`Increase ${product.name} quantity`}
                            className="inline-flex h-full w-9 cursor-pointer items-center justify-center rounded-r-lg transition-colors hover:bg-canvas"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddToCart(product)}
                          className="btn-primary h-9 cursor-pointer py-0 text-sm"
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
                          Added {addedItem.quantity} × {product.name} to cart.
                        </p>
                      )}
                    </ItemCard>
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
