import {
  addLunchMenuItem,
  listLunchMenuItems,
  modifyLunchMenuItem,
  removeLunchMenuItem,
} from '../models/lunch-menu-model.js';
import {httpError} from '../../utils/http-error.js';

/**
 * Returns lunch menu items, optionally filtered by date and category.
 *
 * @param {Request} req - Request with optional query filters.
 * @param {Response} res - API response.
 * @returns {Promise<void>}
 */
const getLunchMenu = async (req, res) => {
  const {date, category} = req.query;
  const items = await listLunchMenuItems({date, category});
  res.json({count: items.length, data: items});
};

/**
 * Adds a lunch menu item.
 *
 * @param {Request} req - Request containing item data.
 * @param {Response} res - API response with the database client.
 * @returns {Promise<void>}
 */
const postLunchMenuItem = async (req, res) => {
  const item = await addLunchMenuItem(res.locals.supabase, req.body);
  res.status(201).json({message: 'Lunch menu item added.', data: item});
};

/**
 * Updates a lunch menu item by its product ID.
 *
 * @param {Request} req - Request with item ID and updates.
 * @param {Response} res - API response with the database client.
 * @param {NextFunction} next - Express error handler.
 * @returns {Promise<void>}
 */
const putLunchMenuItem = async (req, res, next) => {
  const item = await modifyLunchMenuItem(
    res.locals.supabase,
    req.params.id,
    req.body,
  );
  if (!item) return next(httpError(404, 'Lunch menu item not found'));
  res.json({message: 'Lunch menu item updated.', data: item});
};

/**
 * Deletes a lunch menu item by its product ID.
 *
 * @param {Request} req - Request containing the item ID.
 * @param {Response} res - API response with the database client.
 * @param {NextFunction} next - Express error handler.
 * @returns {Promise<void>}
 */
const deleteLunchMenuItem = async (req, res, next) => {
  const item = await removeLunchMenuItem(res.locals.supabase, req.params.id);
  if (!item) return next(httpError(404, 'Lunch menu item not found'));
  res.json({message: 'Lunch menu item deleted.', data: item});
};

export {
  getLunchMenu,
  postLunchMenuItem,
  putLunchMenuItem,
  deleteLunchMenuItem,
};
