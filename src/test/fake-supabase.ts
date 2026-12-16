/** In-memory stand-in for the Supabase client, used to run server-function handlers in tests. */
type Row = Record<string, unknown>;
type Filter = (r: Row) => boolean;

export class FakeDb {
  tables: Record<string, Row[]> = {};
  rpcs: Record<string, (args: Row, db: FakeDb, userId: string) => unknown> = {};
  /** Simulates row-level security on updates: return false to make the row invisible to this user. */
  canUpdate: (table: string, row: Row, userId: string) => boolean = () => true;
  t(name: string) { return (this.tables[name] ??= []); }
  client(userId = 'service') { return new FakeClient(this, userId); }
}

class FakeClient {
  constructor(private db: FakeDb, private userId: string) {}
  from(table: string) { return new Query(this.db, table, this.userId); }
  async rpc(name: string, args: Row) {
    const fn = this.db.rpcs[name];
    if (!fn) return { data: null, error: { message: 'NO_RPC ' + name } };
    try { return { data: fn(args, this.db, this.userId), error: null }; } catch (e) { return { data: null, error: { message: (e as Error).message } }; }
  }
}

class Query implements PromiseLike<{ data: unknown; error: { message: string } | null; count?: number }> {
  private filters: Filter[] = [];
  private op: 'select' | 'insert' | 'update' | 'delete' | 'upsert' = 'select';
  private payload: Row | Row[] | null = null;
  private mode: 'many' | 'single' | 'maybe' = 'many';
  private head = false;
  private count = false;
  private limitN: number | null = null;
  constructor(private db: FakeDb, private table: string, private userId: string) {}
  select(_cols?: string, opts?: { count?: string; head?: boolean }) { if (opts?.head) this.head = true; if (opts?.count) this.count = true; return this; }
  insert(p: Row | Row[]) { this.op = 'insert'; this.payload = p; return this; }
  private conflict: { key: string; ignore: boolean } | null = null;
  upsert(p: Row | Row[], o?: { onConflict?: string; ignoreDuplicates?: boolean }) { this.op = 'upsert'; this.payload = p; this.conflict = { key: o?.onConflict ?? 'id', ignore: !!o?.ignoreDuplicates }; return this; }
  update(p: Row) { this.op = 'update'; this.payload = p; return this; }
  delete() { this.op = 'delete'; return this; }
  eq(c: string, v: unknown) { this.filters.push((r) => r[c] === v); return this; }
  neq(c: string, v: unknown) { this.filters.push((r) => r[c] !== v); return this; }
  in(c: string, v: unknown[]) { this.filters.push((r) => v.includes(r[c])); return this; }
  is(c: string, v: unknown) { this.filters.push((r) => (r[c] ?? null) === v); return this; }
  order() { return this; }
  limit(n: number) { this.limitN = n; return this; }
  single() { this.mode = 'single'; return this; }
  maybeSingle() { this.mode = 'maybe'; return this; }
  private run() {
    const rows = this.db.t(this.table);
    let out: Row[] = [];
    if (this.op === 'upsert' && this.conflict) {
      const { key, ignore } = this.conflict;
      for (const p of (Array.isArray(this.payload) ? this.payload : [this.payload]) as Row[]) {
        const hit = rows.find((r) => r[key] === p[key]);
        if (hit) { if (!ignore) Object.assign(hit, p); out.push(hit); } else { const n = { ...p }; rows.push(n); out.push(n); }
      }
    } else if (this.op === 'insert' || this.op === 'upsert') {
      const list = (Array.isArray(this.payload) ? this.payload : [this.payload]) as Row[];
      out = list.map((p) => ({ id: crypto.randomUUID(), created_at: new Date().toISOString(), ...JSON.parse(JSON.stringify(p)) }));
      rows.push(...out);
    } else if (this.op === 'update') {
      out = rows.filter((r) => this.filters.every((f) => f(r)) && this.db.canUpdate(this.table, r, this.userId));
      for (const r of out) Object.assign(r, JSON.parse(JSON.stringify(this.payload)));
    } else if (this.op === 'delete') {
      out = rows.filter((r) => this.filters.every((f) => f(r)));
      this.db.tables[this.table] = rows.filter((r) => !out.includes(r));
    } else {
      out = rows.filter((r) => this.filters.every((f) => f(r)));
      if (this.limitN !== null) out = out.slice(0, this.limitN);
    }
    const copy = JSON.parse(JSON.stringify(out)) as Row[];
    if (this.head) return { data: null, error: null, count: copy.length };
    if (this.mode === 'single') return copy.length === 1 ? { data: copy[0], error: null } : { data: null, error: { message: 'NOT_SINGLE' } };
    if (this.mode === 'maybe') return { data: copy[0] ?? null, error: null };
    return { data: copy, error: null, ...(this.count ? { count: copy.length } : {}) };
  }
  then<A, B>(ok?: ((v: { data: unknown; error: { message: string } | null; count?: number }) => A | PromiseLike<A>) | null, bad?: ((e: unknown) => B | PromiseLike<B>) | null) {
    return Promise.resolve(this.run()).then(ok, bad);
  }
}
