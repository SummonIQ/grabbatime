export const CALENDAR_COLOR_STORAGE_KEY = 'grabbatime:calendar-colors';

export type CalendarColorPreferences = Record<string, string>;

export function getDefaultCalendarColor(provider: 'google' | 'microsoft' | 'apple' | 'ics') {
  switch (provider) {
    case 'google':
      return '#4285f4';
    case 'microsoft':
      return '#60a5fa';
    case 'apple':
      return '#10b981';
    case 'ics':
      return '#38bdf8';
    default:
      return '#8b5cf6';
  }
}

export function getCalendarColorPreferenceKey(
  provider: 'google' | 'microsoft' | 'apple' | 'ics',
  calendarId = 'primary'
) {
  return `${provider}:${calendarId}`;
}
