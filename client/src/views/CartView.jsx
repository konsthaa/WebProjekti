import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {useCreateOrder} from '../hooks/apiHooks';
import {supabase} from '../lib/supabaseClient';
import {fetchData} from '../utils/fetchData';

const EMPTY_ADDRESS = {
  address: '',
  postal_code: '',
  city: '',
  country: '',
};

/**
 * Shows the shopping cart and submits dine-in or delivery orders.
 *
 * @param {Object} props
 * @param {Array<Object>} [props.cart=[]] - Cart entries with product and quantity.
 * @param {Function} props.updateQuantity - Updates a cart item's quantity.
 * @param {Function} props.removeFromCart - Removes a product from the cart.
 * @param {Function} props.clearCart - Empties the cart after a successful order.
 * @param {string} [props.token] - Optional Supabase access token.
 * @returns {JSX.Element} The cart and checkout form.
 */
const CartView = ({
  cart = [],
  updateQuantity,
  removeFromCart,
  clearCart,
  token,
}) => {
  const [statusMessage, setStatusMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [method, setMethod] = useState('');
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [newAddress, setNewAddress] = useState(EMPTY_ADDRESS);
  const [authToken, setAuthToken] = useState(token ?? '');
  const [addressesLoading, setAddressesLoading] = useState(false);
  const [addressError, setAddressError] = useState('');
  const {createOrder, loading} = useCreateOrder();

  useEffect(() => {
    if (method !== 'Delivery') return undefined;

    let mounted = true;

    async function loadAddresses() {
      setAddressesLoading(true);
      setAddressError('');

      try {
        let currentToken = authToken;
        if (!currentToken) {
          const {
            data: {session},
            error: sessionError,
          } = await supabase.auth.getSession();

          if (sessionError) throw sessionError;
          currentToken = session?.access_token;
        }

        if (!currentToken) throw new Error('Please sign in to place an order.');
        if (mounted) setAuthToken(currentToken);

        const savedAddresses = await fetchData('/api/v1/addresses', {
          headers: {Authorization: `Bearer ${currentToken}`},
        });

        if (!mounted) return;
        setAddresses(savedAddresses);
        setSelectedAddressId((current) =>
          current === 'new' ||
          savedAddresses.some((address) => String(address.id) === current)
            ? current
            : String(savedAddresses[0]?.id ?? 'new'),
        );
      } catch (error) {
        if (mounted) {
          setAddressError(
            error instanceof Error ? error.message : 'Could not load addresses.',
          );
        }
      } finally {
        if (mounted) setAddressesLoading(false);
      }
    }

    loadAddresses();
    return () => {
      mounted = false;
    };
  }, [method]);

  const totalPrice = cart.reduce(
    (sum, item) => sum + Number(item.product.price) * item.quantity,
    0,
  );

  const handlePlaceOrder = async (event) => {
    event.preventDefault();
    setStatusMessage('');
    setIsError(false);

    try {
      let addressId = 1;
      if (method === 'Delivery') {
        let currentToken = authToken;
        if (!currentToken) {
          const {
            data: {session},
            error: sessionError,
          } = await supabase.auth.getSession();

          if (sessionError) throw sessionError;
          currentToken = session?.access_token;
        }
        if (!currentToken) throw new Error('Please sign in to place an order.');

        if (selectedAddressId === 'new') {
          const createdAddress = await fetchData('/api/v1/addresses', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${currentToken}`,
            },
            body: JSON.stringify(newAddress),
          });
          addressId = createdAddress.id;
          setAddresses((currentAddresses) => [...currentAddresses, createdAddress]);
          setSelectedAddressId(String(createdAddress.id));
          setNewAddress(EMPTY_ADDRESS);
        } else {
          addressId = Number(selectedAddressId);
        }
      }

      const items = cart.map((item) => ({
        product_id: item.product.product_id,
        quantity: item.quantity,
      }));

      const data = await createOrder(items, authToken || token, {
        method,
        address_id: addressId,
      });
      const orderId =
        data?.order_id ?? data?.id ?? data?.order?.order_id ?? data?.order?.id;

      clearCart();
      setStatusMessage(orderId ? `Order #${orderId} placed` : 'Order placed');
    } catch (error) {
      setIsError(true);
      setStatusMessage(error.message);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl p-6 text-center">
        <h1 className="mb-4 text-3xl font-bold text-ink">Cart</h1>
        {statusMessage && (
          <p
            className={`mb-4 font-medium ${
              isError ? 'text-red-300' : 'text-emerald-300'
            }`}
          >
            {statusMessage}
          </p>
        )}
        <p className="mb-6 text-ink/70">Your cart is empty.</p>
        <Link to="/menu" className="btn-primary">
          Back to menu
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handlePlaceOrder} className="mx-auto max-w-2xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-3xl font-bold text-ink">Cart</h1>
        <Link to="/" className="text-sm underline">
          ← Add more items
        </Link>
      </div>

      <ul className="divide-y divide-ink/15 border-y border-ink/15">
        {cart.map((item) => (
          <li
            key={item.product.product_id}
            className="flex items-center justify-between py-4"
          >
            <div>
              <p className="font-medium">{item.product.name}</p>
              <p className="text-sm text-ink/70">
                {Number(item.product.price).toFixed(2)} € / pcs
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  updateQuantity(item.product.product_id, item.quantity - 1)
                }
                className="h-8 w-8 cursor-pointer rounded-lg border border-ink/20 text-ink transition-colors hover:border-accent"
              >
                -
              </button>
              <span>{item.quantity}</span>
              <button
                type="button"
                onClick={() =>
                  updateQuantity(item.product.product_id, item.quantity + 1)
                }
                className="h-8 w-8 cursor-pointer rounded-lg border border-ink/20 text-ink transition-colors hover:border-accent"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => removeFromCart(item.product.product_id)}
                className="ml-2 text-sm text-red-300 hover:underline"
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-center justify-between text-lg font-bold">
        <span>Total</span>
        <span>{totalPrice.toFixed(2)} €</span>
      </div>

      <fieldset className="mt-6 space-y-3">
        <legend className="mb-3 text-lg font-semibold">Order method</legend>
        <label className="flex items-center gap-2 text-sm text-ink/80">
          <input
            type="radio" className="accent-accent"
            name="order-method"
            value="Eat In"
            checked={method === 'Eat In'}
            onChange={() => setMethod('Eat In')}
            required
          />
          Eat In
        </label>
        <label className="flex items-center gap-2 text-sm text-ink/80">
          <input
            type="radio" className="accent-accent"
            name="order-method"
            value="Delivery"
            checked={method === 'Delivery'}
            onChange={() => setMethod('Delivery')}
            required
          />
          Delivery
        </label>
      </fieldset>

      {method === 'Delivery' && (
        <fieldset className="mt-5 space-y-3 rounded-lg border border-ink/15 p-4">
          <legend className="px-1 text-base font-semibold">Delivery address</legend>
          {addressesLoading && (
            <p className="text-sm text-ink/70">Loading saved addresses…</p>
          )}
          {addressError && (
            <p role="alert" className="text-sm text-red-300">
              Could not load saved addresses: {addressError}
            </p>
          )}
          {addresses.map((address) => (
            <label
              key={address.id}
              className="flex items-start gap-2 text-sm text-ink/80"
            >
              <input
                type="radio" className="accent-accent"
                name="delivery-address"
                value={address.id}
                checked={selectedAddressId === String(address.id)}
                onChange={() => setSelectedAddressId(String(address.id))}
                required
              />
              <span>
                {address.address}, {address.postal_code} {address.city},{' '}
                {address.country}
              </span>
            </label>
          ))}
          <label className="flex items-center gap-2 text-sm text-ink/80">
            <input
              type="radio" className="accent-accent"
              name="delivery-address"
              value="new"
              checked={selectedAddressId === 'new'}
              onChange={() => setSelectedAddressId('new')}
              required
            />
            Write a new address
          </label>
          {selectedAddressId === 'new' && (
            <div className="grid gap-3 pt-2 sm:grid-cols-2">
              {[
                ['address', 'Street address', 200],
                ['postal_code', 'Postal code', 20],
                ['city', 'City', 100],
                ['country', 'Country', 100],
              ].map(([field, label, maxLength]) => (
                <label key={field} className="grid gap-1 text-sm text-ink/80">
                  {label}
                  <input
                    className="rounded-lg border border-ink/20 bg-canvas px-3 py-2 text-ink"
                    maxLength={maxLength}
                    value={newAddress[field]}
                    onChange={(event) =>
                      setNewAddress((current) => ({
                        ...current,
                        [field]: event.target.value,
                      }))
                    }
                    required
                  />
                </label>
              ))}
            </div>
          )}
        </fieldset>
      )}

      {statusMessage && (
        <p
          className={`mt-4 text-sm ${
            isError ? 'text-red-300' : 'text-emerald-300'
          }`}
        >
          {statusMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={loading || addressesLoading}
        className="btn-primary mt-6 w-full"
      >
        {loading ? 'Placing order...' : 'Place order'}
      </button>
    </form>
  );
};

export default CartView;
