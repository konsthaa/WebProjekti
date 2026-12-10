import {formatShortDate, formatWeekday} from '../utils/formatDate';
import {DietLetters} from './DietBadges';

// One day of the lunch menu: weekday, date and the dishes of that day
function DayCard({date, items, isToday, isPast}) {
  return (
    <article
      className={`grid gap-1 border-l-4 px-4 py-4 sm:grid-cols-[11rem_1fr] sm:gap-6 ${
        isToday ? 'border-accent bg-accent/10' : 'border-transparent'
      }`}
    >
      <header className="flex items-baseline justify-between gap-2 sm:block">
        <h3
          className={`font-serif text-2xl leading-tight ${
            isPast ? 'text-ink/65' : 'text-ink'
          }`}
        >
          {formatWeekday(date)}
          <span
            className={`ml-3 font-sans text-xs uppercase tracking-widest sm:ml-0 sm:mt-0.5 sm:block ${
              isPast ? 'text-ink/65' : 'text-ink/70'
            }`}
          >
            {formatShortDate(date)}
          </span>
        </h3>
        {isToday && (
          <span className="rounded-sm bg-accent px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-canvas sm:mt-2 sm:inline-block">
            Today
          </span>
        )}
      </header>

      {items.length === 0 ? (
        <p className="text-sm text-ink/70 sm:pt-1.5">No lunch listed</p>
      ) : (
        <ul className="space-y-1.5 sm:pt-1">
          {items.map((item) => (
            <li
              key={item.product_id}
              className={`flex items-baseline justify-between gap-3 ${
                isPast ? 'text-ink/65' : 'text-ink/90'
              }`}
            >
              <span>{item.name}</span>
              <DietLetters veg={item.Veg} glut={item.Glut} lacto={item.Lacto} />
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export default DayCard;
