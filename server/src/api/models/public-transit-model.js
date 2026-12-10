import {httpError} from '../../utils/http-error.js';

const DIGITRANSIT_URL = 'https://api.digitransit.fi/routing/v2/hsl/gtfs/v1';
const RESTAURANT_LATITUDE = 60.2573189;
const RESTAURANT_LONGITUDE = 24.8462191;
const WALKING_RADIUS_METERS = 1000;

const query = `
  {
    stopsByRadius(
      lat: ${RESTAURANT_LATITUDE}
      lon: ${RESTAURANT_LONGITUDE}
      radius: ${WALKING_RADIUS_METERS}
    ) {
      edges {
        node {
          stop {
            patterns {
              route {
                shortName
                mode
              }
            }
          }
        }
      }
    }
  }
`;

/**
 * Fetches nearby bus and train line names from the Digitransit API.
 *
 * @returns {Promise<{busLines: string[], trainLines: string[]}>} Nearby line names.
 * @throws {Error} If the external transit API request fails.
 */
const fetchNearbyPublicTransit = async () => {
  const apiKey = process.env.DIGITRANSIT_DEVELOPER_API;
  if (!apiKey) {
    throw httpError(503, 'Public transit service is not configured');
  }

  let response;
  try {
    response = await fetch(DIGITRANSIT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'digitransit-subscription-key': apiKey,
      },
      body: JSON.stringify({query}),
    });
  } catch {
    throw httpError(502, 'Nearby public transit data could not be reached');
  }

  if (!response.ok) {
    throw httpError(502, 'Nearby public transit data could not be loaded');
  }

  const result = await response.json();
  const stops = result.data?.stopsByRadius?.edges;
  if (result.errors?.length || !Array.isArray(stops)) {
    throw httpError(502, 'Nearby public transit data could not be loaded');
  }

  const lines = {bus: new Set(), train: new Set()};
  for (const {node} of stops) {
    for (const {route} of node.stop.patterns ?? []) {
      if (!route?.shortName) continue;
      if (route.mode === 'BUS') lines.bus.add(route.shortName);
      if (route.mode === 'RAIL') lines.train.add(route.shortName);
    }
  }

  const sortLines = (names) =>
    [...names].sort((a, b) => a.localeCompare(b, 'en', {numeric: true}));

  return {
    busLines: sortLines(lines.bus),
    trainLines: sortLines(lines.train),
  };
};

// Lines near the restaurant rarely change, so keep the answer for an hour
// instead of calling Digitransit on every page view
const CACHE_MS = 60 * 60 * 1000;
let cache = null;

/**
 * Returns the nearby lines from a one-hour cache. If Digitransit fails, the
 * last known answer is served instead of an error.
 *
 * @returns {Promise<{busLines: string[], trainLines: string[]}>} Nearby line names.
 * @throws {Error} If the request fails and nothing is cached yet.
 */
const getNearbyPublicTransit = async () => {
  if (cache && Date.now() < cache.expires) return cache.data;

  try {
    const data = await fetchNearbyPublicTransit();
    cache = {data, expires: Date.now() + CACHE_MS};
    return data;
  } catch (error) {
    if (cache) return cache.data;
    throw error;
  }
};

export {getNearbyPublicTransit};
