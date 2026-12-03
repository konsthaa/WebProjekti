import {
  addAddress,
  deactivateAddress,
  listAddressesByUserId,
  modifyAddress,
} from '../models/address-model.js';
import {findProfileByAuthId} from '../models/user-model.js';
import {httpError} from '../../utils/http-error.js';

// Addresses are filtered by the signed-in user's USERS.user_id, so a user
// can never see or change someone else's address (it looks like it is missing).
const getUserId = async (res) => {
  const profile = await findProfileByAuthId(
    res.locals.supabase,
    res.locals.user.id,
  );
  if (!profile) throw httpError(404, 'No profile is linked to this account');
  return profile.user_id;
};

const getMyAddresses = async (req, res) => {
  const userId = await getUserId(res);
  res.json(await listAddressesByUserId(res.locals.supabase, userId));
};

const postAddress = async (req, res) => {
  const userId = await getUserId(res);
  const address = await addAddress(res.locals.supabase, userId, req.body);
  res.status(201).json(address);
};

const putAddress = async (req, res, next) => {
  const userId = await getUserId(res);
  const address = await modifyAddress(
    res.locals.supabase,
    userId,
    req.params.id,
    req.body,
  );
  if (!address) return next(httpError(404, 'Address not found'));
  res.json(address);
};

const deleteAddress = async (req, res, next) => {
  const userId = await getUserId(res);
  const address = await deactivateAddress(
    res.locals.supabase,
    userId,
    req.params.id,
  );
  if (!address) return next(httpError(404, 'Address not found'));
  res.status(204).end();
};

export {getMyAddresses, postAddress, putAddress, deleteAddress};
