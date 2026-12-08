import {
  addOrder,
  listAllOrders,
  listOrdersByUserId,
  modifyOrderStatus,
} from '../models/order-model.js';
import {findProductsByIds} from '../models/product-model.js';
import {
  findAddressById,
  findAddressByIdForUser,
} from '../models/address-model.js';
import {findProfileByAuthId} from '../models/user-model.js';
import {httpError} from '../../utils/http-error.js';
import {serviceClient} from '../../utils/supabase.js';

const getProfileOrFail = async (res) => {
  const profile = await findProfileByAuthId(
    res.locals.supabase,
    res.locals.user.id,
  );
  if (!profile) throw httpError(404, 'No profile is linked to this account');
  return profile;
};

/**
 * Returns orders belonging to the authenticated user.
 *
 * @param {Request} req - Authenticated API request.
 * @param {Response} res - API response with the user client.
 * @returns {Promise<void>}
 */
const getMyOrders = async (req, res) => {
  const profile = await getProfileOrFail(res);
  res.json(await listOrdersByUserId(res.locals.supabase, profile.user_id));
};

/**
 * Returns all orders for administrative use.
 *
 * @param {Request} req - Authenticated admin request.
 * @param {Response} res - API response with the admin client.
 * @returns {Promise<void>}
 */
const getAllOrders = async (req, res) => {
  res.json(await listAllOrders(res.locals.supabase));
};

/**
 * Creates an order for the authenticated user.
 *
 * @param {Request} req - Request containing items and fulfillment.
 * @param {Response} res - API response.
 * @param {NextFunction} next - Express error handler.
 * @returns {Promise<void>}
 */
const postOrder = async (req, res, next) => {
  const client = res.locals.supabase;
  const requestedItems = req.body.items;
  const {method, address_id: requestedAddressId} = req.body.fulfillment;
  const profile = await getProfileOrFail(res);

  let address;
  let addressId = requestedAddressId;
  if (method === 'Delivery') {
    address = await findAddressByIdForUser(
      client,
      profile.user_id,
      requestedAddressId,
    );
    if (!address) throw httpError(404, 'Delivery address not found');
  } else {
    addressId = 1;
    if (!serviceClient) throw httpError(503, 'Ordering is not configured');
    address = await findAddressById(serviceClient, addressId);
    if (!address) throw httpError(503, 'Restaurant address is not configured');
  }

  // Prices always come from the database, never from the client
  const productIds = requestedItems.map((item) => item.product_id);
  const products = await findProductsByIds(client, productIds);
  if (products.length !== productIds.length) {
    return next(httpError(400, 'One or more products do not exist'));
  }
  if (products.some((product) => !product.active)) {
    return next(httpError(409, 'One or more products are no longer available'));
  }
  const productsById = new Map(products.map((p) => [p.product_id, p]));

  let totalCents = 0;
  const items = [];
  for (const {product_id, quantity} of requestedItems) {
    const product = productsById.get(product_id);
    const unitPrice = Number(product.price);
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      return next(httpError(502, 'A product has an invalid price'));
    }
    const unitCents = Math.round(unitPrice * 100);
    totalCents += unitCents * quantity;
    items.push({
      product_id,
      name: product.name,
      quantity,
      unit_price: unitCents / 100,
      line_total: (unitCents * quantity) / 100,
    });
  }

  const order = await addOrder({
    user_id: profile.user_id,
    date: new Date().toISOString().slice(0, 10),
    order_detail: JSON.stringify({
      items,
      total: totalCents / 100,
      method,
      address_id: addressId,
      address: {
        address: address.address,
        postal_code: address.postal_code,
        city: address.city,
        country: address.country,
      },
    }),
  });
  res.status(201).json(order);
};

/**
 * Changes an order's status.
 *
 * @param {Request} req - Request with order ID and new status.
 * @param {Response} res - API response with the admin client.
 * @param {NextFunction} next - Express error handler.
 * @returns {Promise<void>}
 */
const patchOrderStatus = async (req, res, next) => {
  const order = await modifyOrderStatus(
    res.locals.supabase,
    req.params.id,
    req.body.order_status,
  );
  if (!order) return next(httpError(404, 'Order not found'));
  res.json(order);
};

export {getMyOrders, getAllOrders, postOrder, patchOrderStatus};
