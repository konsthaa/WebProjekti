import {getNearbyPublicTransit} from '../models/public-transit-model.js';

const getNearbyPublicTransitLines = async (req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(await getNearbyPublicTransit());
};

export {getNearbyPublicTransitLines};
