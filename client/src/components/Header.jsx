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
  // NavLink adds aria-current="page" to the active link by itself
  const navLinkClass = ({isActive}) =>
    `underline-offset-8 transition-colors hover:text-ink hover:underline focus-visible:underline ${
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

  return (
    <header className="mb-8 w-full px-4 pt-4 md:px-6">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-2xl border border-ink/15 bg-surface px-4 py-4 shadow-xs md:flex-nowrap md:px-6">
        <Link
          to="/"
          aria-label="RaffiAla home"
          className="whitespace-nowrap text-lg font-bold text-ink transition-colors hover:text-ink/80"
        >
          RaffiAla
        </Link>

        <nav
          aria-label="MainNavigation"
          className="order-3 flex w-full flex-wrap justify-center gap-x-4 gap-y-2 md:order-none md:w-auto md:flex-nowrap md:gap-5"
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

        <SignInMenu />
      </div>
    </header>
  );
}

export default Header;
