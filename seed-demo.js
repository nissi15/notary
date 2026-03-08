import pg from 'pg';
const { Client } = pg;

const connectionString = 'postgresql://postgres:Supabase200675@db.emeejygttgvrdvsqpaqt.supabase.co:5432/postgres';

async function seed() {
  const client = new Client({ connectionString });
  await client.connect();

  try {
    // ─── IDs ───────────────────────────────────────────
    const userId   = '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e';
    const clerkId  = '5a61eef6-6d60-4c2d-9af2-94f4c8e70b4f';
    const email    = 'kagabo@notare.rw';
    const password = 'password123';
    const clerkEmail = 'clerk.amina@notare.rw';
    const notaryId = '11111111-1111-1111-1111-111111111111';

    // Client IDs
    const clientJean    = '22222222-2222-2222-2222-222222222221';
    const clientAline   = '22222222-2222-2222-2222-222222222222';
    const clientRwTech  = '22222222-2222-2222-2222-222222222223';
    const clientMarie   = '22222222-2222-2222-2222-222222222224';
    const clientPierre  = '22222222-2222-2222-2222-222222222225';
    const clientBK      = '22222222-2222-2222-2222-222222222226';

    // Case IDs
    const case1 = '33333333-3333-3333-3333-333333333331';
    const case2 = '33333333-3333-3333-3333-333333333332';
    const case3 = '33333333-3333-3333-3333-333333333333';
    const case4 = '33333333-3333-3333-3333-333333333334';
    const case5 = '33333333-3333-3333-3333-333333333335';
    const case6 = '33333333-3333-3333-3333-333333333336';
    const case7 = '33333333-3333-3333-3333-333333333337';

    // ─── 1. Auth user (notary owner) ───────────────────
    await client.query(`
      INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token)
      VALUES ($1, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', $2, crypt($3, gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Maître Kagabo"}', now(), now(), '', '')
      ON CONFLICT (id) DO NOTHING;
    `, [userId, email, password]);

    await client.query(`
      INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, created_at, updated_at, last_sign_in_at)
      VALUES ($1, $1, $3, $2::jsonb, 'email', now(), now(), now())
      ON CONFLICT DO NOTHING;
    `, [userId, JSON.stringify({ sub: userId, email }), email]);

    console.log('✓ Notary user created: kagabo@notare.rw / password123');

    // ─── 2. Auth user (clerk) ──────────────────────────
    await client.query(`
      INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token)
      VALUES ($1, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', $2, crypt($3, gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Amina Mukiza"}', now(), now(), '', '')
      ON CONFLICT (id) DO NOTHING;
    `, [clerkId, clerkEmail, password]);

    await client.query(`
      INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, created_at, updated_at, last_sign_in_at)
      VALUES ($1, $1, $3, $2::jsonb, 'email', now(), now(), now())
      ON CONFLICT DO NOTHING;
    `, [clerkId, JSON.stringify({ sub: clerkId, email: clerkEmail }), clerkEmail]);

    console.log('✓ Clerk user created: clerk.amina@notare.rw / password123');

    // ─── 3. Notary office ──────────────────────────────
    await client.query(`
      INSERT INTO public.notaries (id, owner_id, office_name, notary_name, license_number, type, office_address, phone, email, created_at)
      VALUES ($1, $2, 'Kagabo & Associates Notaries', 'Maître Jean-Paul Kagabo', 'NOT/KGL/2024/0847', 'public', 'KG 5 Ave, Kacyiru, Kigali', '+250788112233', 'info@kagabo-notary.rw', now())
      ON CONFLICT (id) DO UPDATE SET
        office_name = EXCLUDED.office_name,
        notary_name = EXCLUDED.notary_name,
        license_number = EXCLUDED.license_number,
        office_address = EXCLUDED.office_address;
    `, [notaryId, userId]);

    // ─── 4. Profiles ───────────────────────────────────
    await client.query(`
      INSERT INTO public.profiles (id, notary_id, full_name, role, phone, created_at, updated_at)
      VALUES ($1, $2, 'Maître Jean-Paul Kagabo', 'notary', '+250788112233', now(), now())
      ON CONFLICT (id) DO UPDATE SET
        notary_id = EXCLUDED.notary_id,
        full_name = EXCLUDED.full_name;
    `, [userId, notaryId]);

    await client.query(`
      INSERT INTO public.profiles (id, notary_id, full_name, role, phone, created_at, updated_at)
      VALUES ($1, $2, 'Amina Mukiza', 'clerk', '+250789334455', now(), now())
      ON CONFLICT (id) DO UPDATE SET
        notary_id = EXCLUDED.notary_id,
        full_name = EXCLUDED.full_name;
    `, [clerkId, notaryId]);

    console.log('✓ Notary office & profiles created');

    // ─── 5. Clients ────────────────────────────────────
    await client.query(`
      INSERT INTO public.clients (id, notary_id, full_name, client_type, email, phone, national_id, address, created_at)
      VALUES
        ($2, $1, 'Jean Baptiste Nkundabakura', 'individual', 'jb.nkundabakura@gmail.com', '+250788223344', '1198580012345678', 'KK 15 Rd, Gikondo, Kigali', now() - interval '30 days'),
        ($3, $1, 'Aline Uwimana', 'individual', 'aline.uwimana@yahoo.fr', '+250788445566', '1200180098765432', 'KN 3 St, Nyarugenge, Kigali', now() - interval '25 days'),
        ($4, $1, 'Rwanda Tech Ventures Ltd', 'company', 'legal@rwtechventures.rw', '+250789000111', '101155667', 'KG 11 Ave, Kimihurura, Kigali', now() - interval '20 days'),
        ($5, $1, 'Marie Claire Ingabire', 'individual', 'mc.ingabire@outlook.com', '+250788667788', '1199580033445566', 'KK 8 Ave, Remera, Kigali', now() - interval '15 days'),
        ($6, $1, 'Pierre Habimana', 'individual', 'p.habimana@gmail.com', '+250788990011', '1197080055667788', 'KN 67 St, Muhima, Kigali', now() - interval '10 days'),
        ($7, $1, 'BK Group PLC', 'company', 'legal@bk.rw', '+250788100200', '100998877', 'KN 4 Ave, CBD, Kigali', now() - interval '5 days')
      ON CONFLICT DO NOTHING;
    `, [notaryId, clientJean, clientAline, clientRwTech, clientMarie, clientPierre, clientBK]);

    console.log('✓ 6 clients created');

    // ─── 6. Cases (realistic mix of statuses) ──────────
    // Disable the status transition trigger temporarily for seeding
    await client.query(`ALTER TABLE public.cases DISABLE TRIGGER enforce_case_status;`);

    await client.query(`
      INSERT INTO public.cases (id, notary_id, title, status, client_id, second_party_id, service_type, reference, description, property_value, assigned_to, due_date, created_at)
      VALUES
        ($2, $1, 'Vente Terrain Gasabo - Parcelle 1247', 'signed',
         $8, $9, 'acte_de_vente', 'NOT/2026/0001',
         'Sale of residential plot in Gasabo district, UPI 1/01/10/02/1247. Buyer: Aline Uwimana. Surface: 450m².',
         45000000, $14, now() + interval '5 days',
         now() - interval '28 days'),

        ($3, $1, 'Procuration Générale - Habimana', 'documents_pending',
         $10, NULL, 'procuration', 'NOT/2026/0002',
         'General power of attorney for Pierre Habimana authorizing Marie Claire Ingabire to manage rental properties in Kigali.',
         NULL, $15, now() + interval '3 days',
         now() - interval '5 days'),

        ($4, $1, 'Constitution Société - Rwanda Tech Ventures', 'new',
         $11, NULL, 'statuts_societe', 'NOT/2026/0003',
         'Incorporation documents for Rwanda Tech Ventures Ltd. Capital: 10,000,000 RWF. Shareholders: 3.',
         10000000, $14, now() + interval '14 days',
         now() - interval '1 day'),

        ($5, $1, 'Certification Copies - Diplômes Ingabire', 'archived',
         $12, NULL, 'certification_copie', 'NOT/2026/0004',
         'Certified copies of university diplomas for use in employment application abroad.',
         NULL, $15, now() - interval '10 days',
         now() - interval '20 days'),

        ($6, $1, 'Contrat de Bail Commercial - BK Group', 'under_review',
         $13, $11, 'contrat_bail', 'NOT/2026/0005',
         'Commercial lease agreement between BK Group PLC and Rwanda Tech Ventures Ltd for office space at KG 11 Ave. Duration: 3 years.',
         2400000, $14, now() + interval '7 days',
         now() - interval '3 days'),

        ($7, $1, 'Testament - Nkundabakura', 'ready_to_sign',
         $8, NULL, 'testament', 'NOT/2026/0006',
         'Last will and testament for Jean Baptiste Nkundabakura. Covers real estate in Gasabo and Kicukiro districts.',
         NULL, $14, now() + interval '2 days',
         now() - interval '10 days'),

        ($16, $1, 'Reconnaissance de Dette - Uwimana/Habimana', 'documents_pending',
         $9, $10, 'reconnaissance_dette', 'NOT/2026/0007',
         'Debt acknowledgment between Aline Uwimana (creditor) and Pierre Habimana (debtor). Amount: 5,000,000 RWF.',
         5000000, $15, now() + interval '10 days',
         now() - interval '2 days')
      ON CONFLICT DO NOTHING;
    `, [notaryId, case1, case2, case3, case4, case5, case6, case7, clientJean, clientAline, clientRwTech, clientMarie, clientBK, userId, clerkId, '33333333-3333-3333-3333-333333333338']);

    // Re-enable trigger
    await client.query(`ALTER TABLE public.cases ENABLE TRIGGER enforce_case_status;`);

    console.log('✓ 7 cases created (various statuses)');

    // ─── 7. Fees ───────────────────────────────────────
    await client.query(`
      INSERT INTO public.fees (id, case_id, notary_id, base_amount, premium_pct, currency, paid, paid_at, payment_method, payment_ref, invoice_number, notes, created_at)
      VALUES
        (gen_random_uuid(), $2, $1, 250000, 2.0, 'RWF', true, now() - interval '2 days', 'mobile_money', 'MTN-2026-88441', 'INV/2026/0001', 'Paid via MTN MoMo', now() - interval '25 days'),
        (gen_random_uuid(), $5, $1, 15000, 0, 'RWF', true, now() - interval '12 days', 'cash', NULL, 'INV/2026/0002', 'Cash payment at office', now() - interval '18 days'),
        (gen_random_uuid(), $6, $1, 180000, 1.5, 'RWF', false, NULL, 'pending', NULL, 'INV/2026/0003', 'Awaiting payment from BK Group', now() - interval '3 days'),
        (gen_random_uuid(), $7, $1, 100000, 0, 'RWF', false, NULL, 'pending', NULL, 'INV/2026/0004', NULL, now() - interval '8 days'),
        (gen_random_uuid(), $3, $1, 50000, 0, 'RWF', true, now() - interval '4 days', 'bank_transfer', 'BK-TRF-20260305', 'INV/2026/0005', 'Paid via BK bank transfer', now() - interval '4 days')
      ON CONFLICT DO NOTHING;
    `, [notaryId, case1, case2, case3, case4, case5, case6, case7]);

    console.log('✓ 5 fee records created');

    // ─── 8. Audit log entries ──────────────────────────
    await client.query(`
      INSERT INTO public.audit_log (notary_id, user_id, action, entity, entity_id, details, created_at)
      VALUES
        ($1, $2, 'create', 'client', $4, '{"name":"Jean Baptiste Nkundabakura"}', now() - interval '28 days'),
        ($1, $2, 'create', 'case', $5, '{"title":"Vente Terrain Gasabo","service_type":"acte_de_vente"}', now() - interval '28 days'),
        ($1, $3, 'create', 'client', $6, '{"name":"Marie Claire Ingabire"}', now() - interval '15 days'),
        ($1, $2, 'update', 'case', $5, '{"status_change":"ready_to_sign → signed"}', now() - interval '2 days'),
        ($1, $3, 'create', 'case', $7, '{"title":"Procuration Générale","service_type":"procuration"}', now() - interval '5 days'),
        ($1, $2, 'create', 'fee', NULL, '{"invoice":"INV/2026/0001","amount":250000}', now() - interval '25 days'),
        ($1, $3, 'update', 'case', $8, '{"status_change":"new → documents_pending"}', now() - interval '4 days')
      ON CONFLICT DO NOTHING;
    `, [notaryId, userId, clerkId, clientJean, case1, clientMarie, case2, case3]);

    console.log('✓ Audit log entries created');

    console.log('\n══════════════════════════════════════════');
    console.log('  SEED COMPLETE — Login credentials:');
    console.log('  ──────────────────────────────────────');
    console.log('  Notary:  kagabo@notare.rw / password123');
    console.log('  Clerk:   clerk.amina@notare.rw / password123');
    console.log('══════════════════════════════════════════\n');

  } catch (e) {
    console.error('Seed error:', e);
  } finally {
    await client.end();
  }
}

seed();
