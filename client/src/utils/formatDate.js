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

const weekdayFormatter = new Intl.DateTimeFormat('en-GB', {weekday: 'long'});

const parseDay = (dateKey) => new Date(`${dateKey}T00:00:00`);

// Date -> "2026-12-07" in local time (toISOString would shift the day)
function toDateKey(day) {
  const month = String(day.getMonth() + 1).padStart(2, '0');
  const date = String(day.getDate()).padStart(2, '0');
  return `${day.getFullYear()}-${month}-${date}`;
}

// "2026-12-09" -> "Wednesday"
function formatWeekday(dateKey) {
  const day = parseDay(dateKey);
  return Number.isNaN(day.getTime()) ? dateKey : weekdayFormatter.format(day);
}

// "2026-12-09" -> "9.12."
function formatShortDate(dateKey) {
  const day = parseDay(dateKey);
  if (Number.isNaN(day.getTime())) return dateKey;
  return `${day.getDate()}.${day.getMonth() + 1}.`;
}

// Any day -> the Monday of its week, as "2026-12-07"
function getWeekStartKey(dateKey) {
  const day = parseDay(dateKey);
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  return toDateKey(day);
}

// Week start -> the seven days of that week, Monday first
function getWeekDayKeys(weekKey) {
  return Array.from({length: 7}, (_, offset) => {
    const day = parseDay(weekKey);
    day.setDate(day.getDate() + offset);
    return toDateKey(day);
  });
}

export {
  formatDate,
  formatShortDate,
  formatWeekday,
  getWeekDayKeys,
  getWeekStartKey,
  toDateKey,
};
