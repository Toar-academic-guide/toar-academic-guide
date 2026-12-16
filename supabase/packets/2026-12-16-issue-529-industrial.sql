-- #529. Mario only, after production is READY on the merge commit.
-- Run the entire file per step. Change only the two settings below.
-- 1 backup: save the four result rows. All before_images must be NULL.
-- 2 apply: save the result including the fingerprint. No existing row is updated.
-- 3 verify: compare the output to apply. Rollback is optional and requires
-- the fingerprint from apply. It refuses drift, new dependent data or saved degrees.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
SET LOCAL timezone = 'UTC';
SET LOCAL myway.issue529_action = 'backup';
SET LOCAL myway.issue529_fingerprint = '';

CREATE TEMP TABLE ie529 (
  institution_id text PRIMARY KEY,
  program_id text UNIQUE NOT NULL,
  url text NOT NULL,
  note text NOT NULL
) ON COMMIT DROP;

INSERT INTO ie529 VALUES
  ('ruppin', 'ruppin_industrial_eng',
   'https://www.ruppin.ac.il/faculties/ba/industrial-engineering/application-requirements/',
   'בגרות מלאה או תעודה מוכרת מקבילה, ובנוסף אחת מהאפשרויות: ממוצע בגרות משוקלל עם בונוסים 100 לפחות; או ממוצע 98 עם מתמטיקה 5 יחידות בציון 80 לפחות או 4 יחידות בציון 95 לפחות; או פסיכומטרי רב־תחומי או בדגש כמותי 580 לפחות, או 570 לפחות עם ציון כמותי 120 לפחות; או ציון קבלה משולב 106 לפחות עם פסיכומטרי 550 לפחות. מתמטיקה: 5 יחידות בציון 70 לפחות או 4 יחידות בציון 85 לפחות; אחרת קורס קדם או מבחן פטור בציון 70 לפחות. פיזיקה: 5 יחידות בציון 70 לפחות; אחרת קורסי יסודות הפיזיקה, קורס קיץ או מבחן פטור. להנדסאים: ממוצע 80 לפחות בבחינות החיצוניות כולל הפרויקט, או ממוצע פשוט 85 לפחות בקורסי ההנדסאות.'),
  ('hit', 'hit_industrial_eng',
   'https://www.hit.ac.il/academic/industrial_engineering_and_tech_management/bsc/',
   'בגרות מלאה ופסיכומטרי או פסיכוטכני 550 לפחות. תנאי פטור: ממוצע בגרות משוקלל 102 לפחות, הנדסאי עם ממוצע חיצוני 80 לפחות, או גיל 30 ומעלה. מתמטיקה: 5 יחידות בציון 70 לפחות או 4 יחידות בציון 80 לפחות; אחרת מכינה בציון 80 לפחות. פיזיקה: 3 יחידות בציון 70 לפחות; אחרת מכינה בציון 70 לפחות. מועמדים מעל גיל 30 עוברים מכינת השלמה במתמטיקה, בפיזיקה וביסודות המחשב.'),
  ('shenkar', 'shenkar_industrial_eng',
   'https://www.shenkar.ac.il/engineering/bachelors/industrial_engineering_management/admission/',
   'בלי פסיכומטרי: תעודת בגרות בממוצע 90 לפחות כולל בונוסים, עם מתמטיקה 4 יחידות בציון 85 לפחות או 5 יחידות בציון 75 לפחות. עם פסיכומטרי: ממוצע בגרות 90 לפחות כולל בונוסים וציון פסיכומטרי 620 לפחות, עם ציון כמותי 110 לפחות. להנדסאים: ממוצע 90 לפחות בבחינות החיצוניות ובפרויקט הגמר. המתקבלים משתתפים בקורס קיץ במתמטיקה ופיזיקה ונדרשים לציון עובר.'),
  ('sce', 'sce_industrial_eng',
   'https://www.sce.ac.il/academic-units1/beersheva/engineering/industrial-engineering',
   'בגרות מלאה; פסיכומטרי או פסיכוטכני בציון מעל 560; מתמטיקה 5 יחידות בציון מעל 70 או 4 יחידות בציון מעל 80.');

-- The only valid before-image is absence. Capture the exact inserted rows,
-- including timestamps, to distinguish this publication from a replacement.
CREATE TEMP VIEW ie529_state AS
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
FROM ie529 e LEFT JOIN public.programs p ON p.id = e.program_id;

DO $packet$
DECLARE
  action text := current_setting('myway.issue529_action');
  fingerprint text;
BEGIN
  IF action NOT IN ('backup','apply','verify','rollback') THEN
    RAISE EXCEPTION 'Unknown #529 action';
  END IF;
  IF action = 'backup' THEN RETURN; END IF;
  IF action IN ('apply','rollback') THEN
    LOCK TABLE public.programs, public.program_institutions, public.admission_requirements,
      public.source_urls, public.requirement_versions IN SHARE ROW EXCLUSIVE MODE;
  END IF;
  IF (SELECT count(*) FROM ie529 e JOIN public.institutions i ON i.id = e.institution_id) <> 4 THEN
    RAISE EXCEPTION 'Missing #529 institutions';
  END IF;

  IF action = 'apply' THEN
    IF EXISTS (SELECT FROM public.programs p JOIN ie529 e ON p.id = e.program_id
               OR (p.institution_id = e.institution_id AND p.name = 'הנדסת תעשייה וניהול')) THEN
      RAISE EXCEPTION 'Existing programme or ID collision';
    END IF;
    INSERT INTO public.programs (id, institution_id, institution_name, name, type, category,
      admission_type, is_listed, riasec_r, riasec_i, riasec_a, riasec_s, riasec_e, riasec_c)
    SELECT e.program_id, i.id, i.name, 'הנדסת תעשייה וניהול', 'academic', 'הנדסה',
      'requirements', true, 3, 2, 0, 1, 3, 4
    FROM ie529 e JOIN public.institutions i ON i.id = e.institution_id;

    INSERT INTO public.program_institutions (program_id,institution_id)
    SELECT program_id,institution_id FROM ie529;

    INSERT INTO public.admission_requirements (id,program_id,institution_id,specific_admission_notes)
    SELECT program_id || ':' || institution_id, program_id, institution_id, ARRAY[note] FROM ie529;

    INSERT INTO public.source_urls (id, admission_requirement_id, program_id, institution_id, kind, url)
    SELECT r.id || ':program', r.id, r.program_id, r.institution_id, 'program', e.url
    FROM public.admission_requirements r JOIN ie529 e USING (program_id);

    INSERT INTO public.requirement_versions (id, admission_requirement_id, version_number,
      specific_admission_notes, source_snapshot)
    SELECT r.id || ':v1', r.id, 1, r.specific_admission_notes, jsonb_build_object('program', e.url)
    FROM public.admission_requirements r JOIN ie529 e USING (program_id);
  END IF;

  IF (SELECT count(DISTINCT e.program_id) FROM ie529 e
      JOIN public.programs p ON p.id=e.program_id AND p.institution_id=e.institution_id
      JOIN public.program_institutions l USING (program_id)
      JOIN public.admission_requirements r USING (program_id)
      JOIN public.source_urls s ON s.admission_requirement_id=r.id AND s.program_id=r.program_id
      JOIN public.requirement_versions v ON v.admission_requirement_id=r.id
      WHERE p.is_listed AND p.name='הנדסת תעשייה וניהול' AND p.admission_type='requirements'
        AND l.institution_id=e.institution_id AND r.institution_id=e.institution_id
        AND r.specific_admission_notes=ARRAY[e.note] AND s.kind='program' AND s.url=e.url
        AND s.institution_id=e.institution_id AND v.version_number=1
        AND v.specific_admission_notes=ARRAY[e.note]) <> 4 THEN
    RAISE EXCEPTION 'Incomplete or changed #529 records';
  END IF;

  IF action = 'rollback' THEN
    PERFORM 1 FROM public.programs p JOIN ie529 e ON p.id=e.program_id FOR UPDATE OF p;
    PERFORM 1 FROM public.admission_requirements r JOIN ie529 e USING (program_id) FOR UPDATE OF r;
    SELECT md5(jsonb_agg(to_jsonb(t) ORDER BY t.program_id)::text) INTO fingerprint FROM ie529_state t;
    IF fingerprint IS DISTINCT FROM current_setting('myway.issue529_fingerprint')
       OR EXISTS (SELECT FROM public.saved_programs JOIN ie529 USING (program_id))
       OR EXISTS (SELECT FROM public.ingestion_sources JOIN ie529 USING (program_id))
       OR EXISTS (SELECT FROM public.admission_thresholds JOIN ie529 USING (program_id))
       OR EXISTS (SELECT FROM public.admissions_source_candidates JOIN ie529 USING (program_id))
       OR EXISTS (SELECT FROM public.admission_alternative_paths JOIN ie529 USING (program_id))
       OR EXISTS (SELECT FROM public.admission_facts JOIN ie529 USING (program_id))
       OR EXISTS (SELECT FROM public.review_items i JOIN public.admission_requirements r
                  ON r.id=i.admission_requirement_id JOIN ie529 e USING (program_id)) THEN
      RAISE EXCEPTION 'Fingerprint mismatch or dependent data. Stop and reconcile.';
    END IF;
    -- Only the fingerprinted links, requirements, sources and versions cascade.
    DELETE FROM public.programs p USING ie529 e WHERE p.id=e.program_id;
    IF EXISTS (SELECT FROM ie529_state WHERE before_image IS NOT NULL) THEN
      RAISE EXCEPTION 'Incomplete #529 rollback';
    END IF;
  END IF;
END
$packet$;

SELECT t.*, md5((SELECT jsonb_agg(to_jsonb(s) ORDER BY s.program_id)::text FROM ie529_state s)) AS fingerprint
FROM ie529_state t ORDER BY t.program_id;
DROP VIEW ie529_state;
COMMIT;
