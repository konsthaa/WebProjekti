import {supabase} from '../../utils/supabase.js';
import {dbError} from '../../utils/http-error.js';

const TABLE = 'LUNCH MENU';
const COLUMNS =
  'product_id, name, price, category, date, Veg, Glut, Lacto, image_url';

/**
 * Lists lunch menu items, optionally filtered by date and category.
 *
 * @param {Object} [filters] - Optional selection filters.
 * @param {string} [filters.date] - Menu date in YYYY-MM-DD format.
 * @param {string} [filters.category] - Menu category.
 * @returns {Promise<Array<Object>>} Matching lunch menu items.
 */
const listLunchMenuItems = async ({date, category} = {}) => {
  let query = supabase
    .from(TABLE)
    .select(COLUMNS)
    .order('date', {ascending: true})
    .order('category', {ascending: true})
    .order('name', {ascending: true});

  if (date) query = query.eq('date', date);
  if (category) query = query.eq('category', category);

  const {data, error} = await query;
  if (error) throw dbError(error, 'Could not load lunch menu');
  return data;
};

/**
 * Inserts a lunch menu item after normalizing its fields.
 *
 * @param {SupabaseClient} client - Database client.
 * @param {Object} item - New lunch menu item.
 * @returns {Promise<Object>} The inserted item.
 * @throws {Error} If the item conflicts with an existing product ID or insert fails.
 */
const addLunchMenuItem = async (client, item) => {
  const payload = {
    name: item.name.trim(),
    price: Number(item.price),
    category: item.category.trim(),
    date: item.date,
    Veg: item.Veg ?? false,
    Glut: item.Glut ?? false,
    Lacto: item.Lacto ?? false,
    image_url: item.image_url?.trim() || null,
  };

  const {data, error} = await client
    .from(TABLE)
    .insert(payload)
    .select(COLUMNS)
    .single();

  // 23505 = PostgreSQL unique_violation
  if (error?.code === '23505') {
    const duplicate = new Error(
      'A lunch menu item with this product_id exists',
    );
    duplicate.status = 409;
    throw duplicate;
  }
  if (error) throw dbError(error, 'Could not create lunch menu item');
  return data;
};

/**
 * Applies allowed field updates to a lunch menu item.
 *
 * @param {SupabaseClient} client - Database client.
 * @param {string|number} productId - Lunch menu product ID.
 * @param {Object} updates - Fields to update.
 * @returns {Promise<Object|null>} Updated item, or null if not found.
 */
const modifyLunchMenuItem = async (client, productId, updates) => {
  const payload = {};
  for (const field of ['name', 'category']) {
    if (updates[field] !== undefined) payload[field] = updates[field].trim();
  }
  if (updates.price !== undefined) payload.price = Number(updates.price);
  for (const field of ['date', 'Veg', 'Glut', 'Lacto']) {
    if (updates[field] !== undefined) payload[field] = updates[field];
  }
  if (updates.image_url !== undefined) {
    payload.image_url = updates.image_url ? updates.image_url.trim() : null;
  }

  const {data, error} = await client
    .from(TABLE)
    .update(payload)
    .eq('product_id', productId)
    .select(COLUMNS)
    .maybeSingle();

  if (error) throw dbError(error, 'Could not update lunch menu item');
  return data;
};

/**
 * Deletes a lunch menu item by product ID.
 *
 * @param {SupabaseClient} client - Database client.
 * @param {string|number} productId - Lunch menu product ID.
 * @returns {Promise<Object|null>} Deleted item, or null if not found.
 */
const removeLunchMenuItem = async (client, productId) => {
  const {data, error} = await client
    .from(TABLE)
    .delete()
    .eq('product_id', productId)
    .select(COLUMNS)
    .maybeSingle();

  if (error) throw dbError(error, 'Could not delete lunch menu item');
  return data;
};

export {
  listLunchMenuItems,
  addLunchMenuItem,
  modifyLunchMenuItem,
  removeLunchMenuItem,
};
