import {dbError} from '../../utils/http-error.js';

const TABLE = 'ADDRESSES';
const COLUMNS = 'id, address, postal_code, city, country';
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
    .order('id', {ascending: true});

  if (error) throw dbError(error, 'Could not load addresses');
  return data;
};

const addAddress = async (client, userId, address) => {
  const {data, error} = await client
    .from(TABLE)
    .insert({...pickFields(address), user_id: userId})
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

const removeAddress = async (client, userId, id) => {
  const {data, error} = await client
    .from(TABLE)
    .delete()
    .eq('id', id)
    .eq('user_id', userId)
    .select('id')
    .maybeSingle();

  if (error) throw dbError(error, 'Could not delete address');
  return data;
};

export {listAddressesByUserId, addAddress, modifyAddress, removeAddress};
