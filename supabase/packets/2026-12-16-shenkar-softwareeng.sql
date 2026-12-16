-- #549. Operator only, after the merged commit is READY. Run the entire file
-- once per mode. Save the backup result externally before changing the mode.
-- backup: all five arrays must be empty (new identity, no existing rows edited).
-- apply: inserts the six seed rows and verifies before commit. Save the result.
-- verify: checks the committed rows. rollback: restores absence only if unchanged.
-- Run as the catalogue owner, with full row visibility. Never disable constraints.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
SET LOCAL row_security = off;
SET LOCAL issue549.mode = 'backup'; -- backup | apply | verify | rollback

CREATE TEMP VIEW issue549_snapshot AS
SELECT
  ARRAY(SELECT to_jsonb(p) FROM public.programs p
        WHERE p.id = 'shenkar_softwareeng') AS programs,
  ARRAY(SELECT to_jsonb(i) FROM public.program_institutions i
        WHERE i.program_id = 'shenkar_softwareeng') AS links,
  ARRAY(SELECT to_jsonb(r) FROM public.admission_requirements r
        WHERE r.program_id = 'shenkar_softwareeng' OR r.id = 'shenkar_softwareeng:shenkar') AS requirements,
  ARRAY(SELECT to_jsonb(s) FROM public.source_urls s
        WHERE s.program_id = 'shenkar_softwareeng'
           OR s.admission_requirement_id = 'shenkar_softwareeng:shenkar'
           OR s.id IN ('shenkar_softwareeng:shenkar:program', 'shenkar_softwareeng:shenkar:institution')
        ORDER BY s.id) AS sources,
  ARRAY(SELECT to_jsonb(v) FROM public.requirement_versions v
        WHERE v.admission_requirement_id = 'shenkar_softwareeng:shenkar'
           OR v.id = 'shenkar_softwareeng:shenkar:v1') AS versions;

DO $issue549$
DECLARE
  action CONSTANT text := current_setting('issue549.mode');
  pid CONSTANT text := 'shenkar_softwareeng';
  rid CONSTANT text := 'shenkar_softwareeng:shenkar';
  provider CONSTANT text := 'שנקר – הנדסה. עיצוב. אמנות';
  degree CONSTANT text := 'הנדסת תוכנה (B.Sc.)';
  program_url CONSTANT text := 'https://www.shenkar.ac.il/engineering/bachelors/software_engineering/admission/';
  institution_url CONSTANT text := 'https://www.shenkar.ac.il';
  notes CONSTANT text[] := ARRAY[
    'בכל המסלולים נדרשות 4 או 5 יחידות במתמטיקה והוכחת שליטה בעברית.',
    'עם פסיכומטרי: בגרות מלאה בממוצע 80 לפחות ופסיכומטרי 580 לפחות.',
    'ללא פסיכומטרי: בגרות מלאה בממוצע 90 לפחות.',
    'להנדסאים: ממוצע דיפלומה 80 לפחות בבחינות החיצוניות, פרויקט גמר ותעודת בגרות מלאה.',
    'על סמך לימודים אקדמיים: השלמת שנה מלאה בתואר מדעי רלוונטי בממוצע שנתי 75 לפחות וממוצע בגרות 70 לפחות.',
    'בכל המסלולים נדרשים מבחני סיווג במתמטיקה ובפיזיקה. אם לא עברתם מבחן, עליכם להשתתף בקורס ״רמה 0״ של שנקר באותו מקצוע ולקבל ציון 65 לפחות.',
    'ועדת חריגים תבחן במקרים מיוחדים את קבלתכם גם אם אינכם עומדים בתנאים.'
  ];
  snapshot CONSTANT jsonb := jsonb_build_object(
    'program', program_url, 'institution', institution_url, 'calculator', ''
  );
  state record;
BEGIN
  IF action NOT IN ('backup', 'apply', 'verify', 'rollback') THEN
    RAISE EXCEPTION 'Unknown issue549 mode';
  END IF;
  IF action = 'backup' THEN RETURN; END IF;

  IF NOT EXISTS (SELECT FROM public.institutions WHERE id = 'shenkar' AND name = provider FOR SHARE)
     OR EXISTS (SELECT FROM public.programs WHERE institution_id = 'shenkar'
                AND name IN (degree, 'הנדסת תוכנה') AND id <> pid) THEN
    RAISE EXCEPTION 'Unexpected provider or duplicate Shenkar programme';
  END IF;

  IF action = 'apply' THEN
    SELECT * INTO state FROM issue549_snapshot;
    IF cardinality(state.programs || state.links || state.requirements || state.sources || state.versions) <> 0 THEN
      RAISE EXCEPTION 'Expected empty #549 backup, refusing to overwrite catalogue rows';
    END IF;

    INSERT INTO public.programs
      (id, name, institution_id, institution_name, type, category, admission_type, is_listed,
       riasec_r, riasec_i, riasec_a, riasec_s, riasec_e, riasec_c)
    VALUES (pid, degree, 'shenkar', provider, 'academic', 'הנדסה', 'requirements', true, 3, 3, 3, 3, 3, 3);
    INSERT INTO public.program_institutions (program_id, institution_id) VALUES (pid, 'shenkar');
    INSERT INTO public.admission_requirements
      (id, program_id, institution_id, duration_years, estimated_students_per_year, specific_admission_notes)
    VALUES (rid, pid, 'shenkar', 4, '', notes);
    INSERT INTO public.source_urls (id, admission_requirement_id, institution_id, program_id, kind, url)
    VALUES (rid || ':program', rid, 'shenkar', pid, 'program', program_url),
           (rid || ':institution', rid, 'shenkar', pid, 'institution', institution_url);
    INSERT INTO public.requirement_versions
      (id, admission_requirement_id, version_number, duration_years, estimated_students_per_year,
       specific_admission_notes, source_snapshot)
    VALUES (rid || ':v1', rid, 1, 4, '', notes, snapshot);
  END IF;

  -- Lock the parent rows before checking dependent records and any rollback.
  PERFORM FROM public.programs WHERE id = pid FOR UPDATE;
  PERFORM FROM public.admission_requirements WHERE program_id = pid FOR UPDATE;
  PERFORM FROM public.program_institutions WHERE program_id = pid FOR UPDATE;
  PERFORM FROM public.source_urls WHERE program_id = pid FOR UPDATE;
  PERFORM FROM public.requirement_versions WHERE admission_requirement_id = rid FOR UPDATE;

  SELECT * INTO state FROM issue549_snapshot;
  IF ARRAY[cardinality(state.programs), cardinality(state.links), cardinality(state.requirements),
           cardinality(state.sources), cardinality(state.versions)] <> ARRAY[1,1,1,2,1]
     OR NOT EXISTS (
       SELECT FROM public.programs p WHERE p.id = pid AND p.name = degree
        AND p.institution_id = 'shenkar' AND p.institution_name = provider
        AND p.type = 'academic' AND p.category = 'הנדסה' AND p.admission_type = 'requirements'
        AND p.is_listed AND NOT p.is_tau_engineering
        AND ARRAY[p.riasec_r,p.riasec_i,p.riasec_a,p.riasec_s,p.riasec_e,p.riasec_c] = ARRAY[3,3,3,3,3,3]
     )
     OR NOT EXISTS (SELECT FROM public.program_institutions WHERE program_id = pid AND institution_id = 'shenkar')
     OR NOT EXISTS (
       SELECT FROM public.admission_requirements r
       JOIN public.requirement_versions v ON v.admission_requirement_id = r.id
       WHERE r.id = rid AND r.program_id = pid AND r.institution_id = 'shenkar' AND r.review_status = 'seeded'
         AND r.duration_years = 4 AND r.estimated_students_per_year = ''
         AND r.quantitative_min_requirement IS NULL AND r.english_min_requirement IS NULL
         AND r.admission_requirements = '{}' AND r.specific_admission_notes = notes AND r.program_description IS NULL
         AND v.id = rid || ':v1' AND v.version_number = 1 AND v.source_snapshot = snapshot
         AND v.duration_years = 4 AND v.estimated_students_per_year = ''
         AND v.quantitative_min_requirement IS NULL AND v.english_min_requirement IS NULL
         AND v.admission_requirements = '{}' AND v.specific_admission_notes = notes AND v.program_description IS NULL
     )
     OR (SELECT count(*) FROM public.source_urls s WHERE s.program_id = pid AND s.institution_id = 'shenkar'
         AND s.admission_requirement_id = rid AND s.id = rid || ':' || s.kind::text
         AND ((s.kind = 'program' AND s.url = program_url) OR
              (s.kind = 'institution' AND s.url = institution_url))) <> 2
     OR EXISTS (SELECT FROM public.admission_thresholds WHERE program_id = pid)
     OR EXISTS (SELECT FROM public.admission_facts WHERE program_id = pid OR admission_requirement_id = rid)
     OR EXISTS (SELECT FROM public.admission_alternative_paths WHERE program_id = pid OR admission_requirement_id = rid)
     OR EXISTS (SELECT FROM public.admissions_source_candidates WHERE program_id = pid OR admission_requirement_id = rid)
  THEN
    RAISE EXCEPTION 'Shenkar catalogue does not match #549 seed; transaction cancelled';
  END IF;

  IF action = 'rollback' THEN
    -- Refuse cascades or SET NULL on non-packet rows. RESTRICT constraints remain active.
    IF EXISTS (SELECT FROM public.saved_programs WHERE program_id = pid)
       OR EXISTS (SELECT FROM public.ingestion_sources WHERE program_id = pid)
       OR EXISTS (SELECT FROM public.review_items WHERE admission_requirement_id = rid) THEN
      RAISE EXCEPTION 'New references to #549; do not remove';
    END IF;
    DELETE FROM public.requirement_versions WHERE id = rid || ':v1';
    DELETE FROM public.source_urls WHERE program_id = pid;
    DELETE FROM public.admission_requirements WHERE id = rid;
    DELETE FROM public.program_institutions WHERE program_id = pid;
    DELETE FROM public.programs WHERE id = pid;
    SELECT * INTO state FROM issue549_snapshot;
    IF cardinality(state.programs || state.links || state.requirements || state.sources || state.versions) <> 0 THEN
      RAISE EXCEPTION 'Rollback did not restore the empty backup';
    END IF;
  END IF;
END;
$issue549$;

SELECT current_setting('issue549.mode') AS mode, to_jsonb(s) AS catalogue_snapshot FROM issue549_snapshot s;
DROP VIEW issue549_snapshot;
COMMIT;
