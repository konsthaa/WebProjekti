import {supabase, createUserClient} from '../utils/supabase.js';
import {httpError} from '../utils/http-error.js';

/**
 * Verifies the bearer token and attaches the Supabase user and user-scoped
 * client to `res.locals`.
 *
 * @param {Request} req - Incoming request.
 * @param {Response} res - Response used to store auth context.
 * @param {NextFunction} next - Express continuation callback.
 * @returns {Promise<void>}
 * @remarks Missing or invalid tokens are forwarded as 401 errors.
 */
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return next(httpError(401, 'Authentication required'));
  }

  const {data, error} = await supabase.auth.getUser(token);
  if (error || !data.user) {
    return next(httpError(401, 'Invalid or expired session'));
  }

  res.locals.user = data.user;
  res.locals.supabase = createUserClient(token);
  next();
};

export {authenticateToken};
