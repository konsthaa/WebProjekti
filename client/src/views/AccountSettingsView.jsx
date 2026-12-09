import {useEffect, useState} from 'react';
import {Navigate} from 'react-router-dom';
import {supabase} from '../lib/supabaseClient';
import {fetchData} from '../utils/fetchData';

const fieldClassName = 'grid gap-1 text-sm font-medium text-ink/80';
const inputBaseClassName =
  'w-full rounded-lg border px-3 py-2 text-base font-normal focus:border-accent focus:outline-none';
const editableInputClassName = `${inputBaseClassName} border-ink/20 bg-canvas text-ink`;
const readOnlyInputClassName = `${inputBaseClassName} cursor-not-allowed border-ink/10 bg-surface text-ink/60`;

/**
 * Displays and updates the signed-in user's profile and saved addresses.
 *
 * @returns {JSX.Element} The account settings page.
 */
function AccountSettingsView() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState({username: '', name: '', email: ''});
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [updated, setUpdated] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [addressDraft, setAddressDraft] = useState({
    address: '',
    postal_code: '',
    city: '',
    country: '',
  });
  const [addressSaving, setAddressSaving] = useState(false);
  const [deactivatingAddressId, setDeactivatingAddressId] = useState(null);
  const [addressError, setAddressError] = useState('');
  const [addressMessage, setAddressMessage] = useState('');

  useEffect(() => {
    let mounted = true;

    async function loadProfile() {
      const {
        data: {session: currentSession},
        error: sessionError,
      } = await supabase.auth.getSession();

      if (!mounted) return;

      if (sessionError) {
        setError(`Could not load your account: ${sessionError.message}`);
        setLoading(false);
        return;
      }

      if (!currentSession?.user) {
        setError('Please sign in to manage your account.');
        setLoading(false);
        return;
      }

      setSession(currentSession);

      const {data, error: profileError} = await supabase
        .from('USERS')
        .select('username, name, email')
        .eq('auth_user_id', currentSession.user.id)
        .maybeSingle();

      if (!mounted) return;

      if (profileError) {
        setError(`Could not load your profile: ${profileError.message}`);
      } else if (!data) {
        setError('No matching profile was found for this account.');
      } else {
        setProfile(data);
        setUsername(data.username);
        setName(data.name);
      }

      setLoading(false);
    }

    loadProfile();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    async function loadAddresses() {
      if (!session?.access_token) {
        setAddressesLoading(false);
        return;
      }

      setAddressesLoading(true);
      setAddressError('');

      try {
        const data = await fetchData('/api/v1/addresses', {
          headers: {Authorization: `Bearer ${session.access_token}`},
        });

        if (mounted) setAddresses(data);
      } catch (loadError) {
        if (mounted) {
          setAddressError(
            loadError instanceof Error
              ? loadError.message
              : 'Could not load addresses.',
          );
        }
      } finally {
        if (mounted) setAddressesLoading(false);
      }
    }

    loadAddresses();
    return () => {
      mounted = false;
    };
  }, [session]);

  async function handleAddAddress(event) {
    event.preventDefault();
    setAddressError('');
    setAddressMessage('');
    setAddressSaving(true);

    try {
      const newAddress = await fetchData('/api/v1/addresses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify(addressDraft),
      });

      setAddresses((currentAddresses) => [...currentAddresses, newAddress]);
      setAddressDraft({
        address: '',
        postal_code: '',
        city: '',
        country: '',
      });
      setAddressMessage('Address added.');
    } catch (saveError) {
      setAddressError(
        saveError instanceof Error
          ? saveError.message
          : 'Could not add address.',
      );
    } finally {
      setAddressSaving(false);
    }
  }

  async function handleDeactivateAddress(addressId) {
    setAddressError('');
    setAddressMessage('');
    setDeactivatingAddressId(addressId);

    try {
      await fetchData(`/api/v1/addresses/${addressId}`, {
        method: 'DELETE',
        headers: {Authorization: `Bearer ${session.access_token}`},
      });

      setAddresses((currentAddresses) =>
        currentAddresses.filter((address) => address.id !== addressId),
      );
      setAddressMessage('Address deactivated.');
    } catch (deactivateError) {
      setAddressError(
        deactivateError instanceof Error
          ? deactivateError.message
          : 'Could not deactivate address.',
      );
    } finally {
      setDeactivatingAddressId(null);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setUpdated(false);

    const wantsPasswordChange =
      currentPassword !== '' || newPassword !== '' || confirmPassword !== '';

    if (!username.trim() || !name.trim()) {
      setError('Username and name are required.');
      return;
    }

    if (
      wantsPasswordChange &&
      (!currentPassword || !newPassword || !confirmPassword)
    ) {
      setError('Enter your current password and the new password twice.');
      return;
    }

    if (wantsPasswordChange && newPassword !== confirmPassword) {
      setError('The new passwords do not match.');
      return;
    }

    if (wantsPasswordChange && newPassword.length < 6) {
      setError('The new password must be at least 6 characters long.');
      return;
    }

    if (!session?.user?.email) {
      setError('Please sign in again to update your account.');
      return;
    }

    setSaving(true);

    try {
      if (wantsPasswordChange) {
        const {error: verificationError} =
          await supabase.auth.signInWithPassword({
            email: session.user.email,
            password: currentPassword,
          });

        if (verificationError) {
          throw new Error('Your current password is incorrect.');
        }
      }

      const {data, error: profileError} = await supabase
        .from('USERS')
        .update({username: username.trim(), name: name.trim()})
        .eq('auth_user_id', session.user.id)
        .select('user_id')
        .maybeSingle();

      if (profileError) throw profileError;
      if (!data)
        throw new Error('Could not find your account profile to update.');

      setProfile((currentProfile) => ({
        ...currentProfile,
        username: username.trim(),
        name: name.trim(),
      }));

      if (wantsPasswordChange) {
        const {error: passwordError} = await supabase.auth.updateUser({
          password: newPassword,
        });

        if (passwordError) {
          throw new Error(
            `Your profile details were saved, but the password could not be updated: ${passwordError.message}`,
          );
        }
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setUpdated(true);
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : 'Could not update your account information.',
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <p className="min-h-[80rem] text-ink/70">Loading account settings…</p>
    );
  }

  if (!session) return <Navigate to="/" replace />;

  return (
    <main className="mx-auto min-h-[80rem] max-w-2xl">
      <h1 className="mb-6 text-2xl font-bold text-ink">
        Account Settings
      </h1>

      {error && (
        <p role="alert" className="mb-4 text-sm text-red-300">
          {error}
        </p>
      )}

      {session && profile.email && (
        <>
          <form onSubmit={handleSubmit} className="space-y-5">
            <label className={fieldClassName}>
              Email
              <input
                className={readOnlyInputClassName}
                type="email"
                value={profile.email}
                readOnly
              />
            </label>

            <label className={fieldClassName}>
              Username
              <input
                className={editableInputClassName}
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                required
              />
            </label>

            <label className={fieldClassName}>
              Name
              <input
                className={editableInputClassName}
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </label>

            <div className="space-y-4 border-t border-ink/15 pt-5">
              <h2 className="text-lg font-semibold text-accent">
                Change password
              </h2>
              <label className={fieldClassName}>
                Current password
                <input
                  className={editableInputClassName}
                  type="password"
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                />
              </label>
              <label className={fieldClassName}>
                New password
                <input
                  className={editableInputClassName}
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                />
              </label>
              <label className={fieldClassName}>
                Confirm new password
                <input
                  className={editableInputClassName}
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                />
              </label>
            </div>

            <div>
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-canvas transition-colors hover:bg-accent-hover disabled:cursor-wait disabled:opacity-60"
              >
                {saving ? 'Saving…' : 'Save changes'}
              </button>
              {updated && (
                <p role="status" className="mt-3 text-sm text-emerald-300">
                  Account information updated
                </p>
              )}
            </div>
          </form>

          <section className="mt-8 space-y-5 border-t border-ink/15 pt-6">
            <div>
              <h2 className="text-xl font-semibold text-accent">
                Addresses
              </h2>
              <p className="mt-1 text-sm text-ink/70">
                Manage the addresses saved to your account.
              </p>
            </div>

            {addressError && (
              <p role="alert" className="text-sm text-red-300">
                {addressError}
              </p>
            )}
            {addressMessage && (
              <p role="status" className="text-sm text-emerald-300">
                {addressMessage}
              </p>
            )}

            {addressesLoading ? (
              <p className="text-sm text-ink/70">Loading addresses…</p>
            ) : addresses.length === 0 ? (
              <p className="text-sm text-ink/70">
                You have no active addresses.
              </p>
            ) : (
              <ul className="space-y-3">
                {addresses.map((savedAddress) => (
                  <li
                    key={savedAddress.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-ink/15 bg-surface p-4"
                  >
                    <div className="text-sm text-ink/80">
                      <p className="font-medium">{savedAddress.address}</p>
                      <p>
                        {savedAddress.postal_code} {savedAddress.city}
                      </p>
                      <p>{savedAddress.country}</p>
                    </div>
                    <button
                      type="button"
                      disabled={deactivatingAddressId === savedAddress.id}
                      onClick={() => handleDeactivateAddress(savedAddress.id)}
                      className="cursor-pointer rounded-lg border border-ink/20 px-3 py-1.5 text-sm font-medium text-ink/80 transition-colors hover:bg-canvas disabled:cursor-wait disabled:opacity-60"
                    >
                      {deactivatingAddressId === savedAddress.id
                        ? 'Deactivating…'
                        : 'Deactivate'}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleAddAddress} className="space-y-4">
              <h3 className="text-lg font-semibold text-accent">
                Add an address
              </h3>
              <label className={fieldClassName}>
                Street address
                <input
                  className={editableInputClassName}
                  name="address"
                  maxLength={200}
                  value={addressDraft.address}
                  onChange={(event) =>
                    setAddressDraft((current) => ({
                      ...current,
                      address: event.target.value,
                    }))
                  }
                  required
                />
              </label>
              <label className={fieldClassName}>
                Postal code
                <input
                  className={editableInputClassName}
                  name="postal_code"
                  maxLength={20}
                  value={addressDraft.postal_code}
                  onChange={(event) =>
                    setAddressDraft((current) => ({
                      ...current,
                      postal_code: event.target.value,
                    }))
                  }
                  required
                />
              </label>
              <label className={fieldClassName}>
                City
                <input
                  className={editableInputClassName}
                  name="city"
                  maxLength={100}
                  value={addressDraft.city}
                  onChange={(event) =>
                    setAddressDraft((current) => ({
                      ...current,
                      city: event.target.value,
                    }))
                  }
                  required
                />
              </label>
              <label className={fieldClassName}>
                Country
                <input
                  className={editableInputClassName}
                  name="country"
                  maxLength={100}
                  value={addressDraft.country}
                  onChange={(event) =>
                    setAddressDraft((current) => ({
                      ...current,
                      country: event.target.value,
                    }))
                  }
                  required
                />
              </label>
              <button
                type="submit"
                disabled={addressSaving}
                className="cursor-pointer rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-canvas transition-colors hover:bg-accent-hover disabled:cursor-wait disabled:opacity-60"
              >
                {addressSaving ? 'Adding…' : 'Add address'}
              </button>
            </form>
          </section>
        </>
      )}
    </main>
  );
}

export default AccountSettingsView;
