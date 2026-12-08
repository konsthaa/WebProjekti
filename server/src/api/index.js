import express from 'express';
import productRouter from './routes/product-router.js';
import orderRouter from './routes/order-router.js';
import lunchMenuRouter from './routes/lunch-menu-router.js';
import openingHoursRouter from './routes/opening-hours-router.js';
import addressRouter from './routes/address-router.js';
import publicTransitRouter from './routes/public-transit-router.js';

/**
 * API v1 resource router. Mounted under `/api/v1` by the server application.
 *
 * @module api
 */
const router = express.Router();

router.get('/health', (req, res) => {
  res.json({status: 'ok'});
});

// bind base url for each resource to its own router
router.use('/products', productRouter);
router.use('/orders', orderRouter);
router.use('/lunch-menu', lunchMenuRouter);
router.use('/opening-hours', openingHoursRouter);
router.use('/addresses', addressRouter);
router.use('/public-transit', publicTransitRouter);

export default router;
