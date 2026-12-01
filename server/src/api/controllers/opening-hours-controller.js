import {
  listOpeningHours,
  modifyOpeningHours,
} from '../models/opening-hours-model.js';
import {httpError} from '../../utils/http-error.js';

const getOpeningHours = async (req, res) => {
  res.json(await listOpeningHours());
};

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
