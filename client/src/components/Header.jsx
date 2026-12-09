import {useEffect, useState} from 'react';
import {Link, NavLink} from 'react-router-dom';
import SignInMenu from './SignInMenu';
import {supabase} from '../lib/supabaseClient';

/**
 * Renders the site navigation and current-user sign-in controls.
 *
 * @param {Object} props
 * @param {number} [props.cartCount=0] - Number of items currently in the cart.
 * @returns {JSX.Element} The site header.
 */
function Header({cartCount = 0}) {
  const [session, setSession] = useState(null);
  // Mobile menu: the links collapse behind a button below the md breakpoint
  const [menuOpen, setMenuOpen] = useState(false);
  // NavLink adds aria-current="page" to the active link by itself
  const navLinkClass = ({isActive}) =>
    `py-2 underline-offset-8 transition-colors md:py-0 hover:text-ink hover:underline focus-visible:underline ${
      isActive
        ? 'font-semibold text-ink underline decoration-accent decoration-2'
        : 'text-ink/80'
    }`;

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({data, error}) => {
      if (!mounted) return;
      if (error) console.error('Could not load auth session:', error.message);
      setSession(data.session);
    });

    const {
      data: {subscription},
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);

  return (
    <header className="mb-8 w-full px-4 pt-4 md:px-6">
      <div className="relative mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl border border-ink/15 bg-surface px-4 py-4 shadow-xs md:flex-nowrap md:px-6">
        <Link
          to="/"
          aria-label="RaffiAla home"
          className="whitespace-nowrap text-lg font-bold text-ink transition-colors hover:text-ink/80"
        >
          RaffiAla
        </Link>

        <nav
          id="main-navigation"
          aria-label="MainNavigation"
          onClick={() => setMenuOpen(false)}
          className={`order-3 w-full flex-col border-t border-ink/10 pt-2 md:order-none md:flex md:w-auto md:flex-row md:gap-5 md:border-0 md:pt-0 ${
            menuOpen ? 'flex' : 'hidden'
          }`}
        >
          <NavLink className={navLinkClass} to="/restaurant">
            Info
          </NavLink>
          <NavLink className={navLinkClass} to="/menu">
            Menu
          </NavLink>
          <NavLink className={navLinkClass} to="/lunch-menu">
            Lunch menu
          </NavLink>
          <NavLink className={navLinkClass} to="/cart">
            {cartCount > 0 ? `Cart (${cartCount})` : 'Cart'}
          </NavLink>
          {session?.user && (
            <NavLink className={navLinkClass} to="/orders">
              Orders
            </NavLink>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <SignInMenu />
          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="cursor-pointer rounded-lg border border-ink/15 bg-canvas p-2 text-ink transition-colors hover:bg-surface md:hidden"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Header;
