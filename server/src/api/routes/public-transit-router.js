import express from 'express';
import {getNearbyPublicTransitLines} from '../controllers/public-transit-controller.js';

/**
 * Public endpoint for transit routes and stops near the restaurant.
 *
 * @module public-transit-router
 */
const publicTransitRouter = express.Router();

publicTransitRouter.get('/', getNearbyPublicTransitLines);

export default publicTransitRouter;
