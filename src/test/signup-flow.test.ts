/** registerInvitedAccount must give an invited user their role and profile, or the private desk refuses them. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeDb } from './fake-supabase';

vi.mock('@tanstack/react-start', () => ({
  createServerFn: () => {
    let schema: { parse: (x: unknown) => unknown } | null = null;
    const b: Record<string, unknown> = {};
    b['middleware'] = () => b;
    b['inputValidator'] = (s: { parse: (x: unknown) => unknown }) => { schema = s; return b; };
    b['handler'] = (fn: (a: { data: unknown }) => unknown) => async (a: { data: unknown }) => fn({ ...a, data: schema ? schema.parse(a.data) : a.data });
    return b;
  },
}));
vi.mock('@tanstack/react-start/server', () => ({ getRequest: () => new Request('https://desk.test/auth') }));
vi.mock('@/integrations/supabase/auth-middleware', () => ({ requireSupabaseAuth: {} }));
vi.mock('@/integrations/supabase/client.server', () => ({ get supabaseAdmin() { return (globalThis as unknown as { __admin: unknown }).__admin; } }));
const signUp = vi.fn();
vi.mock('@supabase/supabase-js', () => ({ createClient: () => ({ auth: { signUp } }) }));

const { registerInvitedAccount } = await import('@/lib/auth.functions');
let db: FakeDb;
const reg = (email: string) => (registerInvitedAccount as unknown as (a: { data: unknown }) => Promise<{ ok: boolean; error: string | null }>)({ data: { email, password: 'long-enough-1', display_name: 'Sam Tester', language: 'en', origin: 'https://desk.test' } });

beforeEach(() => {
  db = new FakeDb();
  (globalThis as unknown as { __admin: unknown }).__admin = db.client('service');
  db.tables['allowed_emails'] = [{ email: 'rev@test.invalid', role: 'reviewer', revoked: false }, { email: 'gone@test.invalid', role: 'analyst', revoked: true }];
  process.env['SUPABASE_URL'] = 'https://x.test'; process.env['SUPABASE_PUBLISHABLE_KEY'] = 'pk';
  process.env['OWNER_EMAIL'] = 'boss@test.invalid';
  signUp.mockReset();
});

describe('invited sign-up', () => {
  it('gives an invited user their role and a profile', async () => {
    signUp.mockResolvedValue({ data: { user: { id: 'u-1', identities: [{}] } }, error: null });
    expect(await reg('Rev@Test.invalid')).toEqual({ ok: true, error: null });
    expect(db.t('user_roles')).toEqual([{ user_id: 'u-1', role: 'reviewer' }]);
    expect(db.t('profiles')).toEqual([{ id: 'u-1', display_name: 'Sam Tester', language: 'en' }]);
  });
  it('makes the OWNER_EMAIL account the owner', async () => {
    signUp.mockResolvedValue({ data: { user: { id: 'u-0', identities: [{}] } }, error: null });
    await reg('boss@test.invalid');
    expect(db.t('user_roles')).toEqual([{ user_id: 'u-0', role: 'owner' }]);
  });
  it('refuses uninvited and revoked emails without creating an account', async () => {
    expect(await reg('nobody@test.invalid')).toEqual({ ok: false, error: 'inviteRequired' });
    expect(await reg('gone@test.invalid')).toEqual({ ok: false, error: 'inviteRequired' });
    expect(signUp).not.toHaveBeenCalled();
    expect(db.t('user_roles')).toHaveLength(0);
  });
  it('never changes an existing role when the email signs up again', async () => {
    db.tables['user_roles'] = [{ user_id: 'u-1', role: 'owner' }];
    signUp.mockResolvedValue({ data: { user: { id: 'u-1', identities: [{}] } }, error: null });
    await reg('rev@test.invalid');
    expect(db.t('user_roles')).toEqual([{ user_id: 'u-1', role: 'owner' }]);
    signUp.mockResolvedValue({ data: { user: { id: 'u-1', identities: [] } }, error: null });
    await reg('rev@test.invalid');
    expect(db.t('profiles')).toHaveLength(1);
  });
});
