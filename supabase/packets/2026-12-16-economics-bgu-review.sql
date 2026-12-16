-- #545. Mario only, after deployment. The reviewed rule hash is unchanged.
-- The old partial reviews lack the two controlled captures. Never approve those IDs.
-- First run the normal targeted freshness job with the new fixtures:
-- npm run admissions:freshness -- --target bgu-economics-live --target bgu-bgu_economics-live
-- This read-only guard returns only the two NEW pending reviews following exact replay.
-- Stop on any error. Do not write status, fingerprints or proof timestamps directly.
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
DO $review$
DECLARE
  candidate record;
  matched integer := 0;
BEGIN
  FOR candidate IN
    SELECT s.source_id, r.id, s.normalized_decision_payload
    FROM (VALUES
      ('bgu-economics-live', '4e684978c8c40b68e2568528b6ebfd3d9acb83b8132211a9217e3e9beae4b31a'),
      ('bgu-bgu_economics-live', 'ba1b35d6566a52b702d1dbcf5563d209b78dc8ffd048b66532cef58f35d18e69')
    ) expected(source_id, fingerprint)
    JOIN public.source_freshness_states s USING (source_id)
    JOIN public.review_items r ON r.id = s.latest_review_item_id
    WHERE s.status = 'changed_needs_review' AND s.capability = 'decision_capable'
      AND s.proof_level = 'exact_official' AND s.decision_provenance = 'verified_derivation'
      AND s.reviewed_source_fingerprint = 'sha256:4484cf94ded9f5430b2a25f0ff0120a61d5571826003601a62417746fa5e2ad8'
      AND s.normalized_fingerprint = expected.fingerprint
      AND s.last_successful_check_at = s.last_checked_at
      AND r.status = 'pending' AND r.target_field = 'sourceFreshness'
      AND r.proposed_value->>'sourceId' = s.source_id
      AND r.proposed_value->>'normalizedFingerprint' = s.normalized_fingerprint
      AND r.proposed_value->'normalizedDecisionPayload' = s.normalized_decision_payload
  LOOP
    matched := matched + 1;
    RAISE NOTICE '% pending review %: %', candidate.source_id, candidate.id, candidate.normalized_decision_payload;
  END LOOP;
  IF matched <> 2 THEN RAISE EXCEPTION 'Stop. Both aliases require a matching exact replay and pending review'; END IF;
END;
$review$;
ROLLBACK;
-- After inspecting BOTH results, use the existing audited approval path for each ID:
-- npm run admissions:approve-review -- <reviewItemId> --actor Mario
-- Repeat the targeted freshness job. Require fresh, decision_capable, exact_official
-- and last_exact_check_at = last_checked_at for both before reporting reactivation.
