import {useEffect, useState} from 'react';
import {fetchData} from '../utils/fetchData';
import {
  formatShortDate,
  getWeekDayKeys,
  getWeekStartKey,
  toDateKey,
} from '../utils/formatDate';
import AdminLunchMenu from './AdminLunchMenu';
import DayCard from './DayCard';
import {DietLegend} from './DietBadges';
import LunchInfo from './LunchInfo';

/**
 * Displays the daily lunch menu.
 *
 * @returns {JSX.Element} The lunch menu view.
 */
function LunchMenu() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchLunchMenu() {
      try {
        const result = await fetchData('/api/v1/lunch-menu');

        if (!cancelled) {
          setItems(result.data ?? []);
          setErrorMsg(null);
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMsg(
            error instanceof Error
              ? error.message
              : 'Failed to load lunch menu',
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchLunchMenu();

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const todayKey = toDateKey(new Date());
  const thisWeekKey = getWeekStartKey(todayKey);

  // Only the current week (Monday-Sunday) is shown: date -> dishes
  const weekDays = getWeekDayKeys(thisWeekKey);
  const itemsByDate = {};
  for (const item of items) {
    if (!weekDays.includes(item.date)) continue;
    itemsByDate[item.date] ??= [];
    itemsByDate[item.date].push(item);
  }
  const hasItems = Object.keys(itemsByDate).length > 0;

  return (
    <main>
      <h1 className="mb-6 text-3xl font-bold text-ink">Lunch menu</h1>
      <AdminLunchMenu
        items={items}
        onChanged={() => setRefreshKey((current) => current + 1)}
      />
      {hasItems && <DietLegend />}

      {loading ? (
        <p className="min-h-[45rem]">Loading lunch menu...</p>
      ) : errorMsg ? (
        <p role="alert" className="text-red-300">
          Error: {errorMsg}
        </p>
      ) : !hasItems ? (
        <p>No lunch menu for this week yet.</p>
      ) : (
        <section>
          <h2 className="mb-4 text-xl font-semibold text-ink">
            This week
            <span className="ml-2 text-sm font-normal text-ink/60">
              {formatShortDate(weekDays[0])} – {formatShortDate(weekDays[6])}
            </span>
          </h2>
          {/* flex-wrap + justify-center keeps a short last row centered */}
          <div className="flex flex-wrap justify-center gap-4">
            {weekDays.map((date) => (
              <div
                key={date}
                className="w-full sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]"
              >
                <DayCard
                  date={date}
                  items={itemsByDate[date] ?? []}
                  isToday={date === todayKey}
                  isPast={date < todayKey}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {!loading && !errorMsg && <LunchInfo />}
    </main>
  );
}

export default LunchMenu;
