-- #530. Only after a committed publication. Leave ROLLBACK unless authorized.
BEGIN;
SET LOCAL lock_timeout = '5s';
LOCK TABLE public.program_institutions, public.admission_requirements, public.requirement_versions,
  public.source_urls, public.admissions_source_candidates, public.admission_facts,
  public.admission_alternative_paths, public.review_items IN SHARE ROW EXCLUSIVE MODE;

CREATE TEMP TABLE inserted_530 ON COMMIT DROP AS
  SELECT id FROM political_science_530.after_requirements
  EXCEPT SELECT id FROM political_science_530.before_requirements;

DO $$
BEGIN
  IF (SELECT count(*) FROM political_science_530.after_requirements a
      JOIN public.admission_requirements r ON r.id = a.id
      JOIN public.program_institutions p ON p.institution_id = a.institution_id AND p.program_id = a.program_id
      JOIN political_science_530.after_versions b ON b.admission_requirement_id = a.id
      JOIN public.requirement_versions v ON v.id = b.id
      WHERE to_jsonb(r) = to_jsonb(a) AND to_jsonb(v) = to_jsonb(b)) <> 4
    OR EXISTS (SELECT FROM public.requirement_versions v JOIN political_science_530.after_versions b
        USING (admission_requirement_id) WHERE v.version_number > b.version_number)
    OR EXISTS (SELECT FROM public.admission_requirements r JOIN political_science_530.cards USING (institution_id)
        WHERE program_id = 'political_science' AND r.id NOT IN (SELECT id FROM political_science_530.after_requirements))
  THEN RAISE EXCEPTION 'Published rows changed, stop before recovery'; END IF;
  -- Never cascade through later evidence or detach reviews.
  IF EXISTS (SELECT FROM inserted_530 i WHERE
      EXISTS (SELECT FROM public.source_urls WHERE admission_requirement_id = i.id)
      OR EXISTS (SELECT FROM public.admissions_source_candidates WHERE admission_requirement_id = i.id)
      OR EXISTS (SELECT FROM public.admission_facts WHERE admission_requirement_id = i.id)
      OR EXISTS (SELECT FROM public.admission_alternative_paths WHERE admission_requirement_id = i.id)
      OR EXISTS (SELECT FROM public.review_items WHERE admission_requirement_id = i.id)
      OR EXISTS (SELECT FROM public.requirement_versions WHERE admission_requirement_id = i.id AND id <> i.id || ':issue530'))
  THEN RAISE EXCEPTION 'Dependent records exist, stop before recovery'; END IF;
END $$;

DELETE FROM public.requirement_versions WHERE id IN (SELECT id FROM political_science_530.after_versions);
DELETE FROM public.admission_requirements WHERE id IN (SELECT id FROM inserted_530);
UPDATE public.admission_requirements r SET specific_admission_notes = b.specific_admission_notes,
  program_description = b.program_description, updated_at = b.updated_at
FROM political_science_530.before_requirements b WHERE r.id = b.id;
DELETE FROM public.program_institutions WHERE program_id = 'political_science'
  AND institution_id IN (SELECT institution_id FROM political_science_530.cards
                         EXCEPT SELECT institution_id FROM political_science_530.before_links);
-- Retain the backup for inspection.
ROLLBACK;
