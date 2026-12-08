import {lazy, Suspense, useEffect, useState} from 'react';
import {supabase} from '../lib/supabaseClient';
import NearbyPublicTransit from '../components/NearbyPublicTransit.jsx';

const RestaurantMap = lazy(() => import('../components/RestaurantMap.jsx'));

const weekdays = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

/**
 * Displays restaurant contact details, opening hours, and location.
 *
 * @returns {JSX.Element} The restaurant information page.
 */
function RestaurantInfoPage() {
  const [openingHours, setOpeningHours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadOpeningHours() {
      const {data, error} = await supabase
        .from('RESTAURANT')
        .select('id, day_of_week, open, close, is_closed')
        .order('day_of_week', {ascending: true});

      if (cancelled) return;

      if (error) {
        setErrorMsg(`Opening hours could not be loaded: ${error.message}`);
      } else {
        setOpeningHours(data ?? []);
      }

      setLoading(false);
    }

    loadOpeningHours();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="space-y-8">
      <section className="border-b border-ink/15 pb-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-ink/80">
          RaffiAla
        </p>
        <h1 className="mt-2 text-3xl font-bold text-ink">About us</h1>
      </section>

      {loading && (
        <p className="rounded-lg border border-ink/15 p-4 text-ink/70">
          Loading opening hours…
        </p>
      )}

      {errorMsg && (
        <p
          role="alert"
          className="rounded-lg border border-red-300 bg-red-950/40 p-4 text-red-200"
        >
          {errorMsg}
        </p>
      )}

      {!loading && !errorMsg && (
        <section className="rounded-xl border border-ink/15 bg-surface p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-bold text-accent">
            Opening hours
          </h2>

          <div className="divide-y divide-ink/10">
            {openingHours.map((day) => (
              <div
                key={day.id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <strong className="text-ink">
                  {weekdays[day.day_of_week - 1]}
                </strong>

                <span
                  className={day.is_closed ? 'text-red-300' : 'text-ink/80'}
                >
                  {day.is_closed
                    ? 'Closed'
                    : `${day.open.slice(0, 5)}–${day.close.slice(0, 5)}`}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="rounded-xl border border-ink/15 bg-surface p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-bold text-accent">Contact</h2>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <address className="space-y-2 not-italic text-ink/80">
              <p>Leiritie 6, 01600 Vantaa</p>

              <a
                href="tel:+358406874365"
                className="block text-ink underline-offset-4 hover:underline"
              >
                040 687 4365
              </a>

              <a
                href="mailto:raffiala@restaurant.com"
                className="block text-ink underline-offset-4 hover:underline"
              >
                raffiala@restaurant.com
              </a>
            </address>
            <NearbyPublicTransit />
          </div>

          <Suspense
            fallback={
              <div
                className="h-72 w-full animate-pulse rounded-lg bg-ink/10"
                aria-label="Loading map"
              />
            }
          >
            <RestaurantMap />
          </Suspense>
        </div>
      </section>
    </main>
  );
}

export default RestaurantInfoPage;
