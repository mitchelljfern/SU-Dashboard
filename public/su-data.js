// Data layer: auth + load + write-back against Supabase.
//
// The UI was written against one nested object held in memory and mutated
// wholesale (see `set(fn)` in index.html). Rather than rewrite every call site,
// this layer keeps that contract: `load()` hands back that exact shape, and
// `sync(prev, next)` diffs two versions of it and issues the minimal set of
// row writes. The UI stays untouched; only persistence changes.
(() => {
  'use strict';

  // Collections stored as id / client_id / ts / data(jsonb).
  const TABLES = ['todos', 'work', 'requests', 'updates', 'messages', 'files', 'invoices', 'log', 'strategy',
    // Outbound pipeline. Team-only in Postgres, so a client load gets three
    // empty lists back. lead_emails is written by the nightly outreach run and
    // only ever read here.
    'leads', 'lead_notes', 'lead_emails',
    // Newsletter and other list contacts. Team-only, so a client load gets an
    // empty list. Outreach leads are never copied in: see migration 046.
    'mailing_contacts',
    // Metricool snapshots for the team Content Map. Team-only in Postgres, so a
    // client load gets an empty list. Written by the daily social agent.
    'content_stats',
    // Reports: dated reads of one channel with the plan that follows. A client
    // load only gets its own published reports (migration 038).
    'report_docs',
    // AI Chatbot intake: one row per company, filled in by the client (once
    // they hold the ai_chatbot badge) and finished by the team (migration 040).
    'chatbot_intake'];

  // How each collection is ordered when loaded, to match what the UI expects.
  // Messages read as a chat thread (oldest first); everything else is a feed.
  const ORDER = { messages: 'asc', lead_notes: 'asc' };

  // `clients` has real columns rather than a jsonb body, so it maps by hand.
  const CLIENT_COLS = {
    name: 'name', domain: 'domain', service: 'service', plan: 'plan',
    price: 'price', hoursUsed: 'hours_used', hoursTotal: 'hours_total',
    pulse: 'pulse', pulseMonth: 'pulse_month', businesses: 'businesses',
    billingPortalUrl: 'billing_portal_url', billingCycle: 'billing_cycle',
    billingType: 'billing_type', hourlyRate: 'hourly_rate', color: 'color',
    // The client's brand kit. One jsonb body, always written whole; the
    // database decides what a client is allowed to change in it.
    brand: 'brand',
    // Add-ons a client has bought beyond the plan, e.g. ['ai_chatbot'].
    // Team-only to change; the database pins it on a client's own update.
    badges: 'badges',
    // Where the client stands: active | stalled | inactive. Team-only.
    status: 'status',
    // The team member who manages the account (profile id, or null). A sales
    // person only sees the clients they manage (migration 047).
    managerId: 'manager_id'
  };

  // Per-reader marker for message threads. Composite key, so the app-side id
  // is synthesised from both halves.
  const READ_COLS = { profileId: 'profile_id', clientId: 'client_id', lastReadTs: 'last_read_ts' };

  // Hours worked for a client, billed monthly for 'hourly' clients.
  const TIME_COLS = {
    clientId: 'client_id', profileId: 'profile_id', entryDate: 'entry_date',
    hours: 'hours', description: 'description', billable: 'billable'
  };

  // Staff directory, used for assigning work and for the payments ledger.
  // Pay rates deliberately live in their own table — see RATE_COLS.
  const TEAM_COLS = {
    name: 'name', email: 'email', isAdmin: 'is_admin',
    isAccountant: 'is_accountant', active: 'active', isAgent: 'is_agent',
    // Sales people get the short Sales dashboard (migration 047).
    isSales: 'is_sales'
  };

  // Everyone with a login, team and client alike, for the member lists.
  const PEOPLE_COLS = {
    name: 'name', email: 'email', role: 'role', clientId: 'client_id',
    isAdmin: 'is_admin', isAccountant: 'is_accountant', active: 'active',
    isAgent: 'is_agent', isSales: 'is_sales',
    // A portal member's companies inside their organization. Empty means the
    // whole organization; the database enforces it (migration 036).
    businessIds: 'business_ids'
  };

  // Rates are admin-only, so they are a separate table with their own policy;
  // a member's load returns just their own row.
  const RATE_COLS = { hourlyRate: 'hourly_rate', payType: 'pay_type' };

  // `amount` is a generated column — readable, never writable.
  // `minutes` is authoritative for hours submissions, so 2h59m stays exact.
  const PAY_COLS = {
    profileId: 'profile_id', kind: 'kind', periodStart: 'period_start',
    periodEnd: 'period_end', payDate: 'pay_date', minutes: 'minutes',
    rate: 'rate', flatAmount: 'flat_amount', adjustment: 'adjustment',
    breakdown: 'breakdown', status: 'status', paidAt: 'paid_at',
    approvedBy: 'approved_by', approvedAt: 'approved_at', note: 'note',
    changeRequested: 'change_requested', changeNote: 'change_note',
    // What actually went out: amount, recipient and processor reference.
    paidAmount: 'paid_amount', paidTo: 'paid_to', paymentRef: 'payment_ref'
  };

  const NUMERIC_COLS = new Set([
    'price', 'hours_used', 'hours_total', 'hourly_rate',
    'rate', 'adjustment', 'amount', 'flat_amount', 'minutes',
    'hours'   // still used by time_entries, even though pay is in minutes
  ]);

  // Generic column mapper for the tables that are not jsonb-bodied.
  function mapFromRow(row, cols, extra) {
    const o = { id: row.id };
    for (const [appKey, col] of Object.entries(cols)) {
      let v = row[col];
      if (NUMERIC_COLS.has(col) && v !== null && v !== undefined) v = Number(v);
      if (v !== null && v !== undefined) o[appKey] = v;
    }
    for (const col of (extra || [])) {
      if (row[col] !== undefined && row[col] !== null) {
        o[col.replace(/_(\w)/g, (_, c) => c.toUpperCase())] =
          NUMERIC_COLS.has(col) ? Number(row[col]) : row[col];
      }
    }
    return o;
  }

  function mapToRow(item, cols) {
    const r = { id: item.id };
    for (const [appKey, col] of Object.entries(cols)) {
      if (item[appKey] !== undefined) r[col] = item[appKey];
    }
    return r;
  }

  let sb = null;
  let profile = null;

  function client() {
    if (!sb) {
      const cfg = window.SU_CONFIG || {};
      sb = window.supabase.createClient(cfg.url, cfg.key, {
        auth: { persistSession: true, autoRefreshToken: true }
      });
    }
    return sb;
  }

  // ---------- row <-> app-object mapping ----------

  // A row becomes the flat object the UI already knows: id/clientId/ts plus
  // whatever was in `data`. clientId is '' (not null) for internal rows,
  // because that is what the existing UI compares against.
  const fromRow = r => Object.assign({ id: r.id, clientId: r.client_id || '', ts: Number(r.ts) }, r.data || {});

  // Commission rows carry the rep they belong to in a real column, so RLS can
  // scope them without reading the jsonb.
  const commFromRow = r => Object.assign({ id: r.id, repId: r.rep_id || '', ts: Number(r.ts) }, r.data || {});
  const commToRow = item => {
    const { id, repId, ts, ...rest } = item;
    return { id, rep_id: repId, ts: Number(ts) || Date.now(), data: rest };
  };
  const toRow = item => {
    const { id, clientId, ts, ...rest } = item;
    return {
      id,
      client_id: clientId ? clientId : null,
      ts: Number(ts) || Date.now(),
      data: rest
    };
  };

  const clientFromRow = r => {
    const o = mapFromRow(r, CLIENT_COLS);
    if (!Array.isArray(o.pulse)) o.pulse = [];
    if (!Array.isArray(o.businesses)) o.businesses = [];
    if (!o.brand || typeof o.brand !== 'object') o.brand = {};
    if (!Array.isArray(o.badges)) o.badges = [];
    if (['active', 'stalled', 'inactive'].indexOf(o.status) < 0) o.status = 'active';
    ['logos', 'photos', 'palette'].forEach(k => {
      if (!Array.isArray(o.brand[k])) o.brand[k] = [];
    });
    return o;
  };
  const clientToRow = c => mapToRow(c, CLIENT_COLS);

  const teamFromRow = r => mapFromRow(r, TEAM_COLS);
  const teamToRow   = t => mapToRow(t, TEAM_COLS);

  const readFromRow = r => ({
    id: r.profile_id + ':' + r.client_id,
    profileId: r.profile_id, clientId: r.client_id,
    lastReadTs: Number(r.last_read_ts || 0)
  });
  const readToRow = r => ({
    profile_id: r.profileId, client_id: r.clientId,
    last_read_ts: Number(r.lastReadTs) || 0
  });

  const timeFromRow = r => mapFromRow(r, TIME_COLS);
  const timeToRow   = t => mapToRow(t, TIME_COLS);

  // amount is generated in Postgres; carry it for display, drop it on write.
  const payFromRow = r => {
    const o = mapFromRow(r, PAY_COLS);
    o.amount = Number(r.amount || 0);
    o.paidAmount = r.paid_amount == null ? null : Number(r.paid_amount);
    if (!Array.isArray(o.breakdown)) o.breakdown = [];
    return o;
  };
  const payToRow = p => mapToRow(p, PAY_COLS);

  // team_rates is keyed by profile_id rather than id, so it maps by hand —
  // the generic mapper would set id from a column this table does not have.
  const rateFromRow = r => ({
    id: r.profile_id, profileId: r.profile_id,
    hourlyRate: Number(r.hourly_rate || 0),
    payType: r.pay_type || 'hourly'
  });
  const rateToRow = r => ({
    profile_id: r.profileId || r.id,
    hourly_rate: r.hourlyRate,
    pay_type: r.payType || 'hourly'
  });

  // ---------- auth ----------

  async function loadProfile() {
    const { data: { user } } = await client().auth.getUser();
    if (!user) { profile = null; return null; }
    // Select every column: is_admin and is_accountant decide who can approve
    // pay, edit rates and see client invoices. Naming columns here once meant
    // those flags silently arrived undefined, which reads as "not an admin".
    const { data, error } = await client()
      .from('profiles').select('*').eq('id', user.id).single();
    if (error) throw error;
    profile = { ...data, email: data.email || user.email };
    return profile;
  }

  async function signIn(email, password) {
    const { error } = await client().auth.signInWithPassword({
      email: String(email || '').trim().toLowerCase(),
      password: password || ''
    });
    if (error) throw error;
    return loadProfile();
  }

  async function signOut() {
    await client().auth.signOut();
    profile = null;
  }

  async function currentSession() {
    const { data: { session } } = await client().auth.getSession();
    return session;
  }

  // ---------- load ----------

  async function load() {
    const db = client();
    const jobs = [
      db.from('clients').select('*').order('created_at', { ascending: true }),
      db.from('reports').select('*'),
      // Staff directory. A client user only ever gets their own row back, so
      // this is naturally empty for them.
      db.from('profiles').select('*').eq('role', 'team').order('name', { ascending: true }),
      // Payroll. RLS decides scope: finance sees everyone, a member sees only
      // their own rows, clients see none.
      db.from('team_payments').select('*').order('pay_date', { ascending: false }),
      // Hours worked. Staff see every client's; a client sees only its own.
      db.from('time_entries').select('*').order('entry_date', { ascending: false }),
      // Pay rates. Admin gets everyone, a member gets only their own row.
      db.from('team_rates').select('*'),
      // Everyone who can sign in, so both sides can list portal members.
      db.from('profiles').select('*'),
      // This reader's own message markers.
      db.from('message_reads').select('*'),
      // Previews on their way onto a content card, and the ones that failed.
      // Team-only; a client gets an empty list. Never written back from here:
      // rows are created with queueMediaUrl and finished by the edge function.
      db.from('content_media_jobs').select('*').order('created_at', { ascending: false }).limit(200)
    ];
    for (const t of TABLES) {
      jobs.push(db.from(t).select('*').order('ts', { ascending: ORDER[t] === 'asc' }));
    }

    const results = await Promise.all(jobs);
    for (const r of results) if (r.error) throw r.error;

    const data = {};
    data.clients = results[0].data.map(clientFromRow);
    // Our own test account ("Social Upgrades Test") always sits at the end of
    // every client list so it never gets mistaken for a real client. The sort
    // is stable, so everyone else keeps their created order.
    const isOwnTest = c => /^social upgrades\b.*\btest\b/i.test(c.name || '');
    data.clients.sort((a, b) => Number(isOwnTest(a)) - Number(isOwnTest(b)));
    data.reports = {};
    for (const r of results[1].data) data.reports[r.client_id] = r.data;
    data.team = results[2].data.map(teamFromRow);
    data.payments = results[3].data.map(payFromRow);
    data.time = results[4].data.map(timeFromRow);
    data.rates = results[5].data.map(rateFromRow);
    data.people = results[6].data.map(r => mapFromRow(r, PEOPLE_COLS));
    data.reads = results[7].data.map(readFromRow);
    data.mediaJobs = results[8].data.map(r => ({
      id: r.id, itemId: r.item_id, sourceUrl: r.source_url, alt: r.alt || '',
      requestedBy: r.requested_by || '', status: r.status, storedUrl: r.stored_url || '',
      error: r.error || '', createdAt: r.created_at, doneAt: r.done_at
    }));
    TABLES.forEach((t, i) => { data[t] = results[i + 9].data.map(fromRow); });

    // Team chats (migration 043). Loaded apart from the rest and allowed to
    // fail: until the migration is in, the table is not there, and a missing
    // chat list must not take the whole dashboard down with it. A client gets
    // an empty list either way.
    try {
      const chats = await db.from('team_chats').select('*').order('ts', { ascending: true });
      data.team_chats = chats.error ? [] : chats.data.map(fromRow);
      data.chatsReady = !chats.error;
    } catch (e) { data.team_chats = []; data.chatsReady = false; }

    // Website leads: enquiries from a client's own site, written by the
    // site-lead-intake edge function. Kept out of TABLES on purpose. A client
    // may read and update its own rows but never insert one, and sync() writes
    // with upsert, which Postgres treats as an insert first. So this list is
    // only ever read here and changed through updateSiteLead below. Allowed to
    // fail for the same reason as team chats: a missing list must not take the
    // dashboard down. Not to be confused with `leads`, our own outbound list.
    try {
      const sl = await db.from('site_leads').select('*').order('ts', { ascending: false });
      data.site_leads = sl.error ? [] : sl.data.map(fromRow);
    } catch (e) { data.site_leads = []; }

    // Sales commission history. RLS decides scope: an admin gets every row, a
    // sales person only their own, everyone else none. Allowed to fail so a
    // missing table never takes the dashboard down.
    try {
      const cm = await db.from('commissions').select('*').order('ts', { ascending: false });
      data.commissions = cm.error ? [] : cm.data.map(commFromRow);
    } catch (e) { data.commissions = []; }

    // Every client needs a report block so the portal's Reports tab can render.
    for (const c of data.clients) {
      if (!data.reports[c.id]) data.reports[c.id] = { stats: [], note: '' };
    }
    return data;
  }

  // ---------- diff + write ----------

  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  // Compare two versions of one collection and return what changed. Rows are
  // matched by id, so reordering alone costs nothing.
  function diffList(prev, next) {
    const prevById = new Map((prev || []).map(x => [x.id, x]));
    const nextIds = new Set((next || []).map(x => x.id));
    const upserts = (next || []).filter(n => {
      const p = prevById.get(n.id);
      return !p || !same(p, n);
    });
    const deletes = (prev || []).filter(p => !nextIds.has(p.id)).map(p => p.id);
    return { upserts, deletes };
  }

  // Writes are queued so two quick edits cannot interleave into a lost update.
  let queue = Promise.resolve();

  function sync(prev, next) {
    queue = queue.then(() => run(prev, next)).catch(err => {
      console.error('[su-data] sync failed', err);
      throw err;
    });
    return queue;
  }

  async function run(prev, next) {
    const db = client();
    const ops = [];

    // clients
    {
      const { upserts, deletes } = diffList(prev.clients, next.clients);
      if (upserts.length) ops.push(db.from('clients').upsert(upserts.map(clientToRow)));
      if (deletes.length) ops.push(db.from('clients').delete().in('id', deletes));
    }

    // staff directory (admin-only writes; RLS rejects anyone else)
    {
      const { upserts } = diffList(prev.team, next.team);
      if (upserts.length) ops.push(db.from('profiles').upsert(upserts.map(teamToRow)));
      // profiles are never deleted from the UI — deactivate instead
    }

    // payroll
    {
      const { upserts, deletes } = diffList(prev.payments, next.payments);
      if (upserts.length) ops.push(db.from('team_payments').upsert(upserts.map(payToRow)));
      if (deletes.length) ops.push(db.from('team_payments').delete().in('id', deletes));
    }

    // logged hours
    {
      const { upserts, deletes } = diffList(prev.time, next.time);
      if (upserts.length) ops.push(db.from('time_entries').upsert(upserts.map(timeToRow)));
      if (deletes.length) ops.push(db.from('time_entries').delete().in('id', deletes));
    }

    // team chats (admin-only writes; RLS rejects anyone else)
    if (next.chatsReady) {
      const { upserts, deletes } = diffList(prev.team_chats || [], next.team_chats || []);
      if (upserts.length) ops.push(db.from('team_chats').upsert(upserts.map(toRow)));
      if (deletes.length) ops.push(db.from('team_chats').delete().in('id', deletes));
    }

    // message read markers
    {
      const { upserts } = diffList(prev.reads, next.reads);
      if (upserts.length) {
        ops.push(db.from('message_reads')
          .upsert(upserts.map(readToRow), { onConflict: 'profile_id,client_id' }));
      }
    }

    // pay rates (admin-only writes; RLS rejects anyone else)
    {
      const { upserts } = diffList(prev.rates, next.rates);
      if (upserts.length) {
        ops.push(db.from('team_rates').upsert(upserts.map(rateToRow), { onConflict: 'profile_id' }));
      }
    }

    // commission history (admin-only writes; RLS rejects anyone else)
    {
      const { upserts, deletes } = diffList(prev.commissions, next.commissions);
      if (upserts.length) ops.push(db.from('commissions').upsert(upserts.map(commToRow)));
      if (deletes.length) ops.push(db.from('commissions').delete().in('id', deletes));
    }

    // jsonb-bodied collections
    for (const t of TABLES) {
      const { upserts, deletes } = diffList(prev[t], next[t]);
      if (upserts.length) ops.push(db.from(t).upsert(upserts.map(toRow)));
      if (deletes.length) ops.push(db.from(t).delete().in('id', deletes));
    }

    // reports: an object keyed by client id, not a list
    {
      const prevR = prev.reports || {}, nextR = next.reports || {};
      const changed = Object.keys(nextR).filter(k => !same(prevR[k], nextR[k]));
      if (changed.length) {
        ops.push(db.from('reports').upsert(changed.map(k => ({ client_id: k, data: nextR[k] }))));
      }
    }

    if (!ops.length) return { ok: true, writes: 0 };

    const settled = await Promise.all(ops);
    const failed = settled.filter(r => r && r.error);
    if (failed.length) throw failed[0].error;
    return { ok: true, writes: ops.length };
  }

  // ---------- live refresh ----------
  // The app used to pick up other people's changes only when the tab regained
  // focus, so a message sent while both windows were open never arrived. This
  // is the cheap half of a poll: two indexed lookups for the newest row this
  // reader can see. `log` gets an entry for essentially every action, so
  // between it and `messages` it stands in for "something happened". A full
  // load() only runs when this number actually moves.
  async function latestTs() {
    const db = client();
    const [m, l, w] = await Promise.all([
      db.from('messages').select('ts').order('ts', { ascending: false }).limit(1),
      db.from('log').select('ts').order('ts', { ascending: false }).limit(1),
      // A new website lead writes nothing to the log, so it is watched directly.
      db.from('site_leads').select('ts').order('ts', { ascending: false }).limit(1)
    ]);
    if (m.error) throw m.error;
    if (l.error) throw l.error;
    const pick = r => (r && !r.error && r.data && r.data[0] ? Number(r.data[0].ts) : 0);
    return Math.max(pick(m), pick(l), pick(w));
  }

  // ---------- website leads ----------
  // The only two things the dashboard changes on a website lead are its status
  // and its note. The row is read again first and only those keys are merged,
  // so a lead the intake function touched in the meantime keeps everything
  // else. An empty value removes the key, matching how intake leaves blanks out.
  async function updateSiteLead(id, patch) {
    const db = client();
    const cur = await db.from('site_leads').select('data').eq('id', id).single();
    if (cur.error) throw cur.error;
    const next = Object.assign({}, cur.data.data || {});
    Object.keys(patch || {}).forEach(k => {
      const v = patch[k];
      if (v === '' || v === null || v === undefined) delete next[k];
      else next[k] = v;
    });
    const res = await db.from('site_leads').update({ data: next }).eq('id', id).select('id');
    if (res.error) throw res.error;
    if (!res.data || !res.data.length) throw new Error('That lead could not be updated from this account.');
    return next;
  }

  // ---------- activity log ----------
  // Team > Activity Log pages through public.log on the server rather than
  // relying on load(), which stops at the newest 1,000 rows (the Leads Agent
  // alone writes hundreds a day). Read-only, so it works in preview too.
  async function fetchLog(opts) {
    const o = opts || {};
    let q = client().from('log').select('*').order('ts', { ascending: false }).limit(o.limit || 300);
    if (o.since) q = q.gte('ts', o.since);
    if (o.before) q = q.lt('ts', o.before);
    if (o.by) q = q.eq('data->>by', o.by);
    if (o.agent) q = q.eq('data->>agent', o.agent);
    if (o.clientId) q = q.eq('client_id', o.clientId);
    if (o.loud) q = q.or('data->>quiet.is.null,data->>quiet.neq.true');
    const { data, error } = await q;
    if (error) throw error;
    return data.map(fromRow);
  }
  // Per-author totals and every agent's latest run (migration 042).
  async function activitySummary(sinceMs) {
    const { data, error } = await client().rpc('activity_summary', { since_ms: Math.floor(sinceMs || 0) });
    if (error) throw error;
    return data || [];
  }

  // ---------- attachments ----------
  // Files live in a private bucket, one folder per tenant, and the item only
  // ever stores the object path. URLs are signed on demand and expire, so a
  // link copied out of the portal is not a way around row-level security.

  const BUCKET = 'attachments';
  const MAX_BYTES = 50 * 1024 * 1024;
  const SIGN_SECONDS = 3600;

  // The display name is kept on the item; the object key is opaque. Spaces,
  // slashes and non-ascii all travel badly through storage paths, and a
  // predictable key would let one upload silently overwrite another.
  function objectKey(name) {
    const raw = String(name || '');
    const dot = raw.lastIndexOf('.');
    const ext = dot > 0
      ? raw.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8)
      : '';
    const id = (window.crypto && window.crypto.randomUUID)
      ? window.crypto.randomUUID()
      : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
    return ext ? id + '.' + ext : id;
  }

  // Returns the record the UI stores on the item's `files` array.
  async function uploadAttachment(file, where) {
    const w = where || {};
    if (!file) throw new Error('No file was selected.');
    if (file.size > MAX_BYTES) {
      throw new Error('"' + file.name + '" is larger than the 50 MB limit.');
    }
    const path = [w.clientId || '_internal', w.kind || 'item', w.itemId || 'misc']
      .join('/') + '/' + objectKey(file.name);
    const { error } = await client().storage.from(BUCKET).upload(path, file, {
      contentType: file.type || 'application/octet-stream',
      upsert: false
    });
    if (error) throw error;
    return {
      id: path,
      name: file.name,
      path,
      size: file.size,
      mime: file.type || '',
      ts: Date.now(),
      by: (profile && (profile.name || profile.email)) || ''
    };
  }

  // Brand files are their own bucket: they are public (a logo is shown on a
  // portal), small, and scoped to one client by the first path segment, which
  // is what the storage policy checks. Attachments are none of those things.
  const BRAND_BUCKET = 'brand-assets';
  const MAX_BRAND_BYTES = 2 * 1024 * 1024;      // the bucket enforces this too
  const BRAND_MIME = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp', 'image/gif'];

  async function uploadBrandAsset(file, clientId) {
    if (!file) throw new Error('No file was selected.');
    if (!clientId) throw new Error('A brand file needs a client to belong to.');
    if (BRAND_MIME.indexOf(file.type) < 0) {
      throw new Error('"' + file.name + '" is not an image we can use. Try PNG, JPG, SVG, WEBP or GIF.');
    }
    if (file.size > MAX_BRAND_BYTES) {
      throw new Error('"' + file.name + '" is ' + (file.size / 1048576).toFixed(1) +
        ' MB. Brand files stop at 2 MB, so export it smaller and try again.');
    }
    const path = clientId + '/' + objectKey(file.name);
    const { error } = await client().storage.from(BRAND_BUCKET)
      .upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw error;
    const { data } = client().storage.from(BRAND_BUCKET).getPublicUrl(path);
    return {
      url: data.publicUrl,
      name: file.name.replace(/\.[^.]+$/, ''),
      ext: (file.name.split('.').pop() || '').toUpperCase().slice(0, 4)
    };
  }

  // Removing a logo from a kit should not leave the file behind. A URL that is
  // not one of our uploads (an asset shipped with the app) has nothing to drop.
  async function deleteBrandAsset(url) {
    const marker = '/storage/v1/object/public/' + BRAND_BUCKET + '/';
    const at = String(url || '').indexOf(marker);
    if (at < 0) return;
    const path = decodeURIComponent(String(url).slice(at + marker.length));
    const { error } = await client().storage.from(BRAND_BUCKET).remove([path]);
    if (error) console.warn('[su-data] could not remove brand file', error);
  }

  async function signedUrl(path) {
    if (!path) throw new Error('That attachment has no stored file.');
    const { data, error } = await client().storage.from(BUCKET)
      .createSignedUrl(path, SIGN_SECONDS);
    if (error) throw error;
    return data.signedUrl;
  }

  // Removing is team-only in the database as well as in the UI: a client's
  // storage policies grant select and insert, never delete.
  async function deleteAttachment(path) {
    if (!path) return;
    const { error } = await client().storage.from(BUCKET).remove([path]);
    if (error) throw error;
  }

  // ---------- content previews ----------
  // The big images on the Content Map. They live in a public bucket because
  // the agents that make most of them cannot sign URLs, and nothing private
  // ever goes on a content card. Two ways in: a file from the browser, or a
  // URL handed to a job row that the content-media-ingest function fetches.
  const CONTENT_BUCKET = 'content-media';
  const MAX_CONTENT_BYTES = 25 * 1024 * 1024;

  async function uploadContentMedia(file, where) {
    const w = where || {};
    if (!file) throw new Error('No file was selected.');
    const isImage = /^image\//.test(file.type || ''), isVideo = /^video\//.test(file.type || '');
    if (!isImage && !isVideo) throw new Error('"' + file.name + '" is not an image or video.');
    if (file.size > MAX_CONTENT_BYTES) throw new Error('"' + file.name + '" is over the 25 MB limit.');
    const path = [w.clientId || '_internal', w.itemId || 'misc'].join('/') + '/' + objectKey(file.name);
    const { error } = await client().storage.from(CONTENT_BUCKET)
      .upload(path, file, { contentType: file.type, upsert: false, cacheControl: '31536000' });
    if (error) throw error;
    const { data } = client().storage.from(CONTENT_BUCKET).getPublicUrl(path);
    return {
      id: (window.crypto && window.crypto.randomUUID) ? window.crypto.randomUUID() : objectKey(''),
      url: data.publicUrl, path, type: isVideo ? 'video' : 'image', mime: file.type,
      size: file.size, alt: file.name.replace(/\.[^.]+$/, ''), ts: Date.now(),
      by: (profile && profile.id) || ''
    };
  }

  // Only our own uploads have a path to remove; a URL that came from
  // elsewhere is just dropped from the card.
  async function deleteContentMedia(path) {
    if (!path) return;
    const { error } = await client().storage.from(CONTENT_BUCKET).remove([path]);
    if (error) console.warn('[su-data] could not remove content media', error);
  }

  // Queue a fetch. The insert fires the trigger that calls the edge function;
  // the result lands on the card's media[] and in content_media_jobs, and the
  // poll picks both up.
  async function queueMediaUrl(itemId, url, alt) {
    const { data, error } = await client().from('content_media_jobs')
      .insert({ item_id: itemId, source_url: url, alt: alt || '', requested_by: (profile && profile.id) || null })
      .select('*').single();
    if (error) throw error;
    return data;
  }

  async function dismissMediaJob(jobId) {
    const { error } = await client().from('content_media_jobs').delete().eq('id', jobId);
    if (error) throw error;
  }

  // Resolves once every write queued so far has landed. A row that refers to
  // one the UI just created (a media job naming a brand-new card) waits on it.
  function whenIdle() { return queue.catch(() => {}); }

  async function retryMediaJob(jobId) {
    const { error } = await client().rpc('content_media_job_retry', { p_job: jobId });
    if (error) throw error;
  }

  // The same signed URL, asking storage for Content-Disposition: attachment —
  // which is what actually makes the browser save the file rather than
  // navigate to it. Kept as a plain string op so a download can be started
  // from inside the click that asked for it, using a URL signed earlier.
  function downloadUrl(url, filename) {
    return url + (url.indexOf('?') >= 0 ? '&' : '?')
      + 'download=' + encodeURIComponent(filename || '');
  }

  // ---------- admin actions ----------
  // Creating a login needs privileges the browser must not hold, so these are
  // thin calls onto SECURITY DEFINER functions that re-check is_admin() in the
  // database. A non-admin gets a permission error from Postgres, not from here.

  // Where an invitation link lands. The person arrives with a recovery token
  // in the URL, sets a password, and carries on into the app.
  //
  // Deliberately not window.location.origin. Invitations are sent by whoever
  // is signed in as an admin, and an admin working against a local copy was
  // minting links that read redirect_to=http://localhost:3000 — dead on
  // arrival for the person who received the mail. The configured site is the
  // one address that is right for every recipient. A deploy preview still
  // redirects to itself, since only the real thing is ever pinned here.
  const inviteRedirect = () => {
    const cfg = window.SU_CONFIG || {};
    const here = window.location.origin;
    const local = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|$)/i.test(here)
      || window.location.protocol === 'file:';
    const site = String(cfg.site || '').replace(/\/+$/, '');
    return (local && site ? site : here) + '/';
  };

  // Sends the "set your password" mail. Also what Forgot password calls —
  // it is the same link either way, which is why one function serves both.
  async function sendPasswordLink(email) {
    const { error } = await client().auth.resetPasswordForEmail(
      String(email || '').trim().toLowerCase(),
      { redirectTo: inviteRedirect() }
    );
    if (error) throw error;
  }

  // The account is created with a random password nobody ever sees, then the
  // invitation goes out. The two steps are reported separately: an account
  // that exists but whose mail bounced is a different problem from one that
  // was never created, and telling them apart is the difference between
  // "try again" and "check the address".
  // Mail providers refuse a sender they do not recognise, and the raw SMTP
  // reply is the one piece of information that actually explains it.
  function mailAdvice(err) {
    const raw = String((err && err.message) || err || '');
    if (/rate limit/i.test(raw)) {
      return 'the hourly limit on auth emails was reached. Raise it under '
        + 'Auth \u2192 Rate Limits, or wait';
    }
    if (/not verified|domain/i.test(raw)) {
      return 'the mail provider rejected the sender address. Check that the '
        + 'domain in your Supabase sender email is verified with your provider, '
        + 'in the same account the API key came from';
    }
    // GoTrue reports every provider failure as the same generic line; the real
    // reason \u2014 a 550, a bad key, an unverified domain \u2014 only reaches the
    // project's auth logs. Say where to look rather than repeat a sentence
    // that carries nothing.
    if (/error sending/i.test(raw)) {
      return 'the mail provider refused it. The reason is in Supabase '
        + '\u2192 Logs \u2192 Auth against this request; the usual one is a sender '
        + 'domain that is not verified with the provider, in the same account '
        + 'the API key came from';
    }
    return raw;
  }

  // `before` runs after the account exists and before the invitation goes
  // out, so anything that narrows what the new login can see (its companies)
  // is in place before anyone can sign in with it.
  async function inviteUser(rpc, params, before) {
    const { data: uid, error } = await client().rpc(rpc, params);
    if (error) throw error;
    if (before) await before(uid);
    try {
      await sendPasswordLink(params.p_email);
    } catch (mailErr) {
      const e = new Error('The account was created, but the invitation email '
        + 'could not be sent \u2014 ' + mailAdvice(mailErr)
        + '. Fix that, then use Resend invite on their row.');
      e.accountCreated = true;
      throw e;
    }
  }

  async function createClientLogin(clientId, email, name, businessIds) {
    const ids = (businessIds || []).filter(Boolean);
    await inviteUser('admin_create_client_login', {
      p_client_id: clientId,
      p_email: String(email || '').trim().toLowerCase(),
      p_password: null,
      p_name: name || ''
    }, ids.length ? (uid => setMemberCompanies(uid, ids)) : null);
  }

  // Which companies a portal member sees. [] makes them organization-wide.
  async function setMemberCompanies(userId, businessIds) {
    const { error } = await client().rpc('set_member_companies', {
      p_user: userId, p_business_ids: (businessIds || []).filter(Boolean)
    });
    if (error) throw error;
  }

  async function createTeamMember(email, name, rate, isAccountant, isSales) {
    const args = {
      p_email: String(email || '').trim().toLowerCase(),
      p_password: null,
      p_name: name || '',
      p_rate: Number(rate) || 20,
      p_is_accountant: !!isAccountant
    };
    if (isSales) args.p_is_sales = true;
    await inviteUser('admin_create_team_member', args);
  }

  async function invitePortalMember(email, name, businessIds) {
    await inviteUser('client_invite_member', {
      p_email: String(email || '').trim().toLowerCase(),
      p_password: null,
      p_name: name || '',
      p_business_ids: (businessIds || []).filter(Boolean)
    });
  }

  // Used by the set-a-password screen the invitation link lands on.
  async function setPassword(password) {
    const { error } = await client().auth.updateUser({ password });
    if (error) throw error;
  }

  async function deleteUser(userId) {
    const { error } = await client().rpc('admin_delete_user', { p_user: userId });
    if (error) throw error;
  }

  // A super admin previewing the team view as another member sees a read-only
  // dashboard. Every write below refuses while the preview is on, so nothing
  // can be saved under the admin's account while they are looking through
  // somebody else's eyes.
  let readOnly = false;
  const guard = fn => async function () {
    if (readOnly) throw new Error('Preview is read-only. Exit the preview to make changes.');
    return fn.apply(this, arguments);
  };
  const g = {};
  [['sync', sync], ['uploadAttachment', uploadAttachment], ['deleteAttachment', deleteAttachment],
   ['uploadBrandAsset', uploadBrandAsset], ['deleteBrandAsset', deleteBrandAsset],
   ['uploadContentMedia', uploadContentMedia], ['deleteContentMedia', deleteContentMedia],
   ['queueMediaUrl', queueMediaUrl], ['retryMediaJob', retryMediaJob], ['dismissMediaJob', dismissMediaJob],
   ['createClientLogin', createClientLogin], ['createTeamMember', createTeamMember],
   ['invitePortalMember', invitePortalMember], ['setMemberCompanies', setMemberCompanies],
   ['deleteUser', deleteUser], ['updateSiteLead', updateSiteLead]].forEach(([k, fn]) => { g[k] = guard(fn); });

  window.SUData = {
    signIn, signOut, currentSession, loadProfile, load, latestTs,
    fetchLog, activitySummary,
    ...g,
    get readOnly() { return readOnly; },
    set readOnly(v) { readOnly = !!v; },
    signedUrl, downloadUrl, MAX_BRAND_BYTES, whenIdle, MAX_CONTENT_BYTES,
    MAX_ATTACHMENT_BYTES: MAX_BYTES,
    sendPasswordLink, setPassword, mailAdvice,
    get profile() { return profile; },
    onAuthChange(cb) { client().auth.onAuthStateChange((e, s) => cb(e, s)); }
  };
})();
