import { addBusinessDays } from './compliance';
/** A decision waiting for the second person is overdue after `days` business days. */
export const APPROVAL_DAYS = 2;
export function approvalOverdue(since: string, now: Date, days = APPROVAL_DAYS) {
  return addBusinessDays(new Date(since), days).getTime() < now.getTime();
}
