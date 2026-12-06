import express from 'express';
import {getNearbyPublicTransitLines} from '../controllers/public-transit-controller.js';

const publicTransitRouter = express.Router();

publicTransitRouter.get('/', getNearbyPublicTransitLines);

export default publicTransitRouter;
