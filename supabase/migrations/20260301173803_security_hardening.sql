-- ============================================================
-- NOTARE — Security Hardening Migration
-- Run this in Supabase Dashboard > SQL Editor
-- Fixes: audit_log policy, status flow enforcement,
--        missing UPDATE policies, storage bucket
-- ============================================================

-- ============================================================
-- FIX 1: audit_log INSERT — restrict to own user_id
-- ============================================================
DROP POLICY IF EXISTS "insert_audit_log" ON audit_log;
CREATE POLICY "insert_audit_log" ON audit_log FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- ============================================================
-- FIX 2: Server-side status flow enforcement
-- Prevents bypassing client-side guards via direct API
-- ============================================================
CREATE OR REPLACE FUNCTION enforce_status_transition()
RETURNS TRIGGER AS $$
DECLARE
  allowed text[];
BEGIN
  -- Skip if status didn't change
  IF OLD.status = NEW.status THEN RETURN NEW; END IF;

  -- Define allowed transitions
  allowed := CASE OLD.status::text
    WHEN 'new' THEN ARRAY['documents_pending']
    WHEN 'documents_pending' THEN ARRAY['under_review']
    WHEN 'under_review' THEN ARRAY['ready_to_sign']
    WHEN 'ready_to_sign' THEN ARRAY['signed']
    WHEN 'signed' THEN ARRAY['archived']
    ELSE ARRAY[]::text[]
  END;

  IF NOT (NEW.status::text = ANY(allowed)) THEN
    RAISE EXCEPTION 'Invalid status transition: % → %', OLD.status, NEW.status;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS enforce_case_status ON cases;
CREATE TRIGGER enforce_case_status
  BEFORE UPDATE OF status ON cases
  FOR EACH ROW EXECUTE FUNCTION enforce_status_transition();

-- ============================================================
-- FIX 3: Missing UPDATE policies
-- ============================================================

-- Notaries: owner can update their office
DROP POLICY IF EXISTS "update_notary" ON notaries;
CREATE POLICY "update_notary" ON notaries FOR UPDATE
  USING (owner_id = auth.uid());

-- Documents: office members can update (e.g., mark as final)
DROP POLICY IF EXISTS "update_documents" ON documents;
CREATE POLICY "update_documents" ON documents FOR UPDATE
  USING (notary_id IN (SELECT notary_id FROM profiles WHERE id = auth.uid()));

-- Templates: office members can update custom templates
DROP POLICY IF EXISTS "update_templates" ON templates;
CREATE POLICY "update_templates" ON templates FOR UPDATE
  USING (notary_id IN (SELECT notary_id FROM profiles WHERE id = auth.uid()));

-- ============================================================
-- FIX 4: Storage bucket & policies
-- ============================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'documents',
  'documents',
  false,
  10485760, -- 10 MB
  ARRAY['application/pdf', 'image/jpeg', 'image/png', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
)
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Storage: upload (scoped to authenticated users)
DROP POLICY IF EXISTS "upload_docs" ON storage.objects;
CREATE POLICY "upload_docs" ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'documents' AND auth.role() = 'authenticated');

-- Storage: read (scoped to authenticated users)
DROP POLICY IF EXISTS "read_docs" ON storage.objects;
CREATE POLICY "read_docs" ON storage.objects FOR SELECT
  USING (bucket_id = 'documents' AND auth.role() = 'authenticated');

-- Storage: delete (scoped to authenticated users)
DROP POLICY IF EXISTS "delete_docs" ON storage.objects;
CREATE POLICY "delete_docs" ON storage.objects FOR DELETE
  USING (bucket_id = 'documents' AND auth.role() = 'authenticated');

-- ============================================================
-- FIX 5: Add property_value constraint
-- ============================================================
ALTER TABLE cases DROP CONSTRAINT IF EXISTS positive_property_value;
ALTER TABLE cases ADD CONSTRAINT positive_property_value 
  CHECK (property_value IS NULL OR property_value >= 0);

-- ============================================================
-- FIX 6: Strengthen password requirements (config-only)
-- In Supabase Dashboard > Auth > Settings:
--   minimum_password_length = 8
--   password_requirements = "lower_upper_letters_digits"
-- ============================================================

-- Done. Verify with:
-- SELECT tablename, policyname FROM pg_policies ORDER BY tablename;
