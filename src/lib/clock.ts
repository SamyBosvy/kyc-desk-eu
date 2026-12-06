import {useRouterState} from '@tanstack/react-router';

// One time zone for every date shown, on the server and in the browser, so the
// server-rendered HTML matches the client (no hydration mismatch) and SLA dates
// do not shift with the visitor's location.
export const DESK_TIME_ZONE = 'Europe/Dublin';

// The public demo is seeded data frozen at this moment, so its SLAs, overdue
// badges and metrics stay coherent. Private workspaces use the real clock.
export const DEMO_NOW = new Date('2026-12-06T09:00:00Z');

export function deskNow(demo: boolean): Date {
  return demo ? DEMO_NOW : new Date();
}

export function useIsDemo(): boolean {
  const pathname = useRouterState({select: s => s.location.pathname});
  return !pathname.startsWith('/desk');
}

export function useDeskNow(): Date {
  return deskNow(useIsDemo());
}

// Calendar-day key (YYYY-MM-DD) in the desk time zone.
export function dayKey(d: Date): string {
  return new Intl.DateTimeFormat('en-CA', {timeZone: DESK_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit'}).format(d);
}

// Whole calendar days from `now` to `date` in the desk time zone (negative = past).
export function daysUntil(date: string | Date, now: Date): number {
  const a = Date.parse(dayKey(new Date(date)));
  const b = Date.parse(dayKey(now));
  return Math.round((a - b) / 86400000);
}

export function longDateLabel(d: Date, lang: string): string {
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', {timeZone: DESK_TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}).format(d);
}

export function timeLabel(d: string | Date, lang: string): string {
  return new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', {timeZone: DESK_TIME_ZONE, hour: '2-digit', minute: '2-digit'}).format(new Date(d));
}
