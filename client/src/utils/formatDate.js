const dayFormatter = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

// "2026-12-07" -> "Monday 7 December", with Today/Tomorrow in front.
// Unknown formats are returned unchanged.
/**
 * Formats a YYYY-MM-DD date for display, with relative labels for today and
 * tomorrow.
 *
 * @param {string} date - Date string in YYYY-MM-DD format.
 * @returns {string} The formatted date, or the original input if invalid.
 */
function formatDate(date) {
  const day = new Date(`${date}T00:00:00`);
  if (Number.isNaN(day.getTime())) return date;

  const label = dayFormatter.format(day);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (day.toDateString() === new Date().toDateString()) {
    return `Today · ${label}`;
  }
  if (day.toDateString() === tomorrow.toDateString()) {
    return `Tomorrow · ${label}`;
  }
  return label;
}

export {formatDate};
