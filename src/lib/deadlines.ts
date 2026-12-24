// Deadlines are calendar days in the desk time zone: a file due today is due, not late, until the day ends.
import { addBusinessDays } from '@/lib/compliance';
import { dayKey, daysUntil } from '@/lib/clock';

const FINAL_CASE = ['approved', 'conditions', 'rejected'];
const FINAL_ALERT = ['closed', 'report'];

export const isPastDue = (due: string, now: Date): boolean => daysUntil(due, now) < 0;

export const overdueCases = <T extends { status: string; sla_due: string }>(rows: T[], now: Date): T[] => rows.filter((m) => !FINAL_CASE.includes(m.status) && isPastDue(m.sla_due, now));

export const overdueAlerts = <T extends { status: string; sla_due: string }>(rows: T[], now: Date): T[] => rows.filter((a) => !FINAL_ALERT.includes(a.status) && isPastDue(a.sla_due, now));

/** Open cases due from today to the next business day, earliest first. Overdue cases are counted elsewhere. */
export function casesDueSoon<T extends { status: string; sla_due: string }>(rows: T[], now: Date): T[] {
  const today = dayKey(now);
  const soon = dayKey(addBusinessDays(now, 1));
  return rows
    .filter((m) => !FINAL_CASE.includes(m.status))
    .filter((m) => { const d = dayKey(new Date(m.sla_due)); return d >= today && d <= soon; })
    .sort((a, b) => a.sla_due.localeCompare(b.sla_due));
}
