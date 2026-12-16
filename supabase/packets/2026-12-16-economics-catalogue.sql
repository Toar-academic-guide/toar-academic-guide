-- #545. Mario only, after deployment. Save the before rows. Run with ON_ERROR_STOP.
-- Rehearsal rolls back. Replace only the final ROLLBACK with COMMIT for approved publication.
-- HUJI 321-7500 has its own formula scale. Reichman offers five published routes
-- and one manual gate. Keep all eight row identities and leave TAU 670 alone.
BEGIN ISOLATION LEVEL SERIALIZABLE;
SET LOCAL lock_timeout = '5s';

CREATE TEMP TABLE economics_clear ON COMMIT DROP AS
SELECT id, threshold_value FROM public.admission_thresholds
WHERE threshold_kind = 'sekhem' AND university_id = institution_id
  AND id = program_id || ':' || institution_id || ':' || university_id || ':sekhem'
  AND (
    (institution_id = 'huji' AND threshold_value = 660
      AND program_id IN ('economics', 'huji_economics'))
    OR (institution_id = 'reichman' AND threshold_value = 0
      AND program_id IN ('reichman_business', 'reichman_cs', 'reichman_economics',
                         'reichman_infosystems', 'reichman_law', 'reichman_psychology'))
  );
TABLE economics_clear;
SELECT * FROM public.admission_requirements WHERE id = 'haifa_economics:haifa' FOR UPDATE;
SELECT * FROM public.requirement_versions WHERE admission_requirement_id = 'haifa_economics:haifa';

DO $publish$
DECLARE
  affected integer;
  old_notes constant text[] := ARRAY['ציון פסיכומטרי מינימלי: 620', 'ממוצע בגרות מינימלי: 80'];
  -- Same reviewed text as issue370Corrections. https://admissions.haifa.ac.il/social-sciences/program/2482/
  notes constant text[] := ARRAY[
    'סכם 660 לפחות; 640–659 הוא טווח המתנה.',
    'נדרשות מתמטיקה 4 יחידות בציון 80 או 5 יחידות בציון 60 לפחות, אנגלית ברמת בסיסי ועברית 120 למי שחייבים בסיווג. מסלול אופק הוא מסלול מותנה ונפרד.'
  ];
BEGIN
  UPDATE public.admission_thresholds t SET threshold_value = NULL
  FROM economics_clear c WHERE t.id = c.id AND t.threshold_value = c.threshold_value;
  GET DIAGNOSTICS affected = ROW_COUNT;
  IF affected <> 8 THEN RAISE EXCEPTION 'Expected two HUJI and six Reichman rows'; END IF;

  IF NOT EXISTS (SELECT 1 FROM public.admission_thresholds
      WHERE id = 'haifa_economics:haifa:haifa:sekhem' AND threshold_value = 660)
    OR (SELECT count(*) FROM public.requirement_versions
        WHERE admission_requirement_id = 'haifa_economics:haifa') <> 1 THEN
    RAISE EXCEPTION 'Haifa cutoff or version history changed';
  END IF;

  UPDATE public.admission_requirements SET specific_admission_notes = notes,
    review_status = 'reviewed', updated_at = now()
  WHERE id = 'haifa_economics:haifa' AND program_id = 'haifa_economics' AND institution_id = 'haifa'
    AND review_status = 'seeded' AND specific_admission_notes = old_notes
    AND updated_at = '2026-07-04T12:19:02.656611Z'::timestamptz;
  IF NOT FOUND THEN RAISE EXCEPTION 'Haifa seed row changed'; END IF;

  INSERT INTO public.requirement_versions
    (id, admission_requirement_id, version_number, duration_years, estimated_students_per_year,
     quantitative_min_requirement, english_min_requirement, admission_requirements,
     specific_admission_notes, program_description, source_snapshot)
  SELECT r.id || ':v2', r.id, 2, r.duration_years, r.estimated_students_per_year,
    r.quantitative_min_requirement, r.english_min_requirement, r.admission_requirements,
    r.specific_admission_notes, r.program_description,
    v.source_snapshot || jsonb_build_object('program', 'https://admissions.haifa.ac.il/social-sciences/program/2482/')
  FROM public.admission_requirements r JOIN public.requirement_versions v
    ON v.admission_requirement_id = r.id
  WHERE r.id = 'haifa_economics:haifa' AND v.id = r.id || ':v1'
    AND v.version_number = 1 AND v.specific_admission_notes = old_notes;
  IF NOT FOUND THEN RAISE EXCEPTION 'Unexpected Haifa v1'; END IF;
END;
$publish$;

SELECT t.id, t.threshold_value FROM public.admission_thresholds t JOIN economics_clear USING (id);
SELECT * FROM public.requirement_versions WHERE id = 'haifa_economics:haifa:v2';
ROLLBACK;
