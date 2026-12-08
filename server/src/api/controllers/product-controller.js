import {
  addProduct,
  listActiveProducts,
  listAllProducts,
  modifyProduct,
} from '../models/product-model.js';
import {httpError} from '../../utils/http-error.js';

/**
 * Returns active products for the public menu.
 *
 * @param {Request} req - Incoming API request.
 * @param {Response} res - API response.
 * @returns {Promise<void>}
 */
const getAllProducts = async (req, res) => {
  res.json(await listActiveProducts());
};

/**
 * Returns all products, including inactive products, for administrators.
 *
 * @param {Request} req - Authenticated admin request.
 * @param {Response} res - API response with the database client.
 * @returns {Promise<void>}
 */
const getAdminProducts = async (req, res) => {
  res.json(await listAllProducts(res.locals.supabase));
};

/**
 * Creates a product.
 *
 * @param {Request} req - Request containing product data.
 * @param {Response} res - API response with the database client.
 * @returns {Promise<void>}
 */
const postProduct = async (req, res) => {
  const product = await addProduct(res.locals.supabase, req.body);
  res.status(201).json(product);
};

/**
 * Updates a product without allowing its product ID to be changed.
 *
 * @param {Request} req - Request with product ID and updates.
 * @param {Response} res - API response with the database client.
 * @param {NextFunction} next - Express error handler.
 * @returns {Promise<void>}
 */
const putProduct = async (req, res, next) => {
  if (Object.hasOwn(req.body, 'product_id')) {
    return next(httpError(400, 'product_id cannot be changed'));
  }
  const product = await modifyProduct(
    res.locals.supabase,
    req.params.id,
    req.body,
  );
  if (!product) return next(httpError(404, 'Product not found'));
  res.json(product);
};

/**
 * Marks a product inactive instead of deleting it permanently.
 *
 * @param {Request} req - Request containing the product ID.
 * @param {Response} res - API response with the database client.
 * @param {NextFunction} next - Express error handler.
 * @returns {Promise<void>}
 */
const deleteProduct = async (req, res, next) => {
  const product = await modifyProduct(
    res.locals.supabase,
    req.params.id,
    {active: false},
  );
  if (!product) return next(httpError(404, 'Product not found'));
  res.status(204).end();
};

export {
  getAllProducts,
  getAdminProducts,
  postProduct,
  putProduct,
  deleteProduct,
};
