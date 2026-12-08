import {findProfileByAuthId} from '../api/models/user-model.js';
import {httpError} from '../utils/http-error.js';

/**
 * Allows only authenticated users whose `USERS.role` is `admin` to continue.
 *
 * @remarks Must run after `authenticateToken`.
 *
 * @param {Request} req - Authenticated request.
 * @param {Response} res - Response containing auth context.
 * @param {NextFunction} next - Express continuation callback.
 * @returns {Promise<void>}
 */
const authorizeAdmin = async (req, res, next) => {
  const profile = await findProfileByAuthId(
    res.locals.supabase,
    res.locals.user.id,
    'role',
  );

  if (profile?.role !== 'admin') {
    return next(httpError(403, 'Admin access required'));
  }
  next();
};

export {authorizeAdmin};
