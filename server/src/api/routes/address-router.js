import express from 'express';
import {body, param} from 'express-validator';
import {
  deleteAddress,
  getMyAddresses,
  postAddress,
  putAddress,
} from '../controllers/address-controller.js';
import {authenticateToken} from '../../middlewares/authentication.js';
import {validationErrors} from '../../middlewares/error-handlers.js';

/**
 * Address endpoints. Read and write operations are scoped to the authenticated user.
 *
 * @module address-router
 */
const addressRouter = express.Router();

const idParam = param('id').isInt({min: 1}).toInt();

const textField = (field, max) =>
  body(field).isString().trim().notEmpty().isLength({max});

const optionalTextField = (field, max) =>
  body(field).optional().isString().trim().notEmpty().isLength({max});

const validateCreate = [
  textField('address', 200),
  textField('postal_code', 20),
  textField('city', 100),
  textField('country', 100),
  validationErrors,
];

const validateUpdate = [
  idParam,
  optionalTextField('address', 200),
  optionalTextField('postal_code', 20),
  optionalTextField('city', 100),
  optionalTextField('country', 100),
  body()
    .custom((value) =>
      ['address', 'postal_code', 'city', 'country'].some(
        (field) => value?.[field] !== undefined,
      ),
    )
    .withMessage('Provide at least one updatable field'),
  validationErrors,
];

// Every address route needs a signed-in user and only touches their own rows
addressRouter.use(authenticateToken);

// /api/v1/addresses
addressRouter.route('/').get(getMyAddresses).post(validateCreate, postAddress);

// /api/v1/addresses/:id
addressRouter
  .route('/:id')
  .put(validateUpdate, putAddress)
  .delete(idParam, validationErrors, deleteAddress);

export default addressRouter;
