import {getNearbyPublicTransit} from '../models/public-transit-model.js';

/**
 * Returns transit routes and stops near the restaurant.
 *
 * @param {Request} req - Incoming API request.
 * @param {Response} res - API response.
 * @returns {Promise<void>}
 */
const getNearbyPublicTransitLines = async (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(await getNearbyPublicTransit());
};

export {getNearbyPublicTransitLines};
