import {useState} from 'react';
import {supabase} from '../lib/supabaseClient';
import {fetchData} from '../utils/fetchData';

/**
 * Provides order submission state and a function for creating an order.
 *
 * @returns {{createOrder: Function, loading: boolean, error: (string|null)}}
 *   Order submission action and its current status.
 */
export function useCreateOrder() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Sends an order to the API, using the supplied token or the active session.
   *
   * @param {Array<Object>} items - Product identifiers and quantities.
   * @param {string} [token] - Optional Supabase access token.
   * @param {Object} fulfillment - Fulfillment method and address details.
   * @returns {Promise<Object>} The created order response.
   * @throws {Error} If authentication or the API request fails.
   */
  const createOrder = async (items, token, fulfillment) => {
    setLoading(true);
    setError(null);

    try {
      let authToken = token;

      if (!authToken) {
        const {
          data: {session},
          error: sessionError,
        } = await supabase.auth.getSession();

        if (sessionError) throw sessionError;
        authToken = session?.access_token;
      }

      if (!authToken) {
        throw new Error('Kirjaudu sisään tehdäksesi tilauksen.');
      }

      const data = await fetchData('/api/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({items, fulfillment}),
      });

      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {createOrder, loading, error};
}
