/**
 * Run security hardening SQL via Supabase Management API
 * Uses the project ref and access token from the linked CLI
 */

const { execSync } = require('child_process');
const https = require('https');

const PROJECT_REF = 'emeejygttgvrdvsqpaqt';

function getAccessToken() {
    // Read from supabase CLI config
    const os = require('os');
    const path = require('path');
    const fs = require('fs');

    // Try common config locations
    const configPaths = [
        path.join(os.homedir(), '.supabase', 'access-token'),
        path.join(os.homedir(), 'AppData', 'Roaming', 'supabase', 'access-token'),
        path.join(process.env.APPDATA || '', 'supabase', 'access-token'),
    ];

    for (const p of configPaths) {
        try {
            return fs.readFileSync(p, 'utf-8').trim();
        } catch (e) { }
    }

    // Try extracting from supabase CLI
    try {
        const output = execSync('npx supabase projects list 2>&1', { encoding: 'utf-8' });
        // If it works, the token is cached
    } catch (e) { }

    throw new Error('Could not find Supabase access token');
}

function runSQL(token, sql) {
    return new Promise((resolve, reject) => {
        const data = JSON.stringify({ query: sql });

        const options = {
            hostname: 'api.supabase.com',
            port: 443,
            path: `/v1/projects/${PROJECT_REF}/database/query`,
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(data),
            },
        };

        const req = https.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    resolve(body);
                } else {
                    reject(new Error(`HTTP ${res.statusCode}: ${body}`));
                }
            });
        });

        req.on('error', reject);
        req.write(data);
        req.end();
    });
}

async function main() {
    console.log('Looking for access token...');
    let token;
    try {
        token = getAccessToken();
        console.log('Found access token ✓\n');
    } catch (e) {
        console.error(e.message);
        console.log('\nPlease provide your Supabase access token:');
        console.log('You can get it from: https://supabase.com/dashboard/account/tokens');
        process.exit(1);
    }

    const statements = [
        {
            name: 'Fix audit_log INSERT policy',
            sql: `DROP POLICY IF EXISTS "insert_audit_log" ON audit_log; CREATE POLICY "insert_audit_log" ON audit_log FOR INSERT WITH CHECK (user_id = auth.uid());`
        },
        {
            name: 'Create status transition function',
            sql: `
        CREATE OR REPLACE FUNCTION enforce_status_transition()
        RETURNS TRIGGER AS $$
        DECLARE allowed text[];
        BEGIN
          IF OLD.status = NEW.status THEN RETURN NEW; END IF;
          allowed := CASE OLD.status::text
            WHEN 'new' THEN ARRAY['documents_pending']
            WHEN 'documents_pending' THEN ARRAY['under_review']
            WHEN 'under_review' THEN ARRAY['ready_to_sign']
            WHEN 'ready_to_sign' THEN ARRAY['signed']
            WHEN 'signed' THEN ARRAY['archived']
            ELSE ARRAY[]::text[]
          END;
          IF NOT (NEW.status::text = ANY(allowed)) THEN
            RAISE EXCEPTION 'Invalid status transition: % -> %', OLD.status, NEW.status;
          END IF;
          RETURN NEW;
        END;
        $$ LANGUAGE plpgsql;
      `
        },
        {
            name: 'Create status transition trigger',
            sql: `DROP TRIGGER IF EXISTS enforce_case_status ON cases; CREATE TRIGGER enforce_case_status BEFORE UPDATE OF status ON cases FOR EACH ROW EXECUTE FUNCTION enforce_status_transition();`
        },
        {
            name: 'Add UPDATE policy on notaries',
            sql: `DO $$ BEGIN CREATE POLICY "update_notary" ON notaries FOR UPDATE USING (owner_id = auth.uid()); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`
        },
        {
            name: 'Add UPDATE policy on documents',
            sql: `DO $$ BEGIN CREATE POLICY "update_documents" ON documents FOR UPDATE USING (notary_id IN (SELECT notary_id FROM profiles WHERE id = auth.uid())); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`
        },
        {
            name: 'Add UPDATE policy on templates',
            sql: `DO $$ BEGIN CREATE POLICY "update_templates" ON templates FOR UPDATE USING (notary_id IN (SELECT notary_id FROM profiles WHERE id = auth.uid())); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`
        },
        {
            name: 'Create storage bucket',
            sql: `INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) VALUES ('documents', 'documents', false, 10485760, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']) ON CONFLICT (id) DO UPDATE SET file_size_limit = EXCLUDED.file_size_limit, allowed_mime_types = EXCLUDED.allowed_mime_types;`
        },
        {
            name: 'Storage upload policy',
            sql: `DO $$ BEGIN CREATE POLICY "upload_docs" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'documents' AND auth.role() = 'authenticated'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`
        },
        {
            name: 'Storage read policy',
            sql: `DO $$ BEGIN CREATE POLICY "read_docs" ON storage.objects FOR SELECT USING (bucket_id = 'documents' AND auth.role() = 'authenticated'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`
        },
        {
            name: 'Storage delete policy',
            sql: `DO $$ BEGIN CREATE POLICY "delete_docs" ON storage.objects FOR DELETE USING (bucket_id = 'documents' AND auth.role() = 'authenticated'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`
        },
        {
            name: 'Add property_value constraint',
            sql: `DO $$ BEGIN ALTER TABLE cases ADD CONSTRAINT positive_property_value CHECK (property_value IS NULL OR property_value >= 0); EXCEPTION WHEN duplicate_object THEN NULL; END $$;`
        },
    ];

    let passed = 0;
    let failed = 0;

    for (const stmt of statements) {
        try {
            const result = await runSQL(token, stmt.sql);
            console.log(`  ✅ ${stmt.name}`);
            passed++;
        } catch (err) {
            console.log(`  ❌ ${stmt.name}: ${err.message.substring(0, 120)}`);
            failed++;
        }
    }

    console.log(`\n${'='.repeat(50)}`);
    console.log(`Done: ${passed} passed, ${failed} failed out of ${statements.length}`);
}

main();
