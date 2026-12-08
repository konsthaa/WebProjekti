import {dbError, httpError} from '../../utils/http-error.js';
import {serviceClient} from '../../utils/supabase.js';

const TABLE = 'ORDERS';
const COLUMNS = 'order_id, date, order_detail, order_status';

/**
 * Retrieves a user's orders, newest first.
 *
 * @param {SupabaseClient} client - Database client.
 * @param {string|number} userId - User profile ID.
 * @returns {Promise<Array<Object>>} The user's orders.
 */
const listOrdersByUserId = async (client, userId) => {
  const {data, error} = await client
    .from(TABLE)
    .select(COLUMNS)
    .eq('user_id', userId)
    .order('date', {ascending: false});

  if (error) throw dbError(error, 'Could not load orders');
  return data;
};

/**
 * Retrieves every order, newest first.
 *
 * @param {SupabaseClient} client - Admin database client.
 * @returns {Promise<Array<Object>>} All orders.
 */
const listAllOrders = async (client) => {
  const {data, error} = await client
    .from(TABLE)
    .select(`user_id, ${COLUMNS}`)
    .order('date', {ascending: false});

  if (error) throw dbError(error, 'Could not load all orders');
  return data;
};

// Users have no insert right on ORDERS, so only the server can create orders
/**
 * Inserts a new order using the server's privileged database client.
 *
 * @param {Object} order - Order data to persist.
 * @returns {Promise<Object>} The inserted order record.
 */
const addOrder = async (order) => {
  if (!serviceClient) throw httpError(503, 'Ordering is not configured');

  const {data, error} = await serviceClient
    .from(TABLE)
    .insert(order)
    .select(COLUMNS)
    .single();

  if (error) throw dbError(error, 'Could not create order');
  return data;
};

/**
 * Updates the status of an order.
 *
 * @param {SupabaseClient} client - Admin database client.
 * @param {string|number} orderId - Order ID.
 * @param {string} status - New order status.
 * @returns {Promise<Object|null>} Updated order, or null if not found.
 */
const modifyOrderStatus = async (client, orderId, status) => {
  const {data, error} = await client
    .from(TABLE)
    .update({order_status: status})
    .eq('order_id', orderId)
    .select(`user_id, ${COLUMNS}`)
    .maybeSingle();

  if (error) throw dbError(error, 'Could not update order status');
  return data;
};

export {listOrdersByUserId, listAllOrders, addOrder, modifyOrderStatus};
