import {dbError} from '../../utils/http-error.js';

const TABLE = 'ADDRESSES';
const COLUMNS = 'id, address, postal_code, city, country, active';
const FIELDS = ['address', 'postal_code', 'city', 'country'];

// Only the listed fields reach the database; user_id is set by the server
const pickFields = (source) =>
  Object.fromEntries(
    FIELDS.filter((field) => source[field] !== undefined).map((field) => [
      field,
      source[field],
    ]),
  );

/**
 * Lists active addresses belonging to a user.
 *
 * @param {SupabaseClient} client - Database client.
 * @param {string|number} userId - Owner's profile ID.
 * @returns {Promise<Array<Object>>} Matching address records.
 */
const listAddressesByUserId = async (client, userId) => {
  const {data, error} = await client
    .from(TABLE)
    .select(COLUMNS)
    .eq('user_id', userId)
    .eq('active', true)
    .order('id', {ascending: true});

  if (error) throw dbError(error, 'Could not load addresses');
  return data;
};

/**
 * Finds an active address if it belongs to the specified user.
 *
 * @param {SupabaseClient} client - Database client.
 * @param {string|number} userId - Owner's profile ID.
 * @param {string|number} id - Address ID.
 * @returns {Promise<Object|null>} Address record, or null if not found.
 */
const findAddressByIdForUser = async (client, userId, id) => {
  const {data, error} = await client
    .from(TABLE)
    .select('id, address, postal_code, city, country')
    .eq('id', id)
    .eq('user_id', userId)
    .eq('active', true)
    .maybeSingle();

  if (error) throw dbError(error, 'Could not load delivery address');
  return data;
};

/**
 * Finds an address by ID if it is visible to the supplied database client.
 *
 * @param {SupabaseClient} client - Database client.
 * @param {string|number} id - Address ID.
 * @returns {Promise<Object|null>} Address record, or null if not found.
 */
const findAddressById = async (client, id) => {
  const {data, error} = await client
    .from(TABLE)
    .select('id, address, postal_code, city, country')
    .eq('id', id)
    .maybeSingle();

  if (error) throw dbError(error, 'Could not load restaurant address');
  return data;
};

/**
 * Creates an address owned by a user.
 *
 * @param {SupabaseClient} client - Database client.
 * @param {string|number} userId - Owner's profile ID.
 * @param {Object} address - Address fields to save.
 * @returns {Promise<Object>} The inserted address record.
 */
const addAddress = async (client, userId, address) => {
  const {data, error} = await client
    .from(TABLE)
    .insert({...pickFields(address), user_id: userId, active: true})
    .select(COLUMNS)
    .single();

  if (error) throw dbError(error, 'Could not create address');
  return data;
};

/**
 * Updates an address owned by a user.
 *
 * @param {SupabaseClient} client - Database client.
 * @param {string|number} userId - Owner's profile ID.
 * @param {string|number} id - Address ID.
 * @param {Object} address - Fields to update.
 * @returns {Promise<Object|null>} Updated address, or null if not found.
 */
const modifyAddress = async (client, userId, id, address) => {
  const {data, error} = await client
    .from(TABLE)
    .update(pickFields(address))
    .eq('id', id)
    .eq('user_id', userId)
    .select(COLUMNS)
    .maybeSingle();

  if (error) throw dbError(error, 'Could not update address');
  return data;
};

/**
 * Deactivates an address owned by a user without deleting its record.
 *
 * @param {SupabaseClient} client - Database client.
 * @param {string|number} userId - Owner's profile ID.
 * @param {string|number} id - Address ID.
 * @returns {Promise<Object|null>} Object containing the deactivated address ID,
 *   or null if no active address was found.
 */
const deactivateAddress = async (client, userId, id) => {
  const {data, error} = await client
    .from(TABLE)
    .update({active: false})
    .eq('id', id)
    .eq('user_id', userId)
    .eq('active', true)
    .select('id')
    .maybeSingle();

  if (error) throw dbError(error, 'Could not deactivate address');
  return data;
};

export {
  listAddressesByUserId,
  findAddressByIdForUser,
  findAddressById,
  addAddress,
  modifyAddress,
  deactivateAddress,
};
