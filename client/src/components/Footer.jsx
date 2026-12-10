import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {fetchData} from '../utils/fetchData';
import {groupOpeningHours} from '../utils/openingHours';

const headingClassName =
  'mb-3 text-sm font-semibold uppercase tracking-widest text-accent';
const linkClassName =
  'text-ink/80 underline-offset-4 transition-colors hover:text-ink hover:underline focus-visible:underline';

/**
 * Site footer with contact details, opening hours and page links.
 *
 * @returns {JSX.Element} The footer.
 */
function Footer() {
  const [hours, setHours] = useState([]);
  const [hoursFailed, setHoursFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    // The footer is only extra information, so a failure just hides the hours
    fetchData('/api/v1/opening-hours')
      .then((days) => {
        if (!cancelled) setHours(groupOpeningHours(days));
      })
      .catch(() => {
        if (!cancelled) setHoursFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <footer className="mt-12 border-t border-ink/15 bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-ink">RaffiAla</p>
          <p className="mt-1 text-ink/70">Restaurant &amp; lunch in Vantaa</p>
          <nav aria-label="Footer" className="mt-4">
            <ul className="space-y-1">
              <li>
                <Link className={linkClassName} to="/menu">
                  Menu
                </Link>
              </li>
              <li>
                <Link className={linkClassName} to="/lunch-menu">
                  Lunch menu
                </Link>
              </li>
              <li>
                <Link className={linkClassName} to="/restaurant">
                  Info
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div>
          <h2 className={headingClassName}>Contact</h2>
          <address className="space-y-1 not-italic text-ink/80">
            <p>Leiritie 6, 01600 Vantaa</p>
            <a className={`block ${linkClassName}`} href="tel:+358406874365">
              040 687 4365
            </a>
            <a
              className={`block ${linkClassName}`}
              href="mailto:raffiala@restaurant.com"
            >
              raffiala@restaurant.com
            </a>
          </address>
        </div>

        {!hoursFailed && (
          <div className="min-h-32">
            <h2 className={headingClassName}>Opening hours</h2>
            <dl className="space-y-1">
              {hours.map(({label, hours: time}) => (
                <div key={label} className="flex justify-between gap-4">
                  <dt className="text-ink/80">{label}</dt>
                  <dd
                    className={time === 'Closed' ? 'text-ink/65' : 'text-ink'}
                  >
                    {time}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>

      <div className="border-t border-ink/10 py-4 text-center text-sm text-ink/65">
        © {new Date().getFullYear()} RaffiAla
      </div>
    </footer>
  );
}

export default Footer;
