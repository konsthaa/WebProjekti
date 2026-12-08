import {
  listOpeningHours,
  modifyOpeningHours,
} from '../models/opening-hours-model.js';
import {httpError} from '../../utils/http-error.js';

/**
 * Returns the restaurant's opening hours.
 *
 * @param {Request} req - Incoming API request.
 * @param {Response} res - API response.
 * @returns {Promise<void>}
 */
const getOpeningHours = async (req, res) => {
  res.json(await listOpeningHours());
};

/**
 * Updates opening hours for a day of the week.
 *
 * @param {Request} req - Request with day and hours data.
 * @param {Response} res - API response with the database client.
 * @param {NextFunction} next - Express error handler.
 * @returns {Promise<void>}
 */
const putOpeningHours = async (req, res, next) => {
  const day = await modifyOpeningHours(
    res.locals.supabase,
    req.params.day,
    req.body,
  );
  if (!day) return next(httpError(404, 'Weekday not found'));
  res.json(day);
};

export {getOpeningHours, putOpeningHours};
