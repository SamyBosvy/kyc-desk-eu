import {fill} from './alert-explain';

export type AuditLike = {action: string; actor_id?: string | null; actor_name?: string | null};

const RAW_ROW_CHANGE = /^([a-z_]+)\.(insert|update|delete)$/;

// Row-change events written by database triggers without a signed-in actor
// (for example while the demo was seeded). They stay in the append-only log
// and in exports; the timeline views hide them because they repeat the
// human actions that follow them.
export function isAutomaticRowEvent(e: AuditLike): boolean {
  return !e.actor_id && RAW_ROW_CHANGE.test(e.action);
}

export function visibleEvents<T extends AuditLike>(events: T[]): T[] {
  return events.filter(e => !isAutomaticRowEvent(e));
}

// Readable label for an audit action, in the interface language.
export function actionLabel(action: string, t: (k: string) => string): string {
  const explicit = t('act_' + action);
  if (explicit !== 'act_' + action) return explicit;
  const m = RAW_ROW_CHANGE.exec(action);
  if (m) {
    const entity = t('ent_' + m[1]);
    const op = t('op_' + m[2]);
    if (entity !== 'ent_' + m[1] && op !== 'op_' + m[2]) return fill(op, {entity});
  }
  const text = action.replace(/[._]/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}
