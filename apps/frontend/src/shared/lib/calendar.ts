export const getNext14Days = (): Date[] => {
  const days: Date[] = [];
  const today = new Date();
  for (let i = 0; i < 14; i++) {
    const nextDay = new Date(today);
    nextDay.setDate(today.getDate() + i);
    days.push(nextDay);
  }
  return days;
};

export const getAvailableDays = (daysCount: number = 14, _customDates: string[] = []): Date[] => {
  const days: Date[] = [];
  const current = new Date();
  
  for (let i = 0; i < daysCount; i++) {
    const nextDay = new Date(current);
    nextDay.setDate(current.getDate() + i);
    days.push(nextDay);
  }
  
  return days;
};

export const getUpcomingCaseAnalysisDates = (): Date[] => {
  const dates: Date[] = [];
  let current = new Date();
  
  // Look forward until we find 3 dates
  while (dates.length < 3) {
    if (current.getDay() === 6) {
      const d = current.getDate();
      if ((d >= 1 && d <= 7) || (d >= 15 && d <= 21)) {
        dates.push(new Date(current));
      }
    }
    current.setDate(current.getDate() + 1);
  }
  
  return dates;
};

export const formatRussianDate = (date: Date): { dayName: string; dayNumber: string; monthName: string } => {
  const dayName = date.toLocaleDateString('ru-RU', { weekday: 'short' });
  const dayNumber = date.toLocaleDateString('ru-RU', { day: 'numeric' });
  const monthName = date.toLocaleDateString('ru-RU', { month: 'short' });
  return { dayName, dayNumber, monthName };
};

export const generateICS = (serviceName: string, dateStr: string, timeStr: string) => {
  const [day, month, year] = dateStr.split('.');
  const [hour, minute] = timeStr.split(':');
  
  const startDate = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hour) - 3, Number(minute)));
  const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);
  
  const formatDate = (date: Date) => date.toISOString().replace(/-|:|\.\d+/g, '') + 'Z';

  const icsBody = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mevlutova//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `DTSTART:${formatDate(startDate)}`,
    `DTEND:${formatDate(endDate)}`,
    `SUMMARY:${serviceName}`,
    `DESCRIPTION:Запись на сеанс: ${serviceName}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsBody], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'booking.ics');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
