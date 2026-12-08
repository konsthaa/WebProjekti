/**
 * Fetches data from a given URL using the Fetch API.
 *
 * @async
 * @param {string} url - the url to fetch data from
 * @param {RequestInit} [options={}] - Fetch API request options.
 * @returns {Promise<*>} The decoded JSON response.
 * @throws {Error} If the request fails or the response has a non-success status.
 */
const fetchData = async (url, options = {}) => {
  const response = await fetch(url, options);
  const json = await response.json().catch(() => null);
  if (!response.ok) {
    // backend errors look like {error: {message, status}}
    const message = json?.error?.message ?? json?.message;
    throw new Error(message || `Error ${response.status} occurred`);
  }
  return json;
};

export {fetchData};
