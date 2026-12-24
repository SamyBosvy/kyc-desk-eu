import { describe, expect, it } from 'vitest';
import { DEMO_NOW } from '@/lib/clock';
import { casesDueSoon, isPastDue, overdueAlerts, overdueCases } from '@/lib/deadlines';
import { deskNotifications } from '@/lib/notifications';
import { alertCards } from '@/lib/stat-cards';
import { alertPriority } from '@/lib/alert-priority';
import { caseTab } from '@/lib/case-tabs';
import { plainCountryText } from '@/lib/country';
import { localText } from '@/lib/demo-fr';
import { figure, tabTitle } from '@/lib/i18n';

// DEMO_NOW is Sunday 6 December 2026, 09:00 in Dublin.
const c = (id: string, sla_due: string, status = 'review') => ({ id, legal_name: id, status, sla_due, edd_required: false, facts: {} });

describe('deadlines are calendar days', () => {
  it('a file due earlier today is not overdue', () => {
    expect(isPastDue('2026-12-06T06:00:00Z', DEMO_NOW)).toBe(false);
    expect(isPastDue('2026-12-05T23:30:00Z', DEMO_NOW)).toBe(true);
  });
  it('decided files are never overdue', () => {
    const late = '2026-12-01T09:00:00Z';
    expect(overdueCases([c('a', late), c('b', late, 'approved')], DEMO_NOW).map((x) => x.id)).toEqual(['a']);
    expect(overdueAlerts([{ status: 'open', sla_due: late }, { status: 'report', sla_due: late }], DEMO_NOW)).toHaveLength(1);
  });
  it('due soon covers today to the next business day, without overdue cases', () => {
    const rows = [c('late', '2026-12-04T09:00:00Z'), c('mon', '2026-12-07T17:00:00Z'), c('today', '2026-12-06T18:00:00Z'), c('tue', '2026-12-08T09:00:00Z'), c('done', '2026-12-07T09:00:00Z', 'rejected')];
    expect(casesDueSoon(rows, DEMO_NOW).map((x) => x.id)).toEqual(['today', 'mon']);
    const bell = deskNotifications({ merchants: rows, alerts: [], hits: [], reports: [] }, DEMO_NOW).find((n) => n.key === 'dueSoon');
    expect(bell?.count).toBe(2);
  });
  it('alert counts and priority use the same day rule', () => {
    const a = { id: 'a', merchant_id: 'm', rule: 'mule', score: 80, status: 'open', sla_due: '2026-12-06T06:00:00Z', created_at: '2026-12-01T09:00:00Z' };
    expect(alertCards([a], DEMO_NOW).find((x) => x.key === 'as_overdue')?.value).toBe(0);
    const p = alertPriority(a, { merchants: [], alerts: [a], hits: [], now: DEMO_NOW });
    expect(p.factors.some((f) => f.key === 'pf_overdue')).toBe(false);
  });
});

describe('case links and demo wording', () => {
  it('an unknown tab opens the summary', () => {
    expect(caseTab('audit')).toBe('summary');
    expect(caseTab(undefined)).toBe('summary');
    expect(caseTab('journal')).toBe('journal');
  });
  it('never shows the bare fictional country code', () => {
    expect(plainCountryText('Eight payments from fictional high-risk country ZZ, on the list.', 'en')).toBe('Eight payments from fictional high-risk country, on the list.');
    for (const s of ['Eight ZZ-origin payments; identify purpose and supporting synthetic evidence.', 'Eight payments from fictional high-risk country ZZ, on the configured synthetic corridor list.'])
      for (const l of ['en', 'fr']) expect(localText(s, l)).not.toMatch(/\bZZ\b/);
  });
  it('translates the fallback title of a missing case', () => {
    expect(tabTitle('Case · KYC Desk', 'fr')).toBe('Dossier · KYC Desk');
  });
  it('writes figures the French way', () => {
    expect(figure('7.7', 'fr')).toBe('7,7');
    expect(figure('50%', 'fr')).toBe('50\u202f%');
    expect(figure('50%', 'en')).toBe('50%');
  });
});
