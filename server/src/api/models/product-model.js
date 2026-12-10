import {supabase} from '../../utils/supabase.js';
import {dbError} from '../../utils/http-error.js';

const TABLE = 'PRODUCTS';

/**
 * Lists active products for the public menu.
 *
 * @returns {Promise<Array<Object>>} Active product records.
 */
const listActiveProducts = async () => {
  const {data, error} = await supabase
    .from(TABLE)
    .select('*')
    .eq('active', true)
    .order('product_id', {ascending: true});

  if (error) throw dbError(error, 'Could not load products');
  return data;
};

/**
 * Lists all products, including inactive products.
 *
 * @param {SupabaseClient} client - Database client.
 * @returns {Promise<Array<Object>>} Product records.
 */
const listAllProducts = async (client) => {
  const {data, error} = await client
    .from(TABLE)
    .select('*')
    .order('product_id', {ascending: true});

  if (error) throw dbError(error, 'Could not load all products');
  return data;
};

/**
 * Loads product fields needed to validate order items.
 *
 * @param {SupabaseClient} client - Database client.
 * @param {Array<string|number>} ids - Product IDs to retrieve.
 * @returns {Promise<Array<Object>>} Matching product records.
 */
const findProductsByIds = async (client, ids) => {
  const {data, error} = await client
    .from(TABLE)
    .select('product_id, name, price, active')
    .in('product_id', ids);

  if (error) throw dbError(error, 'Could not validate order products');
  return data;
};

/**
 * Inserts a product.
 *
 * @param {SupabaseClient} client - Database client.
 * @param {Object} product - Product fields to save.
 * @returns {Promise<Object>} The inserted product record.
 */
const addProduct = async (client, product) => {
  // The diet flags are NOT NULL in the database, so default them to false
  const payload = {
    veg: false,
    glut: false,
    lacto: false,
    ...product,
  };

  const {data, error} = await client
    .from(TABLE)
    .insert(payload)
    .select('*')
    .single();

  if (error) throw dbError(error, 'Could not create product');
  return data;
};

/**
 * Updates a product by ID.
 *
 * @param {SupabaseClient} client - Database client.
 * @param {string|number} id - Product ID.
 * @param {Object} product - Fields to update.
 * @returns {Promise<Object|null>} Updated product, or null if not found.
 */
const modifyProduct = async (client, id, product) => {
  const {data, error} = await client
    .from(TABLE)
    .update(product)
    .eq('product_id', id)
    .select('*')
    .maybeSingle();

  if (error) throw dbError(error, 'Could not update product');
  return data;
};

export {
  listActiveProducts,
  listAllProducts,
  findProductsByIds,
  addProduct,
  modifyProduct,
};
