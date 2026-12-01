import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import SignInMenu from './SignInMenu';
import {supabase} from '../lib/supabaseClient';

function Header({cartCount = 0}) {
  const [session, setSession] = useState(null);
  const headerLinkClass =
    'underline-offset-4 hover:underline focus-visible:underline';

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
    <header className="w-full bg-white border-b border-stone-200 shadow-xs mb-8">
      <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        <Link
          to="/"
          aria-label="Bistro Liekki etusivu"
          className="text-lg font-bold text-red-800 hover:text-red-900 transition-colors whitespace-nowrap"
        >
          RaffiAla
        </Link>

        <nav aria-label="Päänavigaatio" className="flex gap-5">
          <Link className={headerLinkClass} to="/restaurant">
            Info
          </Link>
          <Link className={headerLinkClass} to="/#menu">
            Menu
          </Link>
          <Link className={headerLinkClass} to="/lunch-menu">
            Lounasmenu
          </Link>
          <Link className={headerLinkClass} to="/cart">
            {cartCount > 0 ? `Ostoskori (${cartCount})` : 'Ostoskori'}
          </Link>
          {session?.user && (
            <Link className={headerLinkClass} to="/orders">
              Orders
            </Link>
          )}
        </nav>

        <SignInMenu />
      </div>
    </header>
  );
}

export default Header;
