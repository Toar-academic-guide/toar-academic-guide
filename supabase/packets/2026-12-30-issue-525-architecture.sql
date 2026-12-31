-- #525. Proposed guarded SQL packet — DO NOT APPLY automatically.
-- Mario only, after production is READY on the merge commit and official pages are confirmed.
-- Run the entire file per step. Change only the two settings below.
-- 1 backup: save the three result rows. All before_images must be NULL.
-- 2 apply: save the result including the fingerprint. No existing row is updated.
-- 3 verify: compare the output to apply. Rollback is optional and requires
-- the fingerprint from apply. It refuses drift, new dependent data or saved degrees.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
SET LOCAL timezone = 'UTC';
SET LOCAL myway.issue525_action = 'backup';
SET LOCAL myway.issue525_fingerprint = '';

CREATE TEMP TABLE arch525 (
  institution_id text PRIMARY KEY,
  program_id text UNIQUE NOT NULL,
  duration_years integer,
  url text NOT NULL,
  notes text[] NOT NULL
) ON COMMIT DROP;

-- Haifa (5 years) and SCE (5 years) durations were verified on their official pages (2026-12-30).
-- Bezalel's /apply page does not state duration, so duration_years stays NULL pending confirmation.
-- Before applying, confirm in production that wizo does not already hold an architecture record.
INSERT INTO arch525 VALUES
  ('haifa', 'haifa_architecture', 5,
   'https://admissions.haifa.ac.il/nb-haifa-design/program/3014/',
   ARRAY[
     'סכם 560 ומעלה (טווח המתנה 521–559). מסלולים ללא פסיכומטרי: ממוצע 85 ומעלה במכינת אוניברסיטת חיפה; אפיק מיוחד למשרתי מילואים, זרועות הביטחון ומפונים עם תעודת בגרות מלאה; תואר ראשון קודם ממוסד מוכר.',
     'מבחן מעשי וריאיון קבלה — בכל המסלולים',
     'מבחן מעשי: 23.02.2027; ריאיון: 2–3.03.2027'
   ]),
  ('sce', 'sce_architecture', 5,
   'https://www.sce.ac.il/academic-units1/beersheva/design/architecture',
   ARRAY[
     'זכאות לבגרות. פסיכומטרי או פסיכוטכני 560 ומעלה. מתמטיקה: 3 יח״ל בציון 90, או 4 יח״ל בציון 80, או 5 יח״ל בציון 70.',
     'סדנת מיון וריאיון אישי',
     'סדנת מיון: 3.2.2027'
   ]),
  ('bezalel', 'bezalel_architecture', NULL,
   'https://bezalel.ac.il/department/architecture/apply',
   ARRAY[
     'סף ציונים לא פורסם',
     'תהליך הקבלה כולל לרוב בחינות מעשיות וראיונות אישיים',
     'ההרשמה לתשפ״ח נסגרת ב־20.1.2027'
   ]);

CREATE TEMP VIEW arch525_state AS
SELECT e.program_id, to_jsonb(p) AS before_image,
  (SELECT jsonb_agg(to_jsonb(l) ORDER BY l.institution_id)
   FROM public.program_institutions l WHERE l.program_id = e.program_id) AS links,
  (SELECT jsonb_agg(to_jsonb(r) ORDER BY r.id)
   FROM public.admission_requirements r WHERE r.program_id = e.program_id) AS requirements,
  (SELECT jsonb_agg(to_jsonb(s) ORDER BY s.id)
   FROM public.source_urls s WHERE s.program_id = e.program_id) AS sources,
  (SELECT jsonb_agg(to_jsonb(v) ORDER BY v.id)
   FROM public.requirement_versions v JOIN public.admission_requirements r ON r.id = v.admission_requirement_id
   WHERE r.program_id = e.program_id) AS versions
FROM arch525 e LEFT JOIN public.programs p ON p.id = e.program_id;

DO $packet$
DECLARE
  action text := current_setting('myway.issue525_action');
  fingerprint text;
BEGIN
  IF action NOT IN ('backup','apply','verify','rollback') THEN
    RAISE EXCEPTION 'Unknown #525 action';
  END IF;
  IF action = 'backup' THEN RETURN; END IF;
  IF action IN ('apply','rollback') THEN
    LOCK TABLE public.programs, public.program_institutions, public.admission_requirements,
      public.source_urls, public.requirement_versions IN SHARE ROW EXCLUSIVE MODE;
  END IF;
  IF (SELECT count(*) FROM arch525 e JOIN public.institutions i ON i.id = e.institution_id) <> 3 THEN
    RAISE EXCEPTION 'Missing #525 institutions';
  END IF;

  IF action = 'apply' THEN
    IF EXISTS (SELECT FROM public.programs p JOIN arch525 e ON p.id = e.program_id
               OR (p.institution_id = e.institution_id AND p.name = 'אדריכלות'))
       OR EXISTS (SELECT FROM public.programs p
                  WHERE p.institution_id = 'wizo' AND p.name ~ 'אדריכל|ארכיטקט') THEN
      RAISE EXCEPTION 'Existing programme, wizo architecture record, or ID collision';
    END IF;
    INSERT INTO public.programs (id, institution_id, institution_name, name, type, category,
      admission_type, is_listed, riasec_r, riasec_i, riasec_a, riasec_s, riasec_e, riasec_c)
    SELECT e.program_id, i.id, i.name, 'אדריכלות', 'academic', 'אדריכלות',
      'requirements', true, 3, 4, 5, 1, 2, 3
    FROM arch525 e JOIN public.institutions i ON i.id = e.institution_id;

    INSERT INTO public.program_institutions (program_id, institution_id)
    SELECT program_id, institution_id FROM arch525;

    INSERT INTO public.admission_requirements (id, program_id, institution_id, duration_years, specific_admission_notes)
    SELECT program_id || ':' || institution_id, program_id, institution_id, duration_years, notes FROM arch525;

    INSERT INTO public.source_urls (id, admission_requirement_id, program_id, institution_id, kind, url)
    SELECT r.id || ':program', r.id, r.program_id, r.institution_id, 'program', e.url
    FROM public.admission_requirements r JOIN arch525 e USING (program_id);

    INSERT INTO public.requirement_versions (id, admission_requirement_id, version_number,
      duration_years, specific_admission_notes, source_snapshot)
    SELECT r.id || ':v1', r.id, 1, r.duration_years, r.specific_admission_notes,
      jsonb_build_object('program', e.url)
    FROM public.admission_requirements r JOIN arch525 e USING (program_id);
  END IF;

  IF (SELECT count(DISTINCT e.program_id) FROM arch525 e
      JOIN public.programs p ON p.id = e.program_id AND p.institution_id = e.institution_id
      JOIN public.program_institutions l USING (program_id)
      JOIN public.admission_requirements r USING (program_id)
      JOIN public.source_urls s ON s.admission_requirement_id = r.id AND s.program_id = r.program_id
      JOIN public.requirement_versions v ON v.admission_requirement_id = r.id
      WHERE p.is_listed AND p.name = 'אדריכלות' AND p.admission_type = 'requirements'
        AND l.institution_id = e.institution_id AND r.institution_id = e.institution_id
        AND r.duration_years IS NOT DISTINCT FROM e.duration_years
        AND r.specific_admission_notes = e.notes AND s.kind = 'program' AND s.url = e.url
        AND s.institution_id = e.institution_id AND v.version_number = 1
        AND v.duration_years IS NOT DISTINCT FROM e.duration_years
        AND v.specific_admission_notes = e.notes) <> 3 THEN
    RAISE EXCEPTION 'Incomplete or changed #525 records';
  END IF;

  IF action = 'rollback' THEN
    PERFORM 1 FROM public.programs p JOIN arch525 e ON p.id = e.program_id FOR UPDATE OF p;
    PERFORM 1 FROM public.admission_requirements r JOIN arch525 e USING (program_id) FOR UPDATE OF r;
    SELECT md5(jsonb_agg(to_jsonb(t) ORDER BY t.program_id)::text) INTO fingerprint FROM arch525_state t;
    IF fingerprint IS DISTINCT FROM current_setting('myway.issue525_fingerprint')
       OR EXISTS (SELECT FROM public.saved_programs JOIN arch525 USING (program_id))
       OR EXISTS (SELECT FROM public.ingestion_sources JOIN arch525 USING (program_id))
       OR EXISTS (SELECT FROM public.admission_thresholds JOIN arch525 USING (program_id))
       OR EXISTS (SELECT FROM public.admissions_source_candidates JOIN arch525 USING (program_id))
       OR EXISTS (SELECT FROM public.admission_alternative_paths JOIN arch525 USING (program_id))
       OR EXISTS (SELECT FROM public.admission_facts JOIN arch525 USING (program_id))
       OR EXISTS (SELECT FROM public.admission_target_transitions JOIN arch525 USING (program_id))
       OR EXISTS (SELECT FROM public.admission_alert_subscriptions JOIN arch525 USING (program_id))
       OR EXISTS (SELECT FROM public.admission_operational_proof_values JOIN arch525 USING (program_id))
       OR EXISTS (SELECT FROM public.review_items i JOIN public.admission_requirements r
                  ON r.id = i.admission_requirement_id JOIN arch525 e USING (program_id)) THEN
      RAISE EXCEPTION 'Fingerprint mismatch or dependent data. Stop and reconcile.';
    END IF;
    -- Only the fingerprinted links, requirements, sources and versions cascade.
    DELETE FROM public.programs p USING arch525 e WHERE p.id = e.program_id;
    IF EXISTS (SELECT FROM arch525_state WHERE before_image IS NOT NULL) THEN
      RAISE EXCEPTION 'Incomplete #525 rollback';
    END IF;
  END IF;
END
$packet$;

SELECT t.*, md5((SELECT jsonb_agg(to_jsonb(s) ORDER BY s.program_id)::text FROM arch525_state s)) AS fingerprint
FROM arch525_state t ORDER BY t.program_id;
DROP VIEW arch525_state;
COMMIT;
