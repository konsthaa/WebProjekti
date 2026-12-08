import express from 'express';
import {body, param} from 'express-validator';
import {
  getOpeningHours,
  putOpeningHours,
} from '../controllers/opening-hours-controller.js';
import {authenticateToken} from '../../middlewares/authentication.js';
import {authorizeAdmin} from '../../middlewares/authorization.js';
import {validationErrors} from '../../middlewares/error-handlers.js';

/**
 * Public opening-hours reads and administrator-only updates.
 *
 * @module opening-hours-router
 */
const openingHoursRouter = express.Router();

const TIME = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;
const toMinutes = (time) => {
  const [hours, minutes] = time.split(':');
  return Number(hours) * 60 + Number(minutes);
};

// An open day needs both times, and close must be after open
// (the same rule as the CHECK constraint in the database).
const validateDay = [
  param('day').isInt({min: 1, max: 7}).toInt(),
  body('is_closed').isBoolean({strict: true}),
  body(['open', 'close'])
    .if(body('is_closed').equals('false'))
    .matches(TIME)
    .withMessage('Use HH:MM'),
  body('close')
    .if(body('is_closed').equals('false'))
    .custom((close, {req}) => {
      const open = req.body.open;
      return (
        typeof open === 'string' &&
        TIME.test(open) &&
        toMinutes(close) > toMinutes(open)
      );
    })
    .withMessage('close must be later than open'),
  validationErrors,
];

// /api/v1/opening-hours
openingHoursRouter.get('/', getOpeningHours);

// /api/v1/opening-hours/:day  (1 = Monday ... 7 = Sunday, admin only)
openingHoursRouter.put(
  '/:day',
  authenticateToken,
  authorizeAdmin,
  validateDay,
  putOpeningHours,
);

export default openingHoursRouter;
