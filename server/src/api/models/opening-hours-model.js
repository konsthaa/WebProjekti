import {supabase} from '../../utils/supabase.js';
import {dbError} from '../../utils/http-error.js';

const TABLE = 'RESTAURANT';
const COLUMNS = 'day_of_week, open, close, is_closed';

const listOpeningHours = async () => {
  const {data, error} = await supabase
    .from(TABLE)
    .select(COLUMNS)
    .order('day_of_week', {ascending: true});

  if (error) throw dbError(error, 'Could not load opening hours');
  return data;
};

// A closed day has no times, so they are cleared (matches the DB constraint)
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
