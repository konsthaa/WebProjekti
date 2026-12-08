const dayFormatter = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

// "2026-12-07" -> "Monday 7 December", with Today/Tomorrow in front.
// Unknown formats are returned unchanged.
/**
 * Formats a date value for display using the app's date locale.
 *
 * @param {string|Date} date - Date value to format.
 * @returns {string} The formatted date.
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
