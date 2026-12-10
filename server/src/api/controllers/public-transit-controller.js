import {getNearbyPublicTransit} from '../models/public-transit-model.js';

/**
 * Returns nearby bus and train line names.
 *
 * @param {Request} req - Incoming API request.
 * @param {Response} res - API response.
 * @returns {Promise<void>}
 */
const getNearbyPublicTransitLines = async (req, res) => {
  const lines = await getNearbyPublicTransit();
  // Set only on success, so error responses are never cached
  res.set('Cache-Control', 'public, max-age=600');
  res.json(lines);
};

export {getNearbyPublicTransitLines};
