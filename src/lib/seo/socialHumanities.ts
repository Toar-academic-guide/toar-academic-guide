import { catalogueAdmissionRequirements } from '@/lib/catalogueDisplayText';
import { withBet } from '@/lib/hebrew';
import type { getPublicSubjectHub } from '@/lib/publicCatalogueLinks';
import type { CatalogueProgram } from '@/types/catalogue';

export type SocialHumanitiesSubject = NonNullable<Awaited<ReturnType<typeof getPublicSubjectHub>>>;

function institutionName(subject: SocialHumanitiesSubject, program: CatalogueProgram) {
  return (
    subject.institutions.find(({ id }) => id === program.institutionId)?.name ?? program.institution
  );
}

export function socialHumanitiesDescription(subject: SocialHumanitiesSubject) {
  const { programs } = subject.hub;
  if (programs.length === 1) {
    return `תואר רב תחומי (B.A.) במדעי החברה והרוח: תנאי קבלה ${withBet(institutionName(subject, programs[0]))}, ממוצע בגרות בלי פסיכומטרי ובדיקת סיכויי קבלה בחינם ב-MyWay.`;
  }

  // A different set of institutions with the same count must not inherit the approved names.
  const members = programs
    .map(({ institutionId }) => institutionId)
    .sort()
    .join(',');
  const intro = `תואר רב תחומי (B.A.) ב-${programs.length} מוסדות: תנאי קבלה`;
  if (members === 'achva,bgu,haifa,huji,tau') {
    return `${intro} באוניברסיטאות תל אביב, חיפה, בן-גוריון והעברית ובמכללה האקדמית אחוה, מסלולים בלי פסיכומטרי ובדיקה חינמית ב-MyWay.`;
  }
  const providers =
    members === 'achva,haifa,tau' ? ' באוניברסיטאות תל אביב וחיפה ובמכללה האקדמית אחוה' : '';
  return `${intro}${providers}, מסלולים בלי פסיכומטרי ובדיקת סיכויי קבלה בחינם ב-MyWay.`;
}

// Card notes can combine several routes in a single sentence. Keep the card's
// conditions together, including units, ranges and qualifications.
function admissionCells(program: CatalogueProgram, institution: string) {
  const detail = program.institutionDetails?.find(
    (entry) =>
      entry.institutionName === institution || entry.institutionName === program.institution,
  );
  const notes = catalogueAdmissionRequirements(
    detail?.specificAdmissionNotes,
    program.admissionRequirements,
  );
  const score: string[] = [];
  const bagrut: string[] = [];
  const other: string[] = [];
  for (const note of notes) {
    for (const clause of note.split(/;|\.(?=\s|$)| ו(?=מכינה )/)) {
      const text = clause
        .trim()
        .replace(/^קבלה על סמך בגרות: ממוצע /, 'ממוצע בגרות ')
        .replace(/^קיימים גם אפיקי /, '')
        .replace(/^פסיכומטרי או סכם /, 'סכם או פסיכומטרי ')
        .replace(/^(?:בלי|ללא) פסיכומטרי: /, '');
      if (!text || /באתר (?:המוסד|המכללה|האוניברסיטה)|^מקור:|^נבדק|https?:/.test(text)) continue;
      if (/^(?:ציון התאמה|סכם|פסיכומטרי)/.test(text)) score.push(text);
      else if (/^(?:ממוצע בגרות (?!ללא בונוסים)|תעודת בגרות מלאה בממוצע)/.test(text))
        bagrut.push(text);
      else other.push(text);
    }
  }
  return [score, bagrut, other].map((parts) => parts.join('; '));
}

export function socialHumanitiesRows(subject: SocialHumanitiesSubject) {
  return subject.hub.programs.map((program) => {
    const institution = institutionName(subject, program);
    return {
      institution,
      path: `/programs/${encodeURIComponent(program.id)}`,
      cells: [program.name, ...admissionCells(program, institution)],
    };
  });
}
