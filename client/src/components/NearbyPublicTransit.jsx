import {useEffect, useState} from 'react';
import {fetchData} from '../utils/fetchData';

/**
 * Displays public transit routes and stops near the restaurant.
 *
 * @returns {JSX.Element} Nearby public transit information.
 */
function NearbyPublicTransit() {
  const [lines, setLines] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadNearbyPublicTransit() {
      try {
        const data = await fetchData('/api/v1/public-transit');
        if (!cancelled) setLines(data);
      } catch (loadError) {
        if (!cancelled) setError(loadError.message);
      }
    }

    loadNearbyPublicTransit();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="mt-6 space-y-2" aria-labelledby="nearby-transit-title">
      <h3 id="nearby-transit-title" className="font-semibold text-ink">
        Nearby public transports
      </h3>

      {error ? (
        <p role="alert" className="text-sm text-red-300">
          Nearby public transport lines could not be loaded: {error}
        </p>
      ) : lines ? (
        <div className="space-y-1 text-sm text-ink/80" aria-live="polite">
          <p>Bus lines: {lines.busLines.join(', ') || 'None found'}</p>
          <p>Train lines: {lines.trainLines.join(', ') || 'None found'}</p>
          <p className="pt-1 text-xs text-ink/60">
            Source: HSL open data (CC BY 4.0).
          </p>
        </div>
      ) : (
        <p className="text-sm text-ink/70" aria-live="polite">
          Loading nearby public transport lines…
        </p>
      )}
    </section>
  );
}

export default NearbyPublicTransit;
