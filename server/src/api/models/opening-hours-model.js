import {supabase} from '../../utils/supabase.js';
import {dbError} from '../../utils/http-error.js';

const TABLE = 'RESTAURANT';
const COLUMNS = 'day_of_week, open, close, is_closed';

/**
 * Retrieves opening hours for all days of the week.
 *
 * @returns {Promise<Array<Object>>} Opening-hours records.
 */
const listOpeningHours = async () => {
  const {data, error} = await supabase
    .from(TABLE)
    .select(COLUMNS)
    .order('day_of_week', {ascending: true});

  if (error) throw dbError(error, 'Could not load opening hours');
  return data;
};

// A closed day has no times, so they are cleared (matches the DB constraint)
/**
 * Updates the opening hours for one day.
 *
 * @param {SupabaseClient} client - Database client.
 * @param {string} day - Day-of-week identifier.
 * @param {Object} hours - New opening-hours values.
 * @param {boolean} hours.is_closed - Whether the restaurant is closed.
 * @param {string|null} hours.open - Opening time, or null when closed.
 * @param {string|null} hours.close - Closing time, or null when closed.
 * @returns {Promise<Object|null>} The updated record, or null if the day was not found.
 */
const modifyOpeningHours = async (client, day, {is_closed, open, close}) => {
  const hours = is_closed
    ? {is_closed: true, open: null, close: null}
    : {is_closed: false, open, close};

  const {data, error} = await client
    .from(TABLE)
    .update(hours)
    .eq('day_of_week', day)
    .select(COLUMNS)
    .maybeSingle();

  if (error) throw dbError(error, 'Could not update opening hours');
  return data;
};

export {listOpeningHours, modifyOpeningHours};
