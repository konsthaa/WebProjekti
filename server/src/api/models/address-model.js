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

const findAddressById = async (client, id) => {
  const {data, error} = await client
    .from(TABLE)
    .select('id, address, postal_code, city, country')
    .eq('id', id)
    .maybeSingle();

  if (error) throw dbError(error, 'Could not load restaurant address');
  return data;
};

const addAddress = async (client, userId, address) => {
  const {data, error} = await client
    .from(TABLE)
    .insert({...pickFields(address), user_id: userId, active: true})
    .select(COLUMNS)
    .single();

  if (error) throw dbError(error, 'Could not create address');
  return data;
};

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
