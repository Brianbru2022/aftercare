export function isToday(date: Date) {
  return date.toDateString() === new Date().toDateString();
}

export function isPast(date: Date) {
  return date.getTime() < Date.now();
}
