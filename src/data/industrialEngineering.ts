// Approved #529 order and labels. Only rows with an explicit admission cycle show one.
export const industrialPrograms = [
  { id: 'technion_industrial', name: 'הטכניון', cycle: 'חורף תשפ"ז' },
  { id: 'tau_industrial', name: 'אוניברסיטת תל אביב', cycle: 'סמסטר א׳ תשפ"ז' },
  { id: 'bgu_industrial', name: 'אוניברסיטת בן־גוריון בנגב' },
  { id: 'ariel_industrial_eng', name: 'אוניברסיטת אריאל' },
  {
    id: 'ruppin_industrial_eng',
    name: 'המרכז האקדמי רופין',
    cycle: 'תשפ״ז',
    titleName: 'המרכז האקדמי רופין',
  },
  {
    id: 'hit_industrial_eng',
    name: 'המכון הטכנולוגי חולון (HIT)',
    titleName: 'המכון הטכנולוגי חולון',
  },
  { id: 'shenkar_industrial_eng', name: 'שנקר', titleName: 'שנקר' },
  {
    id: 'sce_industrial_eng',
    name: 'המכללה האקדמית להנדסה סמי שמעון (SCE)',
    titleName: 'סמי שמעון (SCE)',
  },
];

export function industrialRows(programs: { id: string }[]) {
  return industrialPrograms.filter((row) => programs.some((program) => program.id === row.id));
}
