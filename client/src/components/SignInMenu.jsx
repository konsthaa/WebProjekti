import {useEffect, useRef, useState} from 'react';
import {Link, useLocation} from 'react-router-dom';
import {supabase} from '../lib/supabaseClient';

/**
 * Renders sign-in and account actions for the current authentication state.
 *
 * @returns {JSX.Element} The sign-in menu.
 */
function SignInMenu() {
  const [session, setSession] = useState(null);
  const [role, setRole] = useState(null);
  const [mode, setMode] = useState('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const detailsRef = useRef(null);
  const {pathname} = useLocation();

  // Close the dropdown when the user clicks elsewhere or presses Escape
  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      const details = detailsRef.current;
      if (details?.open && !details.contains(event.target)) {
        details.open = false;
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape' && detailsRef.current?.open) {
        detailsRef.current.open = false;
      }
    };
    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  // ...and when the page changes
  useEffect(() => {
    if (detailsRef.current) detailsRef.current.open = false;
  }, [pathname]);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({data, error: sessionError}) => {
      if (!mounted) return;

      if (sessionError) setError(sessionError.message);
      setSession(data.session);
      setLoading(false);
    });

    const {
      data: {subscription},
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession);
      if (event === 'PASSWORD_RECOVERY') setIsPasswordRecovery(true);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session?.user) {
      setRole(null);
      return;
    }

    let mounted = true;
    setRole(null);

    async function loadRole() {
      const {data, error: profileError} = await supabase
        .from('USERS')
        .select('role')
        .eq('auth_user_id', session.user.id)
        .maybeSingle();

      if (!mounted) return;

      if (profileError) {
        setError(`Could not load your profile: ${profileError.message}`);
      } else if (!data) {
        setError('No matching USERS profile was found for this account.');
      } else {
        setError('');
        setRole(data.role);
      }
    }

    loadRole();

    return () => {
      mounted = false;
    };
  }, [session]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    const normalizedEmail = email.trim().toLowerCase();

    const result =
      mode === 'register'
        ? await supabase.auth.signUp({
            email: normalizedEmail,
            password,
            options: {data: {username, name}},
          })
        : await supabase.auth.signInWithPassword({
            email: normalizedEmail,
            password,
          });

    if (result.error) {
      setError(result.error.message);
    } else if (
      mode === 'register' &&
      result.data?.user &&
      Array.isArray(result.data.user.identities) &&
      result.data.user.identities.length === 0
    ) {
      setError('An account with this email already exists.');
    } else if (mode === 'register' && !result.data.session) {
      setMessage('Check your email to confirm your account, then sign in.');
    } else if (mode === 'register') {
      setMessage('Your account was created.');
    }
  }

  async function handlePasswordRecovery() {
    setError('');
    setMessage('');

    if (!email.trim()) {
      setError('Enter your email first.');
      return;
    }

    const {error: resetError} = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      {redirectTo: window.location.origin},
    );

    if (resetError) setError(resetError.message);
    else setMessage('Check your email for the password reset link.');
  }

  async function handlePasswordUpdate(event) {
    event.preventDefault();
    setError('');
    setMessage('');

    const {error: updateError} = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (updateError) {
      setError(updateError.message);
    } else {
      setIsPasswordRecovery(false);
      setNewPassword('');
      setMessage('Password updated successfully.');
    }
  }

  async function handleSignOut() {
    setError('');
    const {error: signOutError} = await supabase.auth.signOut();
    if (signOutError) {
      setError(signOutError.message);
    }
  }

  const menuClassName =
    'absolute top-full right-0 left-0 z-20 mt-2 rounded-xl md:left-auto md:w-96 border border-ink/15 bg-surface p-4 text-left text-ink shadow-lg';

  const fieldClassName = 'grid gap-1 text-sm font-medium text-ink/80';

  const inputClassName =
    'w-full rounded-lg border border-ink/20 bg-canvas px-3 py-2 text-base font-normal text-ink focus:border-accent focus:outline-none';

  const primaryButtonClassName =
    'w-full cursor-pointer rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-canvas transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2';

  const linkButtonClassName =
    'mt-2 cursor-pointer text-sm text-ink/70 underline underline-offset-4 transition-colors hover:text-ink';

  const registerButtonClassName =
    'mt-3 w-full cursor-pointer rounded-lg border border-ink/20 px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-canvas';

  if (loading) {
    return <span className="text-sm text-ink/70">Loading account…</span>;
  }

  if (isPasswordRecovery) {
    return (
      <form
        onSubmit={handlePasswordUpdate}
        className="w-72 rounded-xl border border-ink/15 bg-surface p-4 shadow-sm"
      >
        <label className={fieldClassName}>
          New password
          <input
            className={inputClassName}
            type="password"
            minLength={6}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            required
          />
        </label>
        <button type="submit" className={`${primaryButtonClassName} mt-2`}>
          Update password
        </button>
        {message && (
          <p role="status" className="mt-2 text-sm text-emerald-300">
            {message}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-2 text-sm text-red-300">
            {error}
          </p>
        )}
      </form>
    );
  }

  if (session?.user) {
    const roleLabel =
      role === 'admin'
        ? 'Admin'
        : role === 'customer'
          ? 'Registered customer'
          : 'Loading role…';

    return (
      <details ref={detailsRef}>
        <summary className="block max-w-[9rem] cursor-pointer list-none truncate rounded-lg border border-ink/15 bg-canvas px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:bg-surface md:max-w-none">
          {/* Short label on phones so the header fits on one row */}
          <span className="md:hidden">Account</span>
          <span className="hidden md:inline">{session.user.email}</span> ▾
        </summary>

        <div className={menuClassName}>
          <div className="flex items-start justify-between gap-2">
            <p className="truncate text-sm font-semibold text-ink">
              {session.user.email}
            </p>
            <span className="shrink-0 rounded-full bg-canvas px-2.5 py-0.5 text-xs font-medium text-ink/80">
              {roleLabel}
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-2 border-t border-ink/10 pt-3">
            <button
              type="button"
              onClick={handleSignOut}
              className="cursor-pointer rounded-lg border border-ink/20 px-3 py-1.5 text-sm font-medium text-ink/80 transition-colors hover:bg-canvas"
            >
              Sign out
            </button>
            <Link
              to="/account"
              className="cursor-pointer rounded-lg bg-stone-900 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-stone-800"
            >
              Account Settings
            </Link>
          </div>

          {error && (
            <p role="alert" className="mt-3 text-sm text-red-300">
              {error}
            </p>
          )}
        </div>
      </details>
    );
  }

  return (
    <details ref={detailsRef}>
      <summary className="cursor-pointer list-none rounded-lg border border-ink/15 bg-canvas px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:bg-surface">
        Sign in<span className="hidden md:inline"> / Register</span> ▾
      </summary>
      <div className={menuClassName}>
        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <>
              <label className={fieldClassName}>
                Username
                <input
                  className={inputClassName}
                  autoComplete="username"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  required
                />
              </label>
              <label className={fieldClassName}>
                Name
                <input
                  className={inputClassName}
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                />
              </label>
            </>
          )}

          <label className={fieldClassName}>
            Email
            <input
              className={inputClassName}
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label className={fieldClassName}>
            Password
            <input
              className={inputClassName}
              type="password"
              autoComplete={
                mode === 'register' ? 'new-password' : 'current-password'
              }
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          <button type="submit" className={primaryButtonClassName}>
            {mode === 'register' ? 'Register' : 'Sign in'}
          </button>

          {mode === 'sign-in' && (
            <button
              type="button"
              className={linkButtonClassName}
              onClick={handlePasswordRecovery}
            >
              Forgot password?
            </button>
          )}
        </form>

        <button
          type="button"
          className={registerButtonClassName}
          onClick={() => {
            setMode(mode === 'register' ? 'sign-in' : 'register');
            setError('');
            setMessage('');
          }}
        >
          {mode === 'register' ? 'I already have an account' : 'Register'}
        </button>

        {message && <p className="mt-3 text-sm text-emerald-300">{message}</p>}
        {error && (
          <p role="alert" className="mt-3 text-sm text-red-300">
            {error}
          </p>
        )}
      </div>
    </details>
  );
}

export default SignInMenu;
