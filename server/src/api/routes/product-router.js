import express from 'express';
import {body} from 'express-validator';
import {
  deleteProduct,
  getAdminProducts,
  getAllProducts,
  postProduct,
  putProduct,
} from '../controllers/product-controller.js';
import {authenticateToken} from '../../middlewares/authentication.js';
import {authorizeAdmin} from '../../middlewares/authorization.js';
import {validationErrors} from '../../middlewares/error-handlers.js';

/**
 * Public product reads and administrator-only product management endpoints.
 *
 * @module product-router
 */
const productRouter = express.Router();

const isNonEmptyObject = (value) =>
  value !== null &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  Object.keys(value).length > 0;

const editableFields = new Set([
  'name',
  'description',
  'price',
  'category',
  'veg',
  'glut',
  'lacto',
  'image_url',
  'active',
]);

// Same field rules as the update, but name, price and category are required
// and no other fields are accepted
const validateProduct = [
  body()
    .custom(
      (value) =>
        isNonEmptyObject(value) &&
        Object.keys(value).every((field) => editableFields.has(field)),
    )
    .withMessage('Provide valid product fields'),
  body('name').isString().trim().notEmpty(),
  body('description').optional().isString().trim(),
  body('price').isFloat({min: 0}).toFloat(),
  body('category').isString().trim().notEmpty(),
  body('veg').optional().isBoolean({strict: true}),
  body('glut').optional().isBoolean({strict: true}),
  body('lacto').optional().isBoolean({strict: true}),
  body('image_url').optional().isString().trim(),
  body('active').optional().isBoolean({strict: true}),
  validationErrors,
];

const validateProductUpdate = [
  body()
    .custom(
      (value) =>
        isNonEmptyObject(value) &&
        Object.keys(value).every((field) => editableFields.has(field)),
    )
    .withMessage('Provide valid product fields'),
  body('name').optional().isString().trim().notEmpty(),
  body('description').optional().isString().trim(),
  body('price').optional().isFloat({min: 0}).toFloat(),
  body('category').optional().isString().trim().notEmpty(),
  body('veg').optional().isBoolean({strict: true}),
  body('glut').optional().isBoolean({strict: true}),
  body('lacto').optional().isBoolean({strict: true}),
  body('image_url').optional().isString().trim(),
  body('active').optional().isBoolean({strict: true}),
  validationErrors,
];

// /api/v1/products
productRouter
  .route('/')
  .get(getAllProducts)
  .post(authenticateToken, authorizeAdmin, validateProduct, postProduct);

productRouter.get(
  '/admin',
  authenticateToken,
  authorizeAdmin,
  getAdminProducts,
);

// /api/v1/products/:id
productRouter
  .route('/:id')
  .put(authenticateToken, authorizeAdmin, validateProductUpdate, putProduct)
  .delete(authenticateToken, authorizeAdmin, deleteProduct);

export default productRouter;
