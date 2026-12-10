import {useEffect, useState} from 'react';
import {supabase} from '../lib/supabaseClient';
import {fetchData} from '../utils/fetchData';

const emptyProduct = {
  name: '',
  description: '',
  price: '',
  category: '',
  veg: false,
  glut: false,
  lacto: false,
  image_url: '',
};

const fieldClassName =
  'mt-1 block w-full rounded-md border border-ink/20 bg-canvas px-3 py-2 text-ink shadow-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent';
const labelClassName = 'block text-sm font-medium text-ink/80';
const buttonClassName =
  'rounded-md border border-ink/20 bg-surface px-3 py-2 font-medium text-ink hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-60';

/**
 * Gets the current admin session's access token.
 *
 * @returns {Promise<string>} The Supabase access token.
 * @throws {Error} If there is no active session or session retrieval fails.
 */
async function getAdminAccessToken() {
  const {
    data: {session},
    error,
  } = await supabase.auth.getSession();

  if (error) throw error;
  if (!session) throw new Error('Sign in with an Admin account first.');
  return session.access_token;
}

/**
 * Provides the admin interface for creating and managing products.
 *
 * @param {Object} props
 * @param {Function} props.onChanged - Called after a successful product change.
 * @returns {JSX.Element|null} The admin controls, or nothing for non-admin users.
 */
function AdminProducts({onChanged}) {
  const [session, setSession] = useState(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [role, setRole] = useState(null);
  const [accessError, setAccessError] = useState('');
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedId, setSelectedId] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [form, setForm] = useState(emptyProduct);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({data, error: sessionError}) => {
      if (!mounted) return;
      if (sessionError) setAccessError(sessionError.message);
      setSession(data.session);
      setSessionLoaded(true);
    });

    const {
      data: {subscription},
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setSessionLoaded(true);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!sessionLoaded) return;
    if (!session?.user) {
      setRole(null);
      setProducts([]);
      return;
    }

    let mounted = true;
    setRole(null);
    setAccessError('');

    async function loadRole() {
      const {data, error: profileError} = await supabase
        .from('USERS')
        .select('role')
        .eq('auth_user_id', session.user.id)
        .maybeSingle();

      if (!mounted) return;
      if (profileError) {
        setAccessError(`Could not verify admin access: ${profileError.message}`);
      } else {
        setRole(data?.role ?? null);
      }
    }

    loadRole();

    return () => {
      mounted = false;
    };
  }, [session, sessionLoaded]);

  useEffect(() => {
    if (role !== 'admin' || !session?.access_token) return undefined;

    let mounted = true;
    setProductsLoading(true);
    setAccessError('');

    fetchData('/api/v1/products/admin', {
      headers: {Authorization: `Bearer ${session.access_token}`},
    })
      .then((result) => {
        if (mounted) setProducts(result);
      })
      .catch((requestError) => {
        if (mounted) {
          setAccessError(
            requestError instanceof Error
              ? requestError.message
              : 'Could not load products for administration.',
          );
        }
      })
      .finally(() => {
        if (mounted) setProductsLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [role, session]);

  function selectProduct(id) {
    const product = products.find((entry) => String(entry.product_id) === id);
    setSelectedId(id);
    setIsCreating(false);
    setForm(
      product
        ? {
            name: product.name ?? '',
            description: product.description ?? '',
            price: String(product.price ?? ''),
            category: product.category ?? '',
            veg: Boolean(product.veg),
            glut: Boolean(product.glut),
            lacto: Boolean(product.lacto),
            image_url: product.image_url ?? '',
          }
        : emptyProduct,
    );
    setError('');
    setMessage('');
  }

  function updateField(event) {
    const {name, value, checked, type} = event.target;
    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  async function saveProduct(updates, successMessage) {
    setError('');
    setMessage('');
    setSaving(true);

    try {
      const token = await getAdminAccessToken();
      const updatedProduct = await fetchData(
        `/api/v1/products/${encodeURIComponent(selectedId)}`,
        {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updates),
        },
      );

      setProducts((current) =>
        current.map((product) =>
          product.product_id === updatedProduct.product_id
            ? updatedProduct
            : product,
        ),
      );
      setForm({
        name: updatedProduct.name ?? '',
        description: updatedProduct.description ?? '',
        price: String(updatedProduct.price ?? ''),
        category: updatedProduct.category ?? '',
        veg: Boolean(updatedProduct.veg),
        glut: Boolean(updatedProduct.glut),
        lacto: Boolean(updatedProduct.lacto),
        image_url: updatedProduct.image_url ?? '',
      });
      setMessage(successMessage);
      onChanged();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not update product.',
      );
    } finally {
      setSaving(false);
    }
  }

  function startCreating() {
    setIsCreating(true);
    setSelectedId('');
    setForm(emptyProduct);
    setError('');
    setMessage('');
  }

  async function createProduct() {
    setError('');
    setMessage('');
    setSaving(true);

    try {
      const token = await getAdminAccessToken();
      const {image_url: imageUrl, ...rest} = form;
      const newProduct = await fetchData('/api/v1/products', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        // An empty image URL is left out instead of saved as an empty string
        body: JSON.stringify({
          ...rest,
          price: Number(form.price),
          ...(imageUrl.trim() ? {image_url: imageUrl.trim()} : {}),
        }),
      });

      setProducts((current) => [...current, newProduct]);
      setIsCreating(false);
      setSelectedId(String(newProduct.product_id));
      setMessage('Product added.');
      onChanged();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not add product.',
      );
    } finally {
      setSaving(false);
    }
  }

  function submitProduct(event) {
    event.preventDefault();
    if (isCreating) {
      createProduct();
      return;
    }
    saveProduct({...form, price: Number(form.price)}, 'Product updated.');
  }

  const selectedProduct = products.find(
    (product) => String(product.product_id) === selectedId,
  );

  if (role !== 'admin') {
    return accessError ? (
      <p className="text-sm text-red-300" role="alert">
        {accessError}
      </p>
    ) : null;
  }

  return (
    <>
      <button
        className={`${buttonClassName} mb-4`}
        type="button"
        onClick={() => setIsOpen(true)}
      >
        Manage menu products
      </button>
      {accessError && (
        <p className="mb-4 text-sm text-red-300" role="alert">
          {accessError}
        </p>
      )}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-black/50 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsOpen(false);
          }}
        >
          <section
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg bg-surface p-5 text-ink shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-admin-title"
          >
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2 id="product-admin-title" className="m-0 text-xl font-bold">
                Manage menu products
              </h2>
              <button
                className={buttonClassName}
                type="button"
                onClick={() => setIsOpen(false)}
              >
                Close
              </button>
            </div>

            {productsLoading ? (
              <p>Loading products...</p>
            ) : (
              <>
                <div className="flex items-end gap-3">
                  {products.length === 0 ? (
                    <p className="flex-1">No products found.</p>
                  ) : (
                    <label className={`${labelClassName} flex-1`}>
                      Product
                      <select
                        className={fieldClassName}
                        value={selectedId}
                        onChange={(event) => selectProduct(event.target.value)}
                      >
                        <option value="">Select a product</option>
                        {products.map((product) => (
                          <option
                            key={product.product_id}
                            value={product.product_id}
                          >
                            {product.name} (#{product.product_id})
                            {product.active ? '' : ' — inactive'}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <button
                    className={buttonClassName}
                    type="button"
                    disabled={saving}
                    onClick={startCreating}
                  >
                    New product
                  </button>
                </div>

                {(selectedProduct || isCreating) && (
                  <>
                    {selectedProduct && (
                      <div className="mt-4 flex items-center justify-between gap-3">
                        <p className="text-sm">
                          Menu status:{' '}
                          <strong>
                            {selectedProduct.active ? 'Active' : 'Inactive'}
                          </strong>
                        </p>
                        <button
                          className={buttonClassName}
                          type="button"
                          disabled={saving}
                          onClick={() =>
                            saveProduct(
                              {active: !selectedProduct.active},
                              selectedProduct.active
                                ? 'Product deactivated.'
                                : 'Product activated.',
                            )
                          }
                        >
                          {selectedProduct.active ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    )}

                    <form className="mt-4 space-y-3" onSubmit={submitProduct}>
                      {[
                        ['name', 'Name', 'text'],
                        ['price', 'Price', 'number'],
                        ['category', 'Category', 'text'],
                        ['image_url', 'Image URL', 'text'],
                      ].map(([name, label, type]) => (
                        <label key={name} className={labelClassName}>
                          {label}
                          <input
                            className={fieldClassName}
                            name={name}
                            type={type}
                            value={form[name]}
                            onChange={updateField}
                            required={name !== 'image_url'}
                            min={type === 'number' ? '0' : undefined}
                            step={type === 'number' ? '0.01' : undefined}
                          />
                        </label>
                      ))}
                      <label className={labelClassName}>
                        Description
                        <textarea
                          className={fieldClassName}
                          name="description"
                          value={form.description}
                          onChange={updateField}
                          rows={3}
                        />
                      </label>
                      <div className="flex flex-wrap gap-4">
                        {[
                          ['veg', 'Vegetarian'],
                          ['glut', 'Gluten-free'],
                          ['lacto', 'Lactose-free'],
                        ].map(([name, label]) => (
                          <label
                            key={name}
                            className="inline-flex items-center gap-2 text-sm text-ink/80"
                          >
                            <input
                              name={name}
                              type="checkbox"
                              checked={form[name]}
                              onChange={updateField}
                            />
                            {label}
                          </label>
                        ))}
                      </div>
                      <button
                        className={buttonClassName}
                        type="submit"
                        disabled={saving}
                      >
                        {saving
                          ? 'Saving...'
                          : isCreating
                            ? 'Add product'
                            : 'Save changes'}
                      </button>
                    </form>
                  </>
                )}
              </>
            )}

            {message && (
              <p className="mt-4 text-sm text-emerald-300" role="status">
                {message}
              </p>
            )}
            {error && (
              <p className="mt-4 text-sm text-red-300" role="alert">
                {error}
              </p>
            )}
          </section>
        </div>
      )}
    </>
  );
}

export default AdminProducts;
