import pg from 'pg';
const { Client } = pg;

const connectionString = 'postgresql://postgres:Supabase200675@db.emeejygttgvrdvsqpaqt.supabase.co:5432/postgres';

async function seed() {
  const client = new Client({ connectionString });
  await client.connect();

  try {
    const userId = '5a61eef6-6d60-4c2d-9af2-94f4c8e70b3e';
    const email = 'kagabo@notare.rw';
    const password = 'password123';

    // 1. Create auth user
    await client.query(`
      INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
      VALUES ($1, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', $2, crypt($3, gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"name":"Maitre Kagabo"}', now(), now())
      ON CONFLICT (id) DO NOTHING;
    `, [userId, email, password]);

    // 2. Create auth identity
    const identityData = { sub: userId, email: email };
    await client.query(`
      INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, created_at, updated_at)
      VALUES ($1, $1, $3, $2::jsonb, 'email', now(), now())
      ON CONFLICT (id) DO NOTHING;
    `, [userId, JSON.stringify(identityData), email]);

    console.log('User created');

    // 3. Create notary
    const notaryId = '11111111-1111-1111-1111-111111111111';
    await client.query(`
      INSERT INTO public.notaries (id, owner_id, office_name, notary_name, license_number, type, phone, created_at)
      VALUES ($1, $2, 'Kagabo Premium Notaries', 'Maître Kagabo', 'REG/2026-X01', 'public', '+250788112233', now())
      ON CONFLICT (id) DO NOTHING;
    `, [notaryId, userId]);

    // 4. Create profile
    await client.query(`
      INSERT INTO public.profiles (id, notary_id, full_name, role, phone, created_at, updated_at)
      VALUES ($1, $2, 'Maître Kagabo', 'notary', '+250788112233', now(), now())
      ON CONFLICT (id) DO NOTHING;
    `, [userId, notaryId]);

    console.log('Notary and Profile created');

    // 5. Add Clients
    await client.query(`
      INSERT INTO public.clients (id, notary_id, full_name, client_type, email, phone, national_id, created_at)
      VALUES
        ('22222222-2222-2222-2222-222222222221', $1, 'Jean Baptiste Nkundabakura', 'individual', 'jean@example.rw', '0788112233', '1198580000111222', now()),
        ('22222222-2222-2222-2222-222222222222', $1, 'Aline Uwimana', 'individual', 'aline@domain.com', '0788445566', '1200180000333444', now()),
        ('22222222-2222-2222-2222-222222222223', $1, 'Rwanda Tech Ventures Ltd', 'company', 'info@techventures.rw', '0789000000', '101155667', now())
      ON CONFLICT DO NOTHING;
    `, [notaryId]);

    console.log('Clients created');

    // 6. Add Cases
    await client.query(`
      INSERT INTO public.cases (id, notary_id, title, status, client_id, service_type, reference, created_at)
      VALUES
        ('33333333-3333-3333-3333-333333333331', $1, 'Acte de Vente - Gasabo Plot', 'signed', '22222222-2222-2222-2222-222222222221', 'acte_de_vente', 'NOT/2026/0001', now() - interval '2 days'),
        ('33333333-3333-3333-3333-333333333332', $1, 'Procuration for Vehicle', 'documents_pending', '22222222-2222-2222-2222-222222222222', 'procuration', 'NOT/2026/0002', now() - interval '1 hour'),
        ('33333333-3333-3333-3333-333333333333', $1, 'Articles of Association Tech', 'new', '22222222-2222-2222-2222-222222222223', 'statuts_societe', 'NOT/2026/0003', now())
      ON CONFLICT DO NOTHING;
    `, [notaryId]);

    console.log('Cases created');

  } catch (e) {
    console.error(e);
  } finally {
    await client.end();
  }
}

seed();
