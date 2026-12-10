import {useEffect, useState} from 'react';
import {Navigate} from 'react-router-dom';
import {supabase} from '../lib/supabaseClient';
import {fetchData} from '../utils/fetchData';
import {formatDate} from '../utils/formatDate';

const ORDER_STATUSES = [
  'Pending',
  'Accepted',
  'Delivering',
  'Ready-to-pickup',
  'Completed',
];
const ORDER_CATEGORIES = [...ORDER_STATUSES, 'Cancelled'];
const HIDDEN_ORDER_STATUSES = new Set(['Completed', 'Cancelled']);
const ORDER_POLL_INTERVAL_MS = 30_000;

/**
 * Sorts two orders by their creation date, newest first.
 *
 * @param {Object} firstOrder - First order to compare.
 * @param {Object} secondOrder - Second order to compare.
 * @returns {number} A sort-order value.
 */
function compareNewestFirst(firstOrder, secondOrder) {
  const firstDate = new Date(firstOrder.date).getTime();
  const secondDate = new Date(secondOrder.date).getTime();
  const firstDateIsValid = Number.isFinite(firstDate);
  const secondDateIsValid = Number.isFinite(secondDate);

  if (firstDateIsValid && secondDateIsValid && firstDate !== secondDate) {
    return secondDate - firstDate;
  }
  if (firstDateIsValid !== secondDateIsValid) return firstDateIsValid ? -1 : 1;
  return Number(secondOrder.order_id) - Number(firstOrder.order_id);
}

/**
 * Converts stored order details into a displayable value.
 *
 * @param {*} orderDetail - Serialized or parsed order details.
 * @returns {*} Parsed order details.
 */
function parseOrderDetail(orderDetail) {
  if (typeof orderDetail !== 'string') return orderDetail;

  try {
    return JSON.parse(orderDetail);
  } catch {
    return null;
  }
}

/**
 * Displays the individual products and quantities in an order.
 *
 * @param {Object} props
 * @param {*} props.orderDetail - Stored order detail data.
 * @returns {JSX.Element} The order detail list.
 */
function OrderDetails({orderDetail}) {
  const details = parseOrderDetail(orderDetail);
  const items = Array.isArray(details) ? details : details?.items;

  if (!Array.isArray(items)) {
    return (
      <p className="mt-2 whitespace-pre-wrap text-sm text-ink/70">
        {typeof orderDetail === 'string'
          ? orderDetail || 'No order details'
          : JSON.stringify(orderDetail ?? 'No order details')}
      </p>
    );
  }

  return (
    <div className="mt-3">
      {details?.method && (
        <div className="mb-3 text-sm text-ink/80">
          <p>
            <span className="font-semibold">Method:</span> {details.method}
          </p>
          {details.address && (
            <p>
              <span className="font-semibold">Address:</span>{' '}
              {typeof details.address === 'string'
                ? details.address
                : [
                    details.address.address,
                    [details.address.postal_code, details.address.city]
                      .filter(Boolean)
                      .join(' '),
                    details.address.country,
                  ]
                    .filter(Boolean)
                    .join(', ')}
            </p>
          )}
          {!details.address && details.address_id != null && (
            <p>
              <span className="font-semibold">Address:</span> #
              {details.address_id}
            </p>
          )}
        </div>
      )}
      <h3 className="text-sm font-semibold text-ink">Items</h3>
      <ul className="mt-1 space-y-1 text-sm text-ink/70">
        {items.map((item, index) => (
          <li key={`${item.product_id ?? item.name ?? 'item'}-${index}`}>
            {item.name ?? `Product #${item.product_id ?? index + 1}`}
            {item.quantity ? ` × ${item.quantity}` : ''}
            {item.unit_price != null
              ? ` — ${Number(item.unit_price).toFixed(2)} €`
              : ''}
          </li>
        ))}
      </ul>
      {details?.total != null && (
        <p className="mt-2 text-sm font-semibold text-ink">
          Total: {Number(details.total).toFixed(2)} €
        </p>
      )}
    </div>
  );
}

/**
 * Lists the signed-in user's orders and their current statuses.
 *
 * @returns {JSX.Element} The orders page.
 */
function OrdersView() {
  const [session, setSession] = useState(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);
  const [statusDrafts, setStatusDrafts] = useState({});
  const [savingOrderId, setSavingOrderId] = useState(null);
  const [updateError, setUpdateError] = useState('');
  const [refreshError, setRefreshError] = useState('');
  const [autoUpdate, setAutoUpdate] = useState(true);
  const [showHiddenOrders, setShowHiddenOrders] = useState(false);
  const [orderIdFilter, setOrderIdFilter] = useState('');
  const [collapsedCategories, setCollapsedCategories] = useState({});
  const [refreshCountdown, setRefreshCountdown] = useState(
    ORDER_POLL_INTERVAL_MS / 1000,
  );

  const filteredOrders = orders
    .filter((order) => {
      const isHidden = HIDDEN_ORDER_STATUSES.has(order.order_status);
      const matchesVisibility = showHiddenOrders || !isHidden;
      const matchesId = String(order.order_id).includes(orderIdFilter.trim());

      return matchesVisibility && matchesId;
    })
    .sort(compareNewestFirst);
  const orderGroups = ORDER_CATEGORIES.map((category) => ({
    category,
    orders: filteredOrders.filter((order) => order.order_status === category),
  })).filter((group) => group.orders.length > 0);
  const uncategorizedOrders = filteredOrders.filter(
    (order) => !ORDER_CATEGORIES.includes(order.order_status),
  );
  if (uncategorizedOrders.length > 0) {
    orderGroups.push({category: 'Other', orders: uncategorizedOrders});
  }

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({data, error: sessionError}) => {
      if (!mounted) return;
      if (sessionError) setError(sessionError.message);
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
      setOrders([]);
      setIsAdmin(false);
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadOrders() {
      setLoading(true);
      setError('');
      setRefreshError('');

      try {
        const {data: profile, error: profileError} = await supabase
          .from('USERS')
          .select('role')
          .eq('auth_user_id', session.user.id)
          .maybeSingle();

        if (profileError) throw profileError;
        if (!profile) throw new Error('No matching USERS profile was found.');

        const admin = profile.role === 'admin';
        const result = await fetchData(
          admin ? '/api/v1/orders/admin' : '/api/v1/orders',
          {
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
          },
        );

        if (!cancelled) {
          setIsAdmin(admin);
          setOrders(result);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Could not load orders',
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadOrders();

    return () => {
      cancelled = true;
    };
  }, [session, sessionLoaded]);

  useEffect(() => {
    if (!sessionLoaded || !session?.user || loading) return undefined;

    let cancelled = false;
    let refreshing = false;
    let pollTimeoutId;
    let countdownIntervalId;
    let nextRefreshAt = Date.now() + ORDER_POLL_INTERVAL_MS;

    function updateCountdown() {
      setRefreshCountdown(
        Math.max(0, Math.ceil((nextRefreshAt - Date.now()) / 1000)),
      );
    }

    function scheduleNextRefresh() {
      if (!autoUpdate || cancelled) return;
      window.clearTimeout(pollTimeoutId);
      nextRefreshAt = Date.now() + ORDER_POLL_INTERVAL_MS;
      updateCountdown();
      pollTimeoutId = window.setTimeout(
        refreshOrders,
        ORDER_POLL_INTERVAL_MS,
      );
    }

    async function refreshOrders() {
      if (cancelled || refreshing) return;
      if (document.visibilityState !== 'visible') {
        if (autoUpdate) scheduleNextRefresh();
        return;
      }

      refreshing = true;

      try {
        const result = await fetchData(
          isAdmin ? '/api/v1/orders/admin' : '/api/v1/orders',
          {
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
          },
        );

        if (!cancelled) {
          setOrders(result);
          setError('');
          setRefreshError('');
        }
      } catch (refreshFailure) {
        if (!cancelled) {
          setRefreshError(
            refreshFailure instanceof Error
              ? refreshFailure.message
              : 'Could not refresh orders',
          );
        }
      } finally {
        refreshing = false;
        if (autoUpdate) scheduleNextRefresh();
      }
    }

    document.addEventListener('visibilitychange', refreshOrders);

    if (autoUpdate) {
      countdownIntervalId = window.setInterval(updateCountdown, 1000);
      scheduleNextRefresh();
    }

    return () => {
      cancelled = true;
      window.clearTimeout(pollTimeoutId);
      if (countdownIntervalId) window.clearInterval(countdownIntervalId);
      document.removeEventListener('visibilitychange', refreshOrders);
    };
  }, [autoUpdate, isAdmin, loading, session, sessionLoaded]);

  async function updateOrderStatus(orderId, status) {
    setSavingOrderId(orderId);
    setUpdateError('');

    try {
      const updatedOrder = await fetchData(
        `/api/v1/orders/${orderId}/status`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({order_status: status}),
        },
      );

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order.order_id === orderId
            ? {...order, order_status: updatedOrder.order_status}
            : order,
        ),
      );
      setStatusDrafts((currentDrafts) => ({
        ...currentDrafts,
        [orderId]: updatedOrder.order_status,
      }));
    } catch (statusError) {
      setUpdateError(
        statusError instanceof Error
          ? statusError.message
          : 'Could not update order status',
      );
    } finally {
      setSavingOrderId(null);
    }
  }

  function cancelOrder(orderId) {
    if (window.confirm(`Cancel order #${orderId}?`)) {
      updateOrderStatus(orderId, 'Cancelled');
    }
  }

  if (!sessionLoaded || loading) {
    // Tall enough to keep the footer below the fold, so it does not jump
    // down when the order cards replace this placeholder
    return (
      <main className="mx-auto min-h-[80rem] max-w-3xl p-6">
        <h1 className="mb-4 text-3xl font-bold text-ink">Orders</h1>
        <p>Loading orders...</p>
      </main>
    );
  }

  if (!session?.user) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="mx-auto max-w-3xl p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-ink">Orders</h1>
        <div className="flex flex-col items-end gap-1">
          <p className="text-sm text-ink/70">
            {autoUpdate
              ? `Refreshes in: ${refreshCountdown}s`
              : 'Auto-update off'}
          </p>
          <label className="flex items-center gap-2 text-sm text-ink/80">
            <input
              type="checkbox"
              checked={autoUpdate}
              onChange={(event) => setAutoUpdate(event.target.checked)}
            />
            Auto-update
          </label>
        </div>
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <label className="flex items-center gap-2 text-sm text-ink/80">
          Filter by order ID
          <input
            type="search"
            className="rounded-lg border border-ink/20 bg-canvas px-3 py-2 text-ink"
            value={orderIdFilter}
            onChange={(event) => setOrderIdFilter(event.target.value)}
            placeholder="Order ID"
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-ink/80">
          <input
            type="checkbox"
            checked={showHiddenOrders}
            onChange={(event) => setShowHiddenOrders(event.target.checked)}
          />
          Show completed and cancelled orders
        </label>
      </div>

      {refreshError && (
        <p role="alert" className="mb-4 text-red-300">
          Could not refresh orders: {refreshError}
        </p>
      )}
      {error ? (
        <p role="alert" className="text-red-300">
          Could not load orders: {error}
        </p>
      ) : orders.length === 0 ? (
        <p className="text-ink/70">No orders yet.</p>
      ) : orderGroups.length === 0 ? (
        <p className="text-ink/70">No orders match these filters.</p>
      ) : (
        <>
          {updateError && (
            <p role="alert" className="mb-4 text-red-300">
              Could not update order: {updateError}
            </p>
          )}
          <div className="space-y-6">
            {orderGroups.map(({category, orders: categoryOrders}) => {
              const isCollapsed = Boolean(collapsedCategories[category]);
              const categoryId = `orders-${category
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')}`;

              return (
                <section key={category}>
                  <h2 className="mb-3 text-lg font-semibold text-accent">
                    <button
                      type="button"
                      className="flex w-full items-center justify-between rounded-lg py-1 text-left hover:text-ink/70"
                      aria-expanded={!isCollapsed}
                      aria-controls={categoryId}
                      onClick={() =>
                        setCollapsedCategories((current) => ({
                          ...current,
                          [category]: !current[category],
                        }))
                      }
                    >
                      <span>
                        {category} ({categoryOrders.length})
                      </span>
                      <span aria-hidden="true">
                        {isCollapsed ? 'Show' : 'Hide'}
                      </span>
                    </button>
                  </h2>
                  <ul
                    id={categoryId}
                    className="space-y-4"
                    hidden={isCollapsed}
                  >
                  {categoryOrders.map((order) => {
                    const selectedStatus =
                      statusDrafts[order.order_id] ?? order.order_status;
                    const isSaving = savingOrderId === order.order_id;
                    const statusOptions =
                      order.order_status === 'Cancelled'
                        ? [...ORDER_STATUSES, 'Cancelled']
                        : ORDER_STATUSES;

                    return (
                      <li
                        key={order.order_id}
                        className="rounded-xl border border-ink/15 bg-surface p-4 shadow-sm"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h3 className="font-semibold text-ink">
                            Order #{order.order_id}
                          </h3>
                          <span className="rounded-full bg-canvas px-3 py-1 text-sm text-ink/80">
                            {order.order_status || 'Status unavailable'}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-ink/70">
                          Date: {formatDate(order.date)}
                        </p>
                        {isAdmin && (
                          <p className="mt-1 text-sm text-ink/70">
                            User ID: {order.user_id}
                          </p>
                        )}
                        <OrderDetails orderDetail={order.order_detail} />
                        {isAdmin && (
                          <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-ink/10 pt-4">
                            <label className="grid gap-1 text-sm font-medium text-ink/80">
                              Update status
                              <select
                                className="rounded-lg border border-ink/20 bg-canvas px-3 py-2 text-ink"
                                value={selectedStatus}
                                disabled={savingOrderId !== null}
                                onChange={(event) =>
                                  setStatusDrafts((currentDrafts) => ({
                                    ...currentDrafts,
                                    [order.order_id]: event.target.value,
                                  }))
                                }
                              >
                                {statusOptions.map((status) => (
                                  <option key={status} value={status}>
                                    {status}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <button
                              type="button"
                              className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-canvas transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
                              disabled={
                                savingOrderId !== null ||
                                selectedStatus === order.order_status
                              }
                              onClick={() =>
                                updateOrderStatus(order.order_id, selectedStatus)
                              }
                            >
                              {isSaving ? 'Saving...' : 'Save status'}
                            </button>
                            <button
                              type="button"
                              className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-300 transition-colors hover:bg-red-950/40 disabled:cursor-not-allowed disabled:opacity-50"
                              disabled={
                                savingOrderId !== null ||
                                order.order_status === 'Cancelled'
                              }
                              onClick={() => cancelOrder(order.order_id)}
                            >
                              Cancel order
                            </button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                  </ul>
                </section>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}

export default OrdersView;
