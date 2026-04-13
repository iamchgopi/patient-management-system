export function addDays(date, count) {
  const value = new Date(date);
  value.setDate(value.getDate() + count);
  return value;
}

export function addWeeks(date, count) {
  return addDays(date, count * 7);
}

export function addMonths(date, count) {
  const value = new Date(date);
  value.setMonth(value.getMonth() + count);
  return value;
}

export function startOfDay(date) {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
}

export function endOfDay(date) {
  const value = new Date(date);
  value.setHours(23, 59, 59, 999);
  return value;
}
