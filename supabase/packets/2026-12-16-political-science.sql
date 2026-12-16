-- #530. Manual review only. Keep ROLLBACK unless separately authorized.
-- Adds four requirement records to the existing general subject. No new
-- programme IDs or calculator thresholds. Official readings and scale addendum:
-- https://github.com/Toar-academic-guide/toar-academic-guide/issues/530#issuecomment-7372992700
-- https://github.com/Toar-academic-guide/toar-academic-guide/issues/530#issuecomment-7373019907
BEGIN;
SET LOCAL lock_timeout = '5s';
LOCK TABLE public.programs, public.institutions, public.program_institutions,
  public.admission_requirements, public.requirement_versions IN SHARE ROW EXCLUSIVE MODE;

-- A previous publication must never lose its backup on replay.
CREATE SCHEMA political_science_530;
REVOKE ALL ON SCHEMA political_science_530 FROM PUBLIC;
CREATE TABLE political_science_530.cards (
  institution_id text PRIMARY KEY, institution_name text NOT NULL,
  programme text NOT NULL, notes text[] NOT NULL
);
INSERT INTO political_science_530.cards VALUES
  ('huji', 'האוניברסיטה העברית בירושלים', 'מדע המדינה (דו־חוגי)',
    ARRAY['ממוצע בגרות 100 לפחות, לפי חישוב הממוצע של האוניברסיטה העברית; אנגלית ברמת בסיסי (ציון 85)',
          'פסיכומטרי 600 לפחות וזכאות לבגרות; או ציון משוקלל של פסיכומטרי ובגרות 17.500 לפחות']),
  ('ariel', 'אוניברסיטת אריאל', 'מזרח תיכון ומדעי המדינה (דו־חוגי)',
    ARRAY['ממוצע בגרות 85; בממוצע 80–85 זימון לראיון אישי; סיווג רמה באנגלית 85 לפחות',
          'ציון קבלה משולב 530']),
  ('ashkelon', 'המכללה האקדמית אשקלון', 'פוליטיקה וממשל',
    ARRAY['זכאות לבגרות בממוצע 80 לפחות; בממוצע 77–79.99 קבלה בתנאי שנה א׳; אנגלית ברמת בסיסי (ציון 85 לפחות)']),
  ('hadassah', 'המרכז האקדמי הרב תחומי ירושלים', 'ממשל, תקשורת ודיפלומטיה',
    ARRAY['ממוצע בגרות 80 לפחות וראיון קבלה (ראש החוג רשאי לדרוש גם מבחן תי״ל); מבחן אמי״ר או אמירם באנגלית',
          'ציון מתאם 470 לפחות, בלי ראיון קבלה']);

CREATE TABLE political_science_530.before_links AS
  SELECT p.* FROM public.program_institutions p JOIN political_science_530.cards USING (institution_id)
  WHERE program_id = 'political_science';
CREATE TABLE political_science_530.before_requirements AS
  SELECT r.* FROM public.admission_requirements r JOIN political_science_530.cards USING (institution_id)
  WHERE program_id = 'political_science';

DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM public.programs WHERE id = 'political_science'
      AND name = 'מדע המדינה' AND is_listed)
    OR (SELECT count(*) FROM public.institutions i JOIN political_science_530.cards c
        ON i.id = c.institution_id AND i.name = c.institution_name) <> 4 THEN
    RAISE EXCEPTION 'Unexpected political science programme or provider identity';
  END IF;
  -- Accept an existing empty seed record only. Never replace published notes.
  IF EXISTS (SELECT FROM political_science_530.before_requirements
      WHERE id <> 'political_science:' || institution_id OR review_status <> 'seeded'
      OR cardinality(admission_requirements) <> 0 OR cardinality(specific_admission_notes) <> 0
      OR coalesce(program_description, '') <> '') THEN
    RAISE EXCEPTION 'Existing requirements need reconciliation before publication';
  END IF;
END $$;

INSERT INTO public.program_institutions (program_id, institution_id)
SELECT 'political_science', institution_id FROM political_science_530.cards
ON CONFLICT (program_id, institution_id) DO NOTHING;

UPDATE public.admission_requirements r SET specific_admission_notes = c.notes,
  program_description = c.programme, updated_at = now()
FROM political_science_530.cards c
WHERE r.program_id = 'political_science' AND r.institution_id = c.institution_id;

INSERT INTO public.admission_requirements
  (id, program_id, institution_id, specific_admission_notes, program_description)
SELECT 'political_science:' || institution_id, 'political_science', institution_id, notes, programme
FROM political_science_530.cards
WHERE institution_id NOT IN (SELECT institution_id FROM political_science_530.before_requirements);

CREATE TABLE political_science_530.after_requirements AS
  SELECT r.* FROM public.admission_requirements r JOIN political_science_530.cards USING (institution_id)
  WHERE program_id = 'political_science';

INSERT INTO public.requirement_versions
  (id, admission_requirement_id, version_number, specific_admission_notes, program_description,
   duration_years, estimated_students_per_year, quantitative_min_requirement, english_min_requirement, source_snapshot)
SELECT r.id || ':issue530', r.id,
  (SELECT coalesce(max(v.version_number), 0) + 1 FROM public.requirement_versions v
   WHERE v.admission_requirement_id = r.id),
  r.specific_admission_notes, r.program_description, r.duration_years, r.estimated_students_per_year,
  r.quantitative_min_requirement, r.english_min_requirement,
  '{"packet":"https://github.com/Toar-academic-guide/toar-academic-guide/issues/530#issuecomment-7372992700","addendum":"https://github.com/Toar-academic-guide/toar-academic-guide/issues/530#issuecomment-7373019907"}'::jsonb
FROM political_science_530.after_requirements r;

CREATE TABLE political_science_530.after_versions AS
  SELECT v.* FROM public.requirement_versions v JOIN political_science_530.after_requirements r
    ON v.id = r.id || ':issue530';

DO $$
BEGIN
  IF (SELECT count(*) FROM political_science_530.after_requirements r
      JOIN political_science_530.cards c USING (institution_id)
      JOIN public.program_institutions p USING (program_id, institution_id)
      JOIN political_science_530.after_versions v ON v.admission_requirement_id = r.id
      WHERE r.specific_admission_notes = c.notes AND r.program_description = c.programme) <> 4 THEN
    RAISE EXCEPTION 'Incomplete political science publication';
  END IF;
END $$;
TABLE political_science_530.after_requirements;
ROLLBACK;
