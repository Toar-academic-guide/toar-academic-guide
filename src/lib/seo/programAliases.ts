export const PROGRAM_CANONICAL_ALIASES: Readonly<Record<string, string>> = {
  mon_12220696298_graphic_design: 'beit_berl_art_teaching',
  danon_cs: 'danon_culinary',
  mta_cs: 'tlvyaffo_cs',
  colman_law: 'colmgmt_law',
  colman_business: 'colmgmt_business',
  colman_cs: 'colmgmt_cs',
  beit_zvi_acting: 'beit_zvi_cs',
  bishulim_culinary: 'bishulim_cs',
  wingate_physical_ed: 'wingate_cs',
  nativ_acting: 'nativ_graphic_design',
  jerusalem_academy_graphic_design: 'jerusalem_academy_dance',
  rubin_graphic_design: 'rubin_classical',
  givat_washington_medicine: 'mon_12341128804_medicine',
  tiltan_medicine: 'mon_12341137918_medicine',
};

/** Retired public URLs require HTTP redirects, including institution-only targets. */
export const PROGRAM_RETIREMENT_REDIRECTS: Readonly<Record<string, string>> = {
  mon_12220696298_graphic_design: '/programs/beit_berl_art_teaching',
  jerusalem_academy_graphic_design: '/programs/jerusalem_academy_dance',
  rubin_graphic_design: '/programs/rubin_classical',
  spieldocs_graphic_design: '/institutions/spieldocs',
  samspiegel_documentary: '/institutions/spieldocs',
  documentary: '/programs/cinema',
  kinneret_sound_eng: '/institutions/mon_12341101391',
  givat_washington_medicine: '/programs/mon_12341128804_medicine',
  tiltan_medicine: '/programs/mon_12341137918_medicine',
};

const INSTITUTION_PROGRAM_CANONICAL_ALIASES: Readonly<Record<string, string>> = {
  'medicine@bgu': 'bgu_medicine',
};

export function canonicalProgramId(id: string, institutionId?: string): string {
  return (
    (institutionId ? INSTITUTION_PROGRAM_CANONICAL_ALIASES[`${id}@${institutionId}`] : undefined) ??
    PROGRAM_CANONICAL_ALIASES[id] ??
    id
  );
}

export function canonicalProgramPath(id: string): string {
  return `/programs/${encodeURIComponent(canonicalProgramId(id))}`;
}
