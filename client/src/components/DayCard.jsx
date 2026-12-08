import {formatShortDate, formatWeekday} from '../utils/formatDate';
import {DietLetters} from './DietBadges';

// One day of the lunch menu: weekday, date and the dishes of that day
function DayCard({date, items, isToday, isPast}) {
  return (
    <article
      className={`h-full rounded-xl border bg-surface p-5 ${
        isToday ? 'border-accent/70' : 'border-ink/15'
      } ${isPast ? 'opacity-50' : ''}`}
    >
      <header className="mb-3 flex items-center justify-between gap-2 border-b border-ink/10 pb-3">
        <h4 className="text-lg font-semibold text-ink">
          {formatWeekday(date)}
          <span className="ml-2 text-sm font-normal text-ink/60">
            {formatShortDate(date)}
          </span>
        </h4>
        {isToday && (
          <span className="rounded bg-accent px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-canvas">
            Today
          </span>
        )}
      </header>

      {items.length === 0 ? (
        <p className="text-sm text-ink/50">No lunch listed</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.product_id} className="text-ink/90">
              {item.name}
              <DietLetters veg={item.Veg} glut={item.Glut} lacto={item.Lacto} />
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export default DayCard;
