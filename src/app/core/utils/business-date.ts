export function businessDateToday(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en', {
    //internationalization
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';
  return `${value('year')}-${value('month')}-${value('day')}`;
}

export function businessDateSeries(days = 7, endDate = businessDateToday()): string[] {
  const end = new Date(`${endDate}T00:00:00.000Z`);
  return Array.from({ length: days }, (_, index) => {
    const offset = days - index - 1;
    return new Date(end.getTime() - offset * 86_400_000).toISOString().slice(0, 10);
  });
}
