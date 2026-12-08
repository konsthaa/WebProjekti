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

/**
 * Returns the authenticated user's active addresses.
 *
 * @param {Request} req - Incoming API request.
 * @param {Response} res - API response with the user client.
 * @returns {Promise<void>}
 */
const getMyAddresses = async (req, res) => {
  const userId = await getUserId(res);
  res.json(await listAddressesByUserId(res.locals.supabase, userId));
};

/**
 * Creates an address for the authenticated user.
 *
 * @param {Request} req - Request containing address fields.
 * @param {Response} res - API response with the user client.
 * @returns {Promise<void>}
 */
const postAddress = async (req, res) => {
  const userId = await getUserId(res);
  const address = await addAddress(res.locals.supabase, userId, req.body);
  res.status(201).json(address);
};

/**
 * Updates one of the authenticated user's addresses.
 *
 * @param {Request} req - Request with address ID and fields.
 * @param {Response} res - API response with the user client.
 * @param {NextFunction} next - Express error handler.
 * @returns {Promise<void>}
 */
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

/**
 * Deactivates one of the authenticated user's addresses.
 *
 * @param {Request} req - Request containing the address ID.
 * @param {Response} res - API response with the user client.
 * @param {NextFunction} next - Express error handler.
 * @returns {Promise<void>}
 */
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
