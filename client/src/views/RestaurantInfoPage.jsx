import {useEffect, useState} from 'react';
import {supabase} from '../lib/supabaseClient';

const weekdays = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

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
      <section className="border-b border-stone-200 pb-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand">
          RaffiAla
        </p>
        <h1 className="mt-2 text-3xl font-bold text-stone-900">About us</h1>
      </section>

      {loading && (
        <p className="rounded-lg border border-stone-200 p-4 text-stone-600">
          Loading opening hours…
        </p>
      )}

      {errorMsg && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
        >
          {errorMsg}
        </p>
      )}

      {!loading && !errorMsg && (
        <section className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-bold text-stone-900">
            Opening hours
          </h2>

          <div className="divide-y divide-stone-100">
            {openingHours.map((day) => (
              <div
                key={day.id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <strong className="text-stone-800">
                  {weekdays[day.day_of_week - 1]}
                </strong>

                <span
                  className={day.is_closed ? 'text-red-700' : 'text-stone-700'}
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

      <section className="rounded-xl border border-stone-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-bold text-stone-900">Contact</h2>

        <address className="space-y-2 not-italic text-stone-700">
          <p>Leiritie 6, 01600 Vantaa</p>

          <a
            href="tel:+358406874365"
            className="block text-brand underline-offset-4 hover:underline"
          >
            040 687 4365
          </a>

          <a
            href="mailto:raffiala@restaurant.com"
            className="block text-brand underline-offset-4 hover:underline"
          >
            raffiala@restaurant.com
          </a>
        </address>
      </section>
    </main>
  );
}

export default RestaurantInfoPage;
