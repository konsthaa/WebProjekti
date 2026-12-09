const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function describeHours(day) {
  if (day.is_closed || !day.open || !day.close) return 'Closed';
  return `${day.open.slice(0, 5)}–${day.close.slice(0, 5)}`;
}

/**
 * Combines consecutive days with the same hours into one row.
 *
 * @param {Array<Object>} days - Opening hours, day_of_week 1 (Mon) to 7 (Sun).
 * @returns {Array<{label: string, hours: string}>} e.g. "Mon–Fri", "10:00–21:00".
 */
function groupOpeningHours(days) {
  const sorted = [...days].sort((a, b) => a.day_of_week - b.day_of_week);
  const groups = [];

  for (const day of sorted) {
    const hours = describeHours(day);
    const last = groups.at(-1);

    if (last && last.hours === hours && last.lastDay === day.day_of_week - 1) {
      last.lastDay = day.day_of_week;
    } else {
      groups.push({firstDay: day.day_of_week, lastDay: day.day_of_week, hours});
    }
  }

  return groups.map(({firstDay, lastDay, hours}) => ({
    label:
      firstDay === lastDay
        ? DAY_NAMES[firstDay - 1]
        : `${DAY_NAMES[firstDay - 1]}–${DAY_NAMES[lastDay - 1]}`,
    hours,
  }));
}

export {groupOpeningHours};
