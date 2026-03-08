-- ============================================================
-- NOTARE — Demo Seed Data
-- Run in Supabase Dashboard > SQL Editor
-- Creates 2 users, 1 office, 6 clients, 7 cases, fees, audit
-- ============================================================

-- ─── IDs ────────────────────────────────────────────────────
DO $$
DECLARE
  v_user_id   uuid := '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e';
  v_clerk_id  uuid := '5a61eef6-6d60-4c2d-9af2-94f4c8e70b4f';
  v_notary_id uuid := '11111111-1111-1111-1111-111111111111';
  v_client1   uuid := '22222222-2222-2222-2222-222222222221';
  v_client2   uuid := '22222222-2222-2222-2222-222222222222';
  v_client3   uuid := '22222222-2222-2222-2222-222222222223';
  v_client4   uuid := '22222222-2222-2222-2222-222222222224';
  v_client5   uuid := '22222222-2222-2222-2222-222222222225';
  v_client6   uuid := '22222222-2222-2222-2222-222222222226';
  v_case1     uuid := '33333333-3333-3333-3333-333333333331';
  v_case2     uuid := '33333333-3333-3333-3333-333333333332';
  v_case3     uuid := '33333333-3333-3333-3333-333333333333';
  v_case4     uuid := '33333333-3333-3333-3333-333333333334';
  v_case5     uuid := '33333333-3333-3333-3333-333333333335';
  v_case6     uuid := '33333333-3333-3333-3333-333333333336';
  v_case7     uuid := '33333333-3333-3333-3333-333333333337';
BEGIN

-- ═══════════════════════════════════════════════════════════
-- 1. AUTH USERS
-- ═══════════════════════════════════════════════════════════

-- Notary owner: kagabo@notare.rw / password123
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token)
VALUES (
  v_user_id,
  '00000000-0000-0000-0000-000000000000',
  'authenticated', 'authenticated',
  'kagabo@notare.rw',
  crypt('password123', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}',
  '{"name":"Maître Jean-Paul Kagabo"}',
  now(), now(), '', ''
) ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, created_at, updated_at, last_sign_in_at)
VALUES (
  v_user_id, v_user_id, 'kagabo@notare.rw',
  jsonb_build_object('sub', v_user_id::text, 'email', 'kagabo@notare.rw'),
  'email', now(), now(), now()
) ON CONFLICT DO NOTHING;

-- Clerk: clerk.amina@notare.rw / password123
INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token)
VALUES (
  v_clerk_id,
  '00000000-0000-0000-0000-000000000000',
  'authenticated', 'authenticated',
  'clerk.amina@notare.rw',
  crypt('password123', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}',
  '{"name":"Amina Mukiza"}',
  now(), now(), '', ''
) ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, created_at, updated_at, last_sign_in_at)
VALUES (
  v_clerk_id, v_clerk_id, 'clerk.amina@notare.rw',
  jsonb_build_object('sub', v_clerk_id::text, 'email', 'clerk.amina@notare.rw'),
  'email', now(), now(), now()
) ON CONFLICT DO NOTHING;

-- ═══════════════════════════════════════════════════════════
-- 2. NOTARY OFFICE
-- ═══════════════════════════════════════════════════════════
INSERT INTO public.notaries (id, owner_id, office_name, notary_name, license_number, type, office_address, phone, email, created_at)
VALUES (
  v_notary_id, v_user_id,
  'Kagabo & Associates Notaries',
  'Maître Jean-Paul Kagabo',
  'NOT/KGL/2024/0847',
  'public',
  'KG 5 Ave, Kacyiru, Kigali',
  '+250788112233',
  'info@kagabo-notary.rw',
  now()
) ON CONFLICT (id) DO UPDATE SET
  office_name = EXCLUDED.office_name,
  notary_name = EXCLUDED.notary_name,
  office_address = EXCLUDED.office_address;

-- ═══════════════════════════════════════════════════════════
-- 3. PROFILES
-- ═══════════════════════════════════════════════════════════
INSERT INTO public.profiles (id, notary_id, full_name, role, phone, created_at, updated_at)
VALUES
  (v_user_id,  v_notary_id, 'Maître Jean-Paul Kagabo', 'notary', '+250788112233', now(), now()),
  (v_clerk_id, v_notary_id, 'Amina Mukiza',            'clerk',  '+250789334455', now(), now())
ON CONFLICT (id) DO UPDATE SET
  notary_id = EXCLUDED.notary_id,
  full_name = EXCLUDED.full_name,
  role      = EXCLUDED.role;

-- ═══════════════════════════════════════════════════════════
-- 4. CLIENTS (6 — individuals + companies)
-- ═══════════════════════════════════════════════════════════
INSERT INTO public.clients (id, notary_id, full_name, client_type, email, phone, national_id, address, created_at)
VALUES
  (v_client1, v_notary_id, 'Jean Baptiste Nkundabakura', 'individual',
   'jb.nkundabakura@gmail.com', '+250788223344', '1198580012345678',
   'KK 15 Rd, Gikondo, Kigali', now() - interval '30 days'),

  (v_client2, v_notary_id, 'Aline Uwimana', 'individual',
   'aline.uwimana@yahoo.fr', '+250788445566', '1200180098765432',
   'KN 3 St, Nyarugenge, Kigali', now() - interval '25 days'),

  (v_client3, v_notary_id, 'Rwanda Tech Ventures Ltd', 'company',
   'legal@rwtechventures.rw', '+250789000111', '101155667',
   'KG 11 Ave, Kimihurura, Kigali', now() - interval '20 days'),

  (v_client4, v_notary_id, 'Marie Claire Ingabire', 'individual',
   'mc.ingabire@outlook.com', '+250788667788', '1199580033445566',
   'KK 8 Ave, Remera, Kigali', now() - interval '15 days'),

  (v_client5, v_notary_id, 'Pierre Habimana', 'individual',
   'p.habimana@gmail.com', '+250788990011', '1197080055667788',
   'KN 67 St, Muhima, Kigali', now() - interval '10 days'),

  (v_client6, v_notary_id, 'BK Group PLC', 'company',
   'legal@bk.rw', '+250788100200', '100998877',
   'KN 4 Ave, CBD, Kigali', now() - interval '5 days')
ON CONFLICT DO NOTHING;

-- ═══════════════════════════════════════════════════════════
-- 5. CASES (7 — covering every status)
-- Disable status trigger for seeding
-- ═══════════════════════════════════════════════════════════
ALTER TABLE public.cases DISABLE TRIGGER enforce_case_status;

INSERT INTO public.cases (id, notary_id, title, status, client_id, second_party_id, service_type, reference, description, property_value, assigned_to, due_date, created_at)
VALUES
  -- SIGNED: Land sale
  (v_case1, v_notary_id,
   'Vente Terrain Gasabo - Parcelle 1247', 'signed',
   v_client1, v_client2, 'acte_de_vente', 'NOT/2026/0001',
   'Sale of residential plot in Gasabo district, UPI 1/01/10/02/1247. Buyer: Aline Uwimana. Surface: 450m². Price: 45,000,000 RWF.',
   45000000, v_user_id, now() + interval '5 days',
   now() - interval '28 days'),

  -- DOCUMENTS_PENDING: Power of attorney
  (v_case2, v_notary_id,
   'Procuration Générale - Habimana', 'documents_pending',
   v_client5, NULL, 'procuration', 'NOT/2026/0002',
   'General power of attorney for Pierre Habimana authorizing Marie Claire Ingabire to manage rental properties in Kigali during his absence abroad.',
   NULL, v_clerk_id, now() + interval '3 days',
   now() - interval '5 days'),

  -- NEW: Company incorporation
  (v_case3, v_notary_id,
   'Constitution Société - Rwanda Tech Ventures', 'new',
   v_client3, NULL, 'statuts_societe', 'NOT/2026/0003',
   'Incorporation documents for Rwanda Tech Ventures Ltd. Share capital: 10,000,000 RWF. 3 shareholders. Registered in Kigali.',
   10000000, v_user_id, now() + interval '14 days',
   now() - interval '1 day'),

  -- ARCHIVED: Certified copies
  (v_case4, v_notary_id,
   'Certification Copies - Diplômes Ingabire', 'archived',
   v_client4, NULL, 'certification_copie', 'NOT/2026/0004',
   'Certified copies of university diplomas (BSc Computer Science, MSc Data Analytics) for employment application in South Africa.',
   NULL, v_clerk_id, now() - interval '10 days',
   now() - interval '20 days'),

  -- UNDER_REVIEW: Commercial lease
  (v_case5, v_notary_id,
   'Contrat de Bail Commercial - BK / RwTech', 'under_review',
   v_client6, v_client3, 'contrat_bail', 'NOT/2026/0005',
   'Commercial lease agreement between BK Group PLC (lessor) and Rwanda Tech Ventures Ltd (lessee). Office space at KG 11 Ave. Duration: 3 years. Monthly rent: 800,000 RWF.',
   2400000, v_user_id, now() + interval '7 days',
   now() - interval '3 days'),

  -- READY_TO_SIGN: Testament
  (v_case6, v_notary_id,
   'Testament - Nkundabakura', 'ready_to_sign',
   v_client1, NULL, 'testament', 'NOT/2026/0006',
   'Last will and testament for Jean Baptiste Nkundabakura. Covers real estate in Gasabo and Kicukiro districts, bank accounts, and family trust provisions.',
   NULL, v_user_id, now() + interval '2 days',
   now() - interval '10 days'),

  -- DOCUMENTS_PENDING: Debt acknowledgment
  (v_case7, v_notary_id,
   'Reconnaissance de Dette - Uwimana/Habimana', 'documents_pending',
   v_client2, v_client5, 'reconnaissance_dette', 'NOT/2026/0007',
   'Debt acknowledgment: Aline Uwimana (creditor) and Pierre Habimana (debtor). Principal: 5,000,000 RWF. Repayment over 12 months.',
   5000000, v_clerk_id, now() + interval '10 days',
   now() - interval '2 days')
ON CONFLICT DO NOTHING;

-- Re-enable trigger
ALTER TABLE public.cases ENABLE TRIGGER enforce_case_status;

-- ═══════════════════════════════════════════════════════════
-- 6. FEES & INVOICES
-- ═══════════════════════════════════════════════════════════
INSERT INTO public.fees (id, case_id, notary_id, base_amount, premium_pct, currency, paid, paid_at, payment_method, payment_ref, invoice_number, notes, created_at)
VALUES
  -- Acte de vente — PAID via MoMo
  (gen_random_uuid(), v_case1, v_notary_id,
   250000, 2.0, 'RWF', true, now() - interval '2 days',
   'mobile_money', 'MTN-2026-88441', 'INV/2026/0001',
   'Paid via MTN MoMo. Includes 2% premium for property value > 30M RWF.', now() - interval '25 days'),

  -- Certification copies — PAID cash
  (gen_random_uuid(), v_case4, v_notary_id,
   15000, 0, 'RWF', true, now() - interval '12 days',
   'cash', NULL, 'INV/2026/0002',
   'Cash payment at office. Standard rate for 2 certified copies.', now() - interval '18 days'),

  -- Commercial lease — UNPAID
  (gen_random_uuid(), v_case5, v_notary_id,
   180000, 1.5, 'RWF', false, NULL,
   'pending', NULL, 'INV/2026/0003',
   'Awaiting payment from BK Group. Invoice sent 2026-03-05.', now() - interval '3 days'),

  -- Testament — UNPAID
  (gen_random_uuid(), v_case6, v_notary_id,
   100000, 0, 'RWF', false, NULL,
   'pending', NULL, 'INV/2026/0004',
   'Will be collected at signing appointment.', now() - interval '8 days'),

  -- Procuration — PAID bank transfer
  (gen_random_uuid(), v_case2, v_notary_id,
   50000, 0, 'RWF', true, now() - interval '4 days',
   'bank_transfer', 'BK-TRF-20260305', 'INV/2026/0005',
   'Paid via BK bank transfer.', now() - interval '4 days')
ON CONFLICT DO NOTHING;

-- ═══════════════════════════════════════════════════════════
-- 7. AUDIT LOG
-- ═══════════════════════════════════════════════════════════
INSERT INTO public.audit_log (notary_id, user_id, action, entity, entity_id, details, created_at)
VALUES
  (v_notary_id, v_user_id, 'create', 'client', v_client1::text,
   '{"name":"Jean Baptiste Nkundabakura","type":"individual"}', now() - interval '30 days'),
  (v_notary_id, v_user_id, 'create', 'client', v_client2::text,
   '{"name":"Aline Uwimana","type":"individual"}', now() - interval '25 days'),
  (v_notary_id, v_clerk_id, 'create', 'client', v_client4::text,
   '{"name":"Marie Claire Ingabire","type":"individual"}', now() - interval '15 days'),
  (v_notary_id, v_user_id, 'create', 'case', v_case1::text,
   '{"title":"Vente Terrain Gasabo","service_type":"acte_de_vente"}', now() - interval '28 days'),
  (v_notary_id, v_user_id, 'update', 'case', v_case1::text,
   '{"status_change":"ready_to_sign → signed"}', now() - interval '2 days'),
  (v_notary_id, v_clerk_id, 'create', 'case', v_case2::text,
   '{"title":"Procuration Générale","service_type":"procuration"}', now() - interval '5 days'),
  (v_notary_id, v_user_id, 'create', 'fee', v_case1::text,
   '{"invoice":"INV/2026/0001","amount":250000,"method":"mobile_money"}', now() - interval '25 days'),
  (v_notary_id, v_clerk_id, 'update', 'case', v_case4::text,
   '{"status_change":"signed → archived"}', now() - interval '10 days'),
  (v_notary_id, v_user_id, 'create', 'case', v_case5::text,
   '{"title":"Contrat de Bail Commercial","service_type":"contrat_bail"}', now() - interval '3 days'),
  (v_notary_id, v_user_id, 'create', 'case', v_case3::text,
   '{"title":"Constitution Société","service_type":"statuts_societe"}', now() - interval '1 day')
ON CONFLICT DO NOTHING;

END $$;

-- ═══════════════════════════════════════════════════════════
-- DONE! Login with:
--   Notary:  kagabo@notare.rw    / password123
--   Clerk:   clerk.amina@notare.rw / password123
-- ═══════════════════════════════════════════════════════════
