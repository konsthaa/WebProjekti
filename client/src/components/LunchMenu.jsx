import {useEffect, useState} from 'react';
import {fetchData} from '../utils/fetchData';
import {formatDate} from '../utils/formatDate';
import AdminLunchMenu from './AdminLunchMenu';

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

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingItems = items
    .filter((item) => {
      if (!item.date) return false;

      const itemDate = new Date(`${item.date}T00:00:00`);
      return !Number.isNaN(itemDate.getTime()) && itemDate >= today;
    })
    .sort((a, b) => {
      return new Date(`${a.date}T00:00:00`) - new Date(`${b.date}T00:00:00`);
    });

  const groupedItems = upcomingItems.reduce((groups, item) => {
    if (!groups[item.date]) groups[item.date] = [];
    groups[item.date].push(item);
    return groups;
  }, {});

  return (
    <main>
      <h2>Lunch menu</h2>
      <AdminLunchMenu
        items={items}
        onChanged={() => setRefreshKey((current) => current + 1)}
      />

      {loading ? (
        <p>Loading lunch menu...</p>
      ) : errorMsg ? (
        <p role="alert" className="text-red-300">
          Error: {errorMsg}
        </p>
      ) : upcomingItems.length === 0 ? (
        <p>No upcoming lunch menu items found.</p>
      ) : (
        Object.entries(groupedItems).map(([date, dateItems]) => (
          <section key={date}>
            <h3>{formatDate(date)}</h3>
            <ul style={{listStyle: 'none', padding: 0}}>
              {dateItems.map((item) => (
                <li
                  key={item.product_id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    border: '1px solid rgba(251, 246, 238, 0.18)',
                    backgroundColor: 'var(--color-surface)',
                    borderRadius: '8px',
                    padding: '1.25rem',
                    marginBottom: '1rem',
                  }}
                >
                  <div style={{flex: 1, minWidth: 0}}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'baseline',
                        gap: '0.75rem',
                      }}
                    >
                      <strong>{item.name}</strong>
                      <strong>{Number(item.price).toFixed(2)} €</strong>
                    </div>

                    <div
                      style={{
                        fontSize: '0.9rem',
                        color: 'rgba(251, 246, 238, 0.72)',
                      }}
                    >
                      {item.category || 'Other'}
                    </div>

                    <div
                      style={{
                        fontSize: '0.9rem',
                        color: 'rgba(251, 246, 238, 0.72)',
                        marginTop: '0.35rem',
                      }}
                    >
                      <strong>Dietary:</strong> Vegetarian:{' '}
                      {item.Veg ? 'Yes' : 'No'} | Gluten-free:{' '}
                      {item.Glut ? 'Yes' : 'No'} | Lactose-free:{' '}
                      {item.Lacto ? 'Yes' : 'No'}
                    </div>
                  </div>

                  {(item.image_url || item['image url']) && (
                    <img
                      src={item.image_url || item['image url']}
                      alt={item.name}
                      style={{
                        width: '140px',
                        height: '110px',
                        objectFit: 'cover',
                        borderRadius: '6px',
                        flexShrink: 0,
                      }}
                    />
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </main>
  );
}

export default LunchMenu;
