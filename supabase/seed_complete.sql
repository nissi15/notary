-- ============================================================
-- NOTARE — Complete Demo Seed Data
-- Paste this into Supabase Dashboard > SQL Editor and click Run
-- ============================================================

-- Temporarily disable case status trigger for seeding
ALTER TABLE public.cases DISABLE TRIGGER enforce_case_status;

-- Also disable the reference auto-generation trigger (we provide references)
ALTER TABLE public.cases DISABLE TRIGGER case_reference_trigger;

-- ─── 1. AUTH USERS ────────────────────────────────────────────

INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token)
VALUES (
  '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e',
  '00000000-0000-0000-0000-000000000000',
  'authenticated', 'authenticated',
  'kagabo@notare.rw',
  crypt('password123', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}',
  '{"name":"Maitre Jean-Paul Kagabo"}',
  now(), now(), '', ''
) ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, created_at, updated_at, last_sign_in_at)
VALUES (
  '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e',
  '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e',
  'kagabo@notare.rw',
  '{"sub":"5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e","email":"kagabo@notare.rw"}',
  'email', now(), now(), now()
) ON CONFLICT DO NOTHING;

INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token)
VALUES (
  '5a61eef6-6d60-4c2d-9af2-94f4c8e70b4f',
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
  '5a61eef6-6d60-4c2d-9af2-94f4c8e70b4f',
  '5a61eef6-6d60-4c2d-9af2-94f4c8e70b4f',
  'clerk.amina@notare.rw',
  '{"sub":"5a61eef6-6d60-4c2d-9af2-94f4c8e70b4f","email":"clerk.amina@notare.rw"}',
  'email', now(), now(), now()
) ON CONFLICT DO NOTHING;

-- ─── 2. NOTARY OFFICE ────────────────────────────────────────

INSERT INTO public.notaries (id, owner_id, office_name, notary_name, license_number, type, office_address, phone, email, created_at)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e',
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

-- ─── 3. PROFILES ─────────────────────────────────────────────

INSERT INTO public.profiles (id, notary_id, full_name, role, phone, created_at, updated_at)
VALUES
  ('5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e', '11111111-1111-1111-1111-111111111111', 'Maître Jean-Paul Kagabo', 'notary', '+250788112233', now(), now()),
  ('5a61eef6-6d60-4c2d-9af2-94f4c8e70b4f', '11111111-1111-1111-1111-111111111111', 'Amina Mukiza', 'clerk', '+250789334455', now(), now())
ON CONFLICT (id) DO UPDATE SET
  notary_id = EXCLUDED.notary_id,
  full_name = EXCLUDED.full_name,
  role = EXCLUDED.role;

-- ─── 4. CLIENTS ──────────────────────────────────────────────

INSERT INTO public.clients (id, notary_id, full_name, client_type, email, phone, national_id, address, created_at)
VALUES
  ('22222222-2222-2222-2222-222222222221', '11111111-1111-1111-1111-111111111111', 'Jean Baptiste Nkundabakura', 'individual', 'jb.nkundabakura@gmail.com', '+250788223344', '1198580012345678', 'KK 15 Rd, Gikondo, Kigali', now() - interval '30 days'),
  ('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'Aline Uwimana', 'individual', 'aline.uwimana@yahoo.fr', '+250788445566', '1200180098765432', 'KN 3 St, Nyarugenge, Kigali', now() - interval '25 days'),
  ('22222222-2222-2222-2222-222222222223', '11111111-1111-1111-1111-111111111111', 'Rwanda Tech Ventures Ltd', 'company', 'legal@rwtechventures.rw', '+250789000111', '101155667', 'KG 11 Ave, Kimihurura, Kigali', now() - interval '20 days'),
  ('22222222-2222-2222-2222-222222222224', '11111111-1111-1111-1111-111111111111', 'Marie Claire Ingabire', 'individual', 'mc.ingabire@outlook.com', '+250788667788', '1199580033445566', 'KK 8 Ave, Remera, Kigali', now() - interval '15 days'),
  ('22222222-2222-2222-2222-222222222225', '11111111-1111-1111-1111-111111111111', 'Pierre Habimana', 'individual', 'p.habimana@gmail.com', '+250788990011', '1197080055667788', 'KN 67 St, Muhima, Kigali', now() - interval '10 days'),
  ('22222222-2222-2222-2222-222222222226', '11111111-1111-1111-1111-111111111111', 'BK Group PLC', 'company', 'legal@bk.rw', '+250788100200', '100998877', 'KN 4 Ave, CBD, Kigali', now() - interval '5 days')
ON CONFLICT DO NOTHING;

-- ─── 5. CASES (7 cases across all statuses) ──────────────────

INSERT INTO public.cases (id, notary_id, title, status, client_id, second_party_id, service_type, reference, description, property_value, assigned_to, due_date, created_at)
VALUES
  ('33333333-3333-3333-3333-333333333331', '11111111-1111-1111-1111-111111111111',
   'Vente Terrain Gasabo - Parcelle 1247', 'signed',
   '22222222-2222-2222-2222-222222222221', '22222222-2222-2222-2222-222222222222',
   'acte_de_vente', 'NOT/2026/0001',
   'Sale of residential plot in Gasabo district, UPI 1/01/10/02/1247. Buyer: Aline Uwimana. Surface: 450m². Price: 45,000,000 RWF.',
   45000000, '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e',
   now() + interval '5 days', now() - interval '28 days'),

  ('33333333-3333-3333-3333-333333333332', '11111111-1111-1111-1111-111111111111',
   'Procuration Générale - Habimana', 'documents_pending',
   '22222222-2222-2222-2222-222222222225', NULL,
   'procuration', 'NOT/2026/0002',
   'General power of attorney for Pierre Habimana authorizing Marie Claire Ingabire to manage rental properties in Kigali.',
   NULL, '5a61eef6-6d60-4c2d-9af2-94f4c8e70b4f',
   now() + interval '3 days', now() - interval '5 days'),

  ('33333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111',
   'Constitution Société - Rwanda Tech Ventures', 'new',
   '22222222-2222-2222-2222-222222222223', NULL,
   'statuts_societe', 'NOT/2026/0003',
   'Incorporation documents for Rwanda Tech Ventures Ltd. Share capital: 10,000,000 RWF. 3 shareholders.',
   10000000, '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e',
   now() + interval '14 days', now() - interval '1 day'),

  ('33333333-3333-3333-3333-333333333334', '11111111-1111-1111-1111-111111111111',
   'Certification Copies - Diplômes Ingabire', 'archived',
   '22222222-2222-2222-2222-222222222224', NULL,
   'certification_copie', 'NOT/2026/0004',
   'Certified copies of university diplomas for employment application abroad.',
   NULL, '5a61eef6-6d60-4c2d-9af2-94f4c8e70b4f',
   now() - interval '10 days', now() - interval '20 days'),

  ('33333333-3333-3333-3333-333333333335', '11111111-1111-1111-1111-111111111111',
   'Contrat de Bail Commercial - BK / RwTech', 'under_review',
   '22222222-2222-2222-2222-222222222226', '22222222-2222-2222-2222-222222222223',
   'contrat_bail', 'NOT/2026/0005',
   'Commercial lease between BK Group PLC and Rwanda Tech Ventures Ltd for office space at KG 11 Ave. Duration: 3 years. Monthly rent: 800,000 RWF.',
   2400000, '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e',
   now() + interval '7 days', now() - interval '3 days'),

  ('33333333-3333-3333-3333-333333333336', '11111111-1111-1111-1111-111111111111',
   'Testament - Nkundabakura', 'ready_to_sign',
   '22222222-2222-2222-2222-222222222221', NULL,
   'testament', 'NOT/2026/0006',
   'Last will and testament for Jean Baptiste Nkundabakura. Covers real estate in Gasabo and Kicukiro districts plus bank accounts.',
   NULL, '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e',
   now() + interval '2 days', now() - interval '10 days'),

  ('33333333-3333-3333-3333-333333333337', '11111111-1111-1111-1111-111111111111',
   'Reconnaissance de Dette - Uwimana/Habimana', 'documents_pending',
   '22222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222225',
   'reconnaissance_dette', 'NOT/2026/0007',
   'Debt acknowledgment: Aline Uwimana (creditor) and Pierre Habimana (debtor). Principal: 5,000,000 RWF.',
   5000000, '5a61eef6-6d60-4c2d-9af2-94f4c8e70b4f',
   now() + interval '10 days', now() - interval '2 days')
ON CONFLICT DO NOTHING;

-- ─── 6. FEES ─────────────────────────────────────────────────

INSERT INTO public.fees (id, case_id, notary_id, base_amount, premium_pct, currency, paid, paid_at, payment_method, payment_ref, invoice_number, notes, created_at)
VALUES
  (gen_random_uuid(), '33333333-3333-3333-3333-333333333331', '11111111-1111-1111-1111-111111111111',
   250000, 2.0, 'RWF', true, now() - interval '2 days', 'mobile_money', 'MTN-2026-88441', 'INV/2026/0001',
   'Paid via MTN MoMo', now() - interval '25 days'),

  (gen_random_uuid(), '33333333-3333-3333-3333-333333333334', '11111111-1111-1111-1111-111111111111',
   15000, 0, 'RWF', true, now() - interval '12 days', 'cash', NULL, 'INV/2026/0002',
   'Cash payment at office', now() - interval '18 days'),

  (gen_random_uuid(), '33333333-3333-3333-3333-333333333335', '11111111-1111-1111-1111-111111111111',
   180000, 1.5, 'RWF', false, NULL, 'pending', NULL, 'INV/2026/0003',
   'Awaiting payment from BK Group', now() - interval '3 days'),

  (gen_random_uuid(), '33333333-3333-3333-3333-333333333336', '11111111-1111-1111-1111-111111111111',
   100000, 0, 'RWF', false, NULL, 'pending', NULL, 'INV/2026/0004',
   'Will be collected at signing', now() - interval '8 days'),

  (gen_random_uuid(), '33333333-3333-3333-3333-333333333332', '11111111-1111-1111-1111-111111111111',
   50000, 0, 'RWF', true, now() - interval '4 days', 'bank_transfer', 'BK-TRF-20260305', 'INV/2026/0005',
   'Paid via BK bank transfer', now() - interval '4 days')
ON CONFLICT DO NOTHING;

-- ─── 7. DOCUMENTS (sample entries) ───────────────────────────

INSERT INTO public.documents (id, case_id, notary_id, name, doc_type, file_path, file_size, mime_type, version, is_final, uploaded_by, created_at)
VALUES
  (gen_random_uuid(), '33333333-3333-3333-3333-333333333331', '11111111-1111-1111-1111-111111111111',
   'Acte de Vente - Parcelle 1247', 'signed', 'documents/cases/0001/acte_de_vente_signed.pdf',
   245000, 'application/pdf', 2, true, '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e', now() - interval '3 days'),

  (gen_random_uuid(), '33333333-3333-3333-3333-333333333331', '11111111-1111-1111-1111-111111111111',
   'Titre Foncier - UPI 1/01/10/02/1247', 'upload', 'documents/cases/0001/titre_foncier.pdf',
   180000, 'application/pdf', 1, false, '5a61eef6-6d60-4c2d-9af2-94f4c8e70b4f', now() - interval '26 days'),

  (gen_random_uuid(), '33333333-3333-3333-3333-333333333331', '11111111-1111-1111-1111-111111111111',
   'Pièce d''identité - Nkundabakura', 'upload', 'documents/cases/0001/id_nkundabakura.jpg',
   95000, 'image/jpeg', 1, false, '5a61eef6-6d60-4c2d-9af2-94f4c8e70b4f', now() - interval '27 days'),

  (gen_random_uuid(), '33333333-3333-3333-3333-333333333332', '11111111-1111-1111-1111-111111111111',
   'Pièce d''identité - Habimana', 'upload', 'documents/cases/0002/id_habimana.jpg',
   88000, 'image/jpeg', 1, false, '5a61eef6-6d60-4c2d-9af2-94f4c8e70b4f', now() - interval '4 days'),

  (gen_random_uuid(), '33333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111',
   'Statuts - Rwanda Tech Ventures (brouillon)', 'generated', 'documents/cases/0003/statuts_draft_v1.pdf',
   320000, 'application/pdf', 1, false, '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e', now() - interval '1 day'),

  (gen_random_uuid(), '33333333-3333-3333-3333-333333333335', '11111111-1111-1111-1111-111111111111',
   'Contrat de Bail - BK/RwTech (v2)', 'generated', 'documents/cases/0005/bail_commercial_v2.pdf',
   275000, 'application/pdf', 2, false, '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e', now() - interval '1 day'),

  (gen_random_uuid(), '33333333-3333-3333-3333-333333333336', '11111111-1111-1111-1111-111111111111',
   'Testament - Nkundabakura (final)', 'generated', 'documents/cases/0006/testament_final.pdf',
   198000, 'application/pdf', 3, true, '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e', now() - interval '2 days'),

  (gen_random_uuid(), '33333333-3333-3333-3333-333333333334', '11111111-1111-1111-1111-111111111111',
   'Diplôme certifié - Ingabire', 'signed', 'documents/cases/0004/diplome_certifie.pdf',
   150000, 'application/pdf', 1, true, '5a61eef6-6d60-4c2d-9af2-94f4c8e70b4f', now() - interval '12 days')
ON CONFLICT DO NOTHING;

-- ─── 8. AUDIT LOG ────────────────────────────────────────────

INSERT INTO public.audit_log (notary_id, user_id, action, entity, entity_id, details, created_at)
VALUES
  ('11111111-1111-1111-1111-111111111111', '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e', 'create', 'client', '22222222-2222-2222-2222-222222222221', '{"name":"Jean Baptiste Nkundabakura","type":"individual"}', now() - interval '30 days'),
  ('11111111-1111-1111-1111-111111111111', '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e', 'create', 'client', '22222222-2222-2222-2222-222222222222', '{"name":"Aline Uwimana","type":"individual"}', now() - interval '25 days'),
  ('11111111-1111-1111-1111-111111111111', '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e', 'create', 'case', '33333333-3333-3333-3333-333333333331', '{"title":"Vente Terrain Gasabo","service_type":"acte_de_vente"}', now() - interval '28 days'),
  ('11111111-1111-1111-1111-111111111111', '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e', 'create', 'fee', '33333333-3333-3333-3333-333333333331', '{"invoice":"INV/2026/0001","amount":250000,"method":"mobile_money"}', now() - interval '25 days'),
  ('11111111-1111-1111-1111-111111111111', '5a61eef6-6d60-4c2d-9af2-94f4c8e70b4f', 'create', 'client', '22222222-2222-2222-2222-222222222224', '{"name":"Marie Claire Ingabire","type":"individual"}', now() - interval '15 days'),
  ('11111111-1111-1111-1111-111111111111', '5a61eef6-6d60-4c2d-9af2-94f4c8e70b4f', 'update', 'case', '33333333-3333-3333-3333-333333333334', '{"status_change":"signed → archived"}', now() - interval '10 days'),
  ('11111111-1111-1111-1111-111111111111', '5a61eef6-6d60-4c2d-9af2-94f4c8e70b4f', 'create', 'case', '33333333-3333-3333-3333-333333333332', '{"title":"Procuration Générale","service_type":"procuration"}', now() - interval '5 days'),
  ('11111111-1111-1111-1111-111111111111', '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e', 'create', 'case', '33333333-3333-3333-3333-333333333335', '{"title":"Contrat de Bail Commercial","service_type":"contrat_bail"}', now() - interval '3 days'),
  ('11111111-1111-1111-1111-111111111111', '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e', 'update', 'case', '33333333-3333-3333-3333-333333333331', '{"status_change":"ready_to_sign → signed"}', now() - interval '2 days'),
  ('11111111-1111-1111-1111-111111111111', '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e', 'create', 'case', '33333333-3333-3333-3333-333333333333', '{"title":"Constitution Société","service_type":"statuts_societe"}', now() - interval '1 day')
ON CONFLICT DO NOTHING;

-- ─── Re-enable triggers ──────────────────────────────────────

ALTER TABLE public.cases ENABLE TRIGGER enforce_case_status;
ALTER TABLE public.cases ENABLE TRIGGER case_reference_trigger;

-- ============================================================
-- DONE! Login credentials:
-- ─────────────────────────
--   Notary:  kagabo@notare.rw   / password123
--   Clerk:   clerk.amina@notare.rw / password123
--
-- Data summary:
--   • 2 users (notary + clerk)
--   • 1 notary office (Kagabo & Associates)
--   • 6 clients (4 individuals + 2 companies)
--   • 7 cases (new, documents_pending x2, under_review, ready_to_sign, signed, archived)
--   • 5 fee records (3 paid, 2 pending)
--   • 8 documents (uploads, generated drafts, signed finals)
--   • 10 audit log entries
-- ============================================================
