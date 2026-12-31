-- Issue #582: Update Colman display name from legacy "מכללת ניהול – לימודים אקדמיים"
-- to "המסלול האקדמי המכללה למינהל". Safe to run repeatedly.
BEGIN;

UPDATE public.institutions
SET name = 'המסלול האקדמי המכללה למינהל',
    updated_at = now()
WHERE id = 'colman'
  AND name <> 'המסלול האקדמי המכללה למינהל';

UPDATE public.programs
SET institution_name = 'המסלול האקדמי המכללה למינהל',
    updated_at = now()
WHERE institution_id = 'colman'
  AND institution_name <> 'המסלול האקדמי המכללה למינהל';

COMMIT;
