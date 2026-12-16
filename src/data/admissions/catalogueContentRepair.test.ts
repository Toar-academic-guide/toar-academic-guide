import { allPrograms, programsWithLegacyAdmissionFacts } from '@/data/degrees';
import type { AdmissionFact, Program } from '@/data/degrees/types';
import type { InstitutionId } from '@/data/institutions';
import { buildCatalogueSeed } from '@/db/seeds/catalogueSeed';
import { getRequirementsChecked } from '@/lib/requirementsChecked';
import { applyCatalogueContentRepair } from './catalogueContentRepair';
import repair from './catalogueContentRepair.json';
import { ISSUE_370_CORRECTIONS, ISSUE_370_REPAIR_IDS } from './issue370Corrections';
import { BGU_QUANTITATIVE_PROGRAMMES } from '@/server/admissions/bguQuantitativeRoutesPolicy';

describe('verified catalogue content repair', () => {
  it('presents the specific Bezalel degree without unrelated departmental rules or a fake calculator', () => {
    const program = allPrograms.find((row) => row.id === 'bezalel_graphic_design')!;
    expect(program).toMatchObject({
      name: 'תקשורת חזותית (B.Des.)',
      type: 'academic',
      awardedCredential: 'B.Des.',
      institutionId: 'bezalel',
    });
    const detail = program.institutionDetails![0];
    expect(detail).toMatchObject({
      durationYears: 4,
      programUrl: 'https://www.bezalel.ac.il/academics/bachelor_degree/viscom',
      officialCalculatorUrl: '',
    });
    expect(detail.calculatorUrl).toBeUndefined();
    expect(detail.programDescription).toBeUndefined();
    expect(detail.specificAdmissionNotes.join(' ')).toContain('5–10');
    expect(detail.specificAdmissionNotes.join(' ')).not.toMatch(
      /אדריכלות|תרבות חזותית|ממוצע בגרות 85/,
    );
    expect(program.thresholds).toBeUndefined();
  });

  it('keeps the Hadassah computer science route under the current institution', () => {
    const program = allPrograms.find((row) => row.id === 'mon_12220685569_cs')!;
    const reviewed = repair.requirements.find((row) => row.programId === program.id)!;
    const seed = buildCatalogueSeed();

    expect(reviewed.institutionId).toBe('hadassah');
    expect(program.institutionId).toBe('hadassah');
    expect(program.name).toBe('מדעי המחשב - המרכז האקדמי הרב תחומי ירושלים');
    expect(program.institutionDetails?.[0]?.specificAdmissionNotes).toEqual(reviewed.notes);
    expect(program.institutionDetails?.[0]?.admissionFacts).toEqual([]);
    expect(program.institutionDetails?.[0]?.admissionsSourceCandidates ?? []).toEqual([]);
    expect(program.institutionDetails?.[0]?.calculatorUrl).toBe(
      'https://www.jmc.ac.il/ללמוד-אצלנו/הרשמה-ללימודים/מחשבון-מתאם/',
    );
    expect(getRequirementsChecked(program.id, { id: 'hadassah' }, reviewed.notes)).toBeDefined();
    expect(seed.institutions.some((row) => row.id === 'mon_12220685569')).toBe(false);
    expect(seed.programInstitutions).toContainEqual({
      programId: program.id,
      institutionId: 'hadassah',
    });
    expect(seed.admissionRequirements.some((row) => row.id === `${program.id}:hadassah`)).toBe(
      true,
    );
  });

  it('matches BGU business administration copy to the reviewed quantitative routes', () => {
    const row = repair.requirements.find(
      (entry) => entry.programId === 'bgu_business' && entry.institutionId === 'bgu',
    )!;
    const policy = BGU_QUANTITATIVE_PROGRAMMES.business;
    expect(policy).toMatchObject({
      score: 620,
      minimumPsychometric: 600,
      alternate: { score: 640, psychometric: 570 },
      directAverage: 107,
      directPreparatoryAverage: 87,
    });
    const text = row.notes.join(' ');
    expect(text).toContain('כלכלה חד־מחלקתי – מנהל עסקים');
    expect(text).toContain(
      `סכם כמותי ${policy.score} לפחות וגם פסיכומטרי ${policy.minimumPsychometric} לפחות`,
    );
    expect(text).toContain(
      `סכם כמותי ${policy.alternate!.score} ופסיכומטרי ${policy.alternate!.psychometric} לפחות`,
    );
    expect(text).toContain(`ממוצע בגרות ${policy.directAverage} לפחות`);
    expect(text).toContain(`בממוצע ${policy.directPreparatoryAverage}`);
    expect(text).toContain('5 יחידות בציון 75 לפחות או 4 יחידות בציון 85 לפחות');
    expect(text).toContain('4 יחידות בציון 75 לפחות או 5 יחידות בציון 65 לפחות');
    expect(text).toContain('רכיב כמותי 130');
    expect(text).toContain('ציון עובר ב־4 או 5 יחידות');
    expect(text).toContain('אנגלית ברמת בסיסי ועברית ברמה ה׳');
    expect(text).toContain('מבוא למתמטיקה בסמסטר א׳');
    expect(text).toContain('4 יחידות בציון 75–84, 5 יחידות בציון 65–74');
    expect(text).toContain('25.08.2026');
    expect(text).toContain('ממליצה להירשם');
    expect(text).toContain('עד 20 נקודות');
    expect(text).not.toMatch(/580|בניהול|ניהול חד|ניהול דו|103|105/);
    expect(row.checkedAt).toBe('2026-10-29');
  });

  it.each([
    ['communication', '2026-10-21'],
    ['bgu_accounting', '2026-10-29'],
    ['bgu_business', '2026-10-29'],
  ])('keeps the approved BGU verification date for %s', (programId, checkedAt) => {
    expect(
      repair.requirements.find((row) => row.programId === programId && row.institutionId === 'bgu')!
        .checkedAt,
    ).toBe(checkedAt);
  });

  it.each(['braude', 'ort_braude', 'mon_12220708942'] as const)(
    'resolves the Braude CS requirements-checked footer for %s',
    (institutionId) => {
      const entry = repair.requirements.find((row) => row.programId === 'mon_12220708942_cs')!;
      expect(entry).toMatchObject({
        institutionId: 'mon_12220708942',
        checkedAt: '2026-10-21',
        sourceUrl: 'https://w3.braude.ac.il/intrested/',
      });
      expect(
        getRequirementsChecked(
          entry.programId,
          { id: institutionId as InstitutionId },
          entry.notes,
        ),
      ).toEqual({
        date: '21.10.2026',
        sourceUrl: 'https://w3.braude.ac.il/intrested/?utm_source=myway&utm_medium=referral',
      });
    },
  );

  it.each([
    [
      'ono_law',
      'ono',
      'https://www.ono.ac.il/curriculum/llb/',
      '2ea5e02446f90bb3c34fd480df1b11084bdd1b45133cebc8941c7f98d2888e8e',
      // Approved copy update, Amit via Jorje 2026-10-29 (sales-copy rows 39)
      5,
    ],
    [
      'colmgmt_cs',
      'colman',
      'https://www.colman.ac.il/academics/ba/b-a-admission/',
      '084c3ba35a4be7290448cd627a5db52a2d2ae0a50ea72d1017208eaadb4e3637',
      1,
    ],
  ] as const)(
    'stamps %s without changing its existing catalogue content',
    (id, institutionId, sourceUrl, sourceSha256, noteCount) => {
      const before = programsWithLegacyAdmissionFacts.find((program) => program.id === id)!;
      const notes = before.institutionDetails![0].specificAdmissionNotes;
      const row = repair.requirements.find(
        (item) => item.programId === id && item.institutionId === institutionId,
      );
      expect(row).toMatchObject({
        checkedAt: '2026-10-23',
        sourceUrl,
        sourceSha256,
        coverage: 'published_conditions',
        notes,
      });
      expect(notes).toHaveLength(noteCount);
      expect(applyCatalogueContentRepair(before)).toEqual(before);
      expect(getRequirementsChecked(id, { id: institutionId }, notes)).toEqual({
        date: '23.10.2026',
        sourceUrl: `${sourceUrl}?utm_source=myway&utm_medium=referral`,
      });
      expect(
        getRequirementsChecked(
          id,
          { id: institutionId },
          notes.map((note) => `${note} `),
        ),
      ).toBeUndefined();
    },
  );

  it('re-encodes and stamps the regular Haifa CS route', () => {
    const program = allPrograms.find((item) => item.id === 'haifa_cs')!;
    const notes = program.institutionDetails![0].specificAdmissionNotes;
    expect(notes).toEqual([
      'סכם 700 לפחות (תשפ״ז); ציונים 680–699 נמצאים בטווח ההמתנה ונבחנים בוועדת הקבלה החוגית.',
      'מתמטיקה: 4 יחידות בציון 90 לפחות או 5 יחידות בציון 75 לפחות.',
      'מסלול אופק ללא פסיכומטרי, החל מתשפ״ז: ממוצע בגרות משוקלל 105 לפחות, מתמטיקה 4 יחידות בציון 85 או 5 יחידות בציון 75 לפחות, ועמידה בדרישות השפה. נדרשים קורות חיים; הקבלה מותנית בהחלטת ועדת החוג ואינה מובטחת.',
      'נדרשת אנגלית ברמת טרום בסיסי לפחות ועברית 120 ביעלנט או במבחן הסיווג של האוניברסיטה, או השלמת קורס עברית באקדמיה במכינה.',
    ]);
    expect(notes).toHaveLength(4);
    expect(program.thresholds).toEqual({ haifa: 700 });
    expect(repair.requirements.find((row) => row.programId === program.id)).toMatchObject({
      institutionId: 'haifa',
      sourceUrl: 'https://admissions.haifa.ac.il/computer-information-science/program/3210/',
      sourceSha256: '7daea619ad71622a283aa2da04c7570d42b719c8d31e3c7ecfc35de1e6731b0d',
      checkedAt: '2026-10-30',
      coverage: 'published_conditions',
      notes: [notes[0], notes[1], notes[3]],
    });
    expect(getRequirementsChecked(program.id, { id: 'haifa' }, notes)).toEqual({
      date: '17.11.2026',
      sourceUrl:
        'https://admissions.haifa.ac.il/computer-information-science/program/3210/?utm_source=myway&utm_medium=referral',
    });
    expect(
      getRequirementsChecked(
        program.id,
        { id: 'haifa' },
        notes.map((note) => `${note} `),
      ),
    ).toBeUndefined();
  });

  it('re-encodes and stamps the regular Haifa psychology route', () => {
    const program = allPrograms.find((item) => item.id === 'haifa_psychology')!;
    const notes = program.institutionDetails![0].specificAdmissionNotes;
    expect(notes).toEqual([
      'סכם 650 לפחות; ציונים 630–649 נמצאים בטווח ההמתנה.',
      'נדרשת אנגלית ברמת טרום בסיסי לפחות ועברית 90 ביעלנט או במבחן הסיווג של האוניברסיטה, בקבלה על תנאי עד השלמה ל־120 בשנה א׳; אפשר גם להשלים קורס עברית באקדמיה במכינה.',
      'תוכנית פסיפס (מסלול נפרד עם החוג לפילוסופיה): סכם 680 לפחות + ראיון קבלה.',
    ]);
    expect(program.thresholds).toEqual({ haifa: 650 });
    expect(program.institutionDetails![0].admissionFacts ?? []).toEqual([]);
    expect(program.institutionDetails![0].admissionAlternativePaths ?? []).toEqual([]);
    expect(repair.requirements.find((row) => row.programId === program.id)).toMatchObject({
      institutionId: 'haifa',
      sourceUrl: 'https://admissions.haifa.ac.il/social-sciences/program/3268/',
      sourceSha256: 'ce3270195a0ee34608b949f6b2b698b69a4de9fcf80007721f99a915b2232476',
      checkedAt: '2026-10-24',
      coverage: 'published_conditions',
      notes,
    });
    expect(getRequirementsChecked(program.id, { id: 'haifa' }, notes)).toEqual({
      date: '24.10.2026',
      sourceUrl:
        'https://admissions.haifa.ac.il/social-sciences/program/3268/?utm_source=myway&utm_medium=referral',
    });
    expect(
      getRequirementsChecked(
        program.id,
        { id: 'haifa' },
        notes.map((note) => `${note} `),
      ),
    ).toBeUndefined();
  });

  it.each([
    [
      'afeka_ee',
      'undergraduates/',
      '6fa683075948f28ec51eac8dcf68b0c3c083f822f30a25b3d07ae9b6ba123a15',
    ],
    [
      'afeka_softwareeng',
      'admission-and-registration-in-science/',
      '8bea4f6cda19dc7178fc78b642767766121d05f3544bf5008b35a7bd398201dc',
    ],
    [
      'afeka_cs',
      'admission-and-registration-in-science/',
      '8bea4f6cda19dc7178fc78b642767766121d05f3544bf5008b35a7bd398201dc',
    ],
  ])('re-encodes and stamps %s without deriving cumulative floors', (id, path, sha) => {
    const program = allPrograms.find((item) => item.id === id)!;
    const notes = program.institutionDetails![0].specificAdmissionNotes;
    const original = programsWithLegacyAdmissionFacts.find((item) => item.id === id)!;
    expect(notes).toEqual(original.admissionRequirements);
    expect(notes).toEqual(program.admissionRequirements);
    expect(notes.join(' ')).not.toMatch(
      /ממוצע בגרות מינימלי|ציון פסיכומטרי מינימלי|550|תואר קודם|הנדסאי|בדרך לאפקה/,
    );
    expect(notes.join(' ')).toContain('4 יחידות בציון 85 לפחות או 5 יחידות בציון 75 לפחות');
    expect(notes.join(' ')).toContain('4 יחידות בציון 70 לפחות או 5 יחידות בציון 60 לפחות');
    expect(notes.join(' ')).toContain('כמותי 115 לפחות');
    expect(notes.join(' ')).toContain('זכאות לתעודת בגרות מלאה');
    expect(notes.join(' ')).toContain('מתחילים/בסיסי לפני תחילת הלימודים');
    expect(notes.join(' ')).toContain('4 יחידות בציון 80 לפחות או 5 יחידות בציון 70 לפחות');
    expect(notes.join(' ')).toContain('מכינה במתמטיקה בציון 70 לפחות');
    if (id === 'afeka_ee') {
      expect(notes).toHaveLength(3);
      expect(notes[1]).toContain('600 לפחות (רב־תחומי או בדגש כמותי) וגם כמותי 115 לפחות');
      for (const route of notes.slice(0, 2)) {
        expect(route).toContain('פיזיקה 5 יחידות בציון 60 לפחות או מכינה בפיזיקה בציון 70 לפחות');
      }
    } else {
      expect(notes).toHaveLength(6);
      expect(notes[0]).toContain('פיזיקה או מדעי המחשב 5 יחידות בציון 60 לפחות');
      expect(notes[1]).toContain(
        'ללא מקצוע מדעי מוגבר: מתמטיקה 4 יחידות בציון 90 לפחות או 5 יחידות בציון 80 לפחות',
      );
      expect(notes[2]).toContain('620 לפחות (רב־תחומי או בדגש כמותי) וגם כמותי 115 לפחות');
      expect(notes[3]).toContain('600 לפחות (רב־תחומי או בדגש כמותי) וגם כמותי 115 לפחות');
      expect(notes[3]).toContain(
        'פיזיקה 5 יחידות בציון 60 לפחות, או מקצוע מדעי אחר 5 יחידות בציון 70 לפחות',
      );
      expect(notes[3]).not.toContain('מדעי המחשב');
      for (const route of [notes[0], notes[3]]) {
        expect(route).toContain('מכינה בפיזיקה או ביסודות התכנות והחשיבה הלוגית בציון 70 לפחות');
      }
      expect(notes[4]).toContain('כימיה, ביולוגיה, אלקטרוניקה');
      expect(notes[4]).toContain('מדע חישובי ומדעי הנתונים');
    }
    expect(program.thresholds).toBeUndefined();
    expect(program.minimumBagrut).toBeUndefined();
    expect(program.minimumPsychometric).toBeUndefined();
    expect(program.institutionDetails![0].admissionFacts ?? []).toEqual([]);
    const sourceUrl = `https://www.afeka.ac.il/candidate/candidate-information-bsc/${path}`;
    expect(repair.requirements.find((row) => row.programId === id)).toMatchObject({
      institutionId: 'afeka',
      sourceUrl,
      sourceSha256: sha,
      checkedAt: '2026-10-24',
      coverage: 'published_conditions',
      notes,
    });
    expect(getRequirementsChecked(id, { id: 'afeka' }, notes)).toEqual({
      date: '24.10.2026',
      sourceUrl: `${sourceUrl}?utm_source=myway&utm_medium=referral`,
    });
    expect(
      getRequirementsChecked(
        id,
        { id: 'afeka' },
        notes.map((note) => `${note} `),
      ),
    ).toBeUndefined();
  });

  it.each(['hit_visual_comm'])('keeps the packet HOLD program %s unstamped', (id) => {
    expect(repair.requirements.some((row) => row.programId === id)).toBe(false);
  });

  it.each([
    ['law', 112, [/אנגלית 5 יחידות בציון 90 לפחות/]],
    ['biu_law', 112, [/אנגלית 5 יחידות בציון 90 לפחות/]],
    ['criminology', 98, [/דו־חוגי/, /תנאים של החוג הנוסף/]],
    ['biu_criminology', 98, [/דו־חוגי/, /תנאים של החוג הנוסף/]],
    [
      'biu_lifesciences',
      108,
      [
        /אחת משתי האפשרויות/,
        /מתמטיקה 5 יחידות בציון 85 לפחות/,
        /או מכפלת ציון המתמטיקה במספר היחידות של 320 לפחות ובנוסף שני מקצועות מדעיים שונים בהיקף 5 יחידות ובציון 80 לפחות בכל אחד/,
      ],
    ],
    [
      'biu_biotech',
      108,
      [
        /מכפלת ציון המתמטיקה במספר היחידות של 320 לפחות ובנוסף שני מקצועות מדעיים שונים בהיקף 5 יחידות ובציון 80 לפחות בכל אחד/,
      ],
    ],
    ['biu_computational_bio', 112, [/מתמטיקה 5 יחידות בציון 95 לפחות/]],
  ] as const)('publishes the תשפ״ז Bagrut-only contract for %s at BIU', (id, floor, gates) => {
    const row = repair.requirements.find(
      (item) => item.programId === id && item.institutionId === 'biu',
    )!;
    expect(row).toBeDefined();
    expect(row.checkedAt).toBe(id === 'biu_law' ? '2026-10-25' : '2026-10-23');
    expect(row.sourceUrl).toBe(
      id === 'biu_law'
        ? 'https://shoham.biu.ac.il/kabala/'
        : 'https://www.biu.ac.il/registration-and-admission/information/acceptance-no-psychometry',
    );
    const program = allPrograms.find((item) => item.id === id)!;
    const notes = program.institutionDetails!.find((detail) =>
      detail.institutionName.includes('בר-אילן'),
    )!.specificAdmissionNotes;
    expect(notes).toEqual(row.notes);
    const text = notes.join(' ');
    expect(text).toContain(`לתשפ״ז, ללא פסיכומטרי: ממוצע בגרות ${floor} לפחות`);
    expect(text).toMatch(/זכאות לתעודת בגרות/);
    expect(text).toMatch(/סיווג אנגלית 85 לפחות/);
    expect(text).toMatch(/עברית 105 לפחות למי שנדרשים לבחינת יע״ל/);
    expect(text).toMatch(/משולב.*מחשבון הקבלה הרשמי של בר־אילן/);
    expect(text).not.toMatch(/720|סכם\s*\d|משולב\s*\d|משוקלל\s*\d/);
    for (const gate of gates) expect(text).toMatch(gate);
    if (id === 'biu_lifesciences' || id === 'biu_biotech') {
      expect(text).toContain('ביולוגיה, ביוטכנולוגיה, מתמטיקה, כימיה, פיזיקה, הנדסה ומדעי המחשב');
      expect(text).toContain('מתמטיקה יכולה להיחשב כאחד משני המקצועות');
    }
  });

  it('seeds researched pairs present in the static catalogue without changing their keys', () => {
    const seed = buildCatalogueSeed();
    const seededIds = new Set(seed.programs.map((row) => row.id));
    expect(
      new Set(repair.requirements.map((row) => `${row.programId}:${row.institutionId}`)).size,
    ).toBe(repair.requirements.length);
    for (const row of repair.requirements) {
      // Live-only legacy rows are repaired in SQL, not reintroduced into the seed catalogue.
      if (!seededIds.has(row.programId)) continue;
      const id = `${row.programId}:${row.institutionId}`;
      const current = ISSUE_370_CORRECTIONS.find(
        (candidate) =>
          candidate.programId === row.programId && candidate.institutionId === row.institutionId,
      );
      expect(
        seed.admissionRequirements.find((item) => item.id === id),
        id,
      ).toMatchObject({
        specificAdmissionNotes: current?.notes ?? row.notes,
      });
      expect(
        seed.sourceUrls.find((item) => item.id === `${id}:program`),
        id,
      ).toMatchObject({
        url:
          current?.programUrl ??
          current?.sourceUrl ??
          ('programUrl' in row ? row.programUrl : row.sourceUrl),
      });
    }
  });

  it('keeps institution conditions separate and preserves calculation inputs', () => {
    const program = allPrograms.find((item) => item.id === 'communication')!;
    const unchanged = { ...program, id: 'unrelated' };
    expect(applyCatalogueContentRepair(unchanged)).toBe(unchanged);
    const result = applyCatalogueContentRepair(program);
    expect(result.thresholds).toBe(program.thresholds);
    expect(result.minimumBagrut).toBe(program.minimumBagrut);
    expect(result.minimumPsychometric).toBe(program.minimumPsychometric);
    expect(result.admissionRequirements).toBe(program.admissionRequirements);
    for (const detail of result.institutionDetails!) {
      const original = program.institutionDetails!.find(
        (item) => item.institutionName === detail.institutionName,
      )!;
      expect(detail.admissionFacts).toBe(original.admissionFacts);
      expect(detail.admissionAlternativePaths).toBe(original.admissionAlternativePaths);
    }
    const tau = result.institutionDetails!.find((item) =>
      item.institutionName.includes('תל אביב'),
    )!;
    expect(tau.specificAdmissionNotes).not.toEqual(
      result.institutionDetails!.find((item) => item.institutionName.includes('חיפה'))!
        .specificAdmissionNotes,
    );
  });

  it('retains excluded IDs for saved links and corrects verified course identities', () => {
    const byId = new Map(allPrograms.map((program) => [program.id, program]));
    for (const row of repair.excludedPrograms) {
      // Some withdrawn legacy rows exist only in the database, never re-create them in seeds.
      const legacy = { ...allPrograms[0], id: row.programId };
      expect(applyCatalogueContentRepair(legacy)).toMatchObject({
        id: row.programId,
        isListed: false,
      });
    }
    for (const row of repair.requirements) {
      if (row.identity) {
        expect(['academic', 'certificate']).toContain(row.identity.type);
        const input = byId.get(row.programId) ?? { ...allPrograms[0], id: row.programId };
        expect(applyCatalogueContentRepair(input)).toMatchObject(row.identity);
      }
    }
    expect(byId.get('mon_12341122982_graphic_design')).toMatchObject({
      name: 'הכשרת דולות',
      category: 'ליווי לידה',
      type: 'certificate',
    });
  });

  it('preserves every existing numeric rule, fact and alternative path across the content overlay', () => {
    for (const before of programsWithLegacyAdmissionFacts) {
      if (ISSUE_370_REPAIR_IDS.has(before.id) || before.id === 'bezalel_graphic_design') continue;
      const after = applyCatalogueContentRepair(before);
      expect(after.thresholds).toEqual(before.thresholds);
      expect(after.minimumBagrut).toBe(before.minimumBagrut);
      expect(after.minimumPsychometric).toBe(before.minimumPsychometric);
      expect(after.admissionRequirements).toEqual(before.admissionRequirements);
      for (const detail of before.institutionDetails ?? []) {
        const updated = after.institutionDetails!.find(
          (item) => item.institutionName === detail.institutionName,
        )!;
        const reviewedMath = updated.admissionsSourceCandidates?.some((source) =>
          source.id.endsWith(':math-source'),
        );
        const withoutMath = (facts: AdmissionFact[] = []) =>
          facts.filter(
            (fact) =>
              fact.field !== 'math_units' &&
              fact.field !== 'math_grade' &&
              !fact.groupKey?.startsWith('math_route/') &&
              !(fact.field === 'exam' && /מתמטיק/.test(fact.description)),
          );
        // Approved test update, Jorje 2026-10-28
        // Item 6 replaces only source-verified maths gates; preserve every other fact.
        expect(reviewedMath ? withoutMath(updated.admissionFacts) : updated.admissionFacts).toEqual(
          reviewedMath ? withoutMath(detail.admissionFacts) : detail.admissionFacts,
        );
        expect(updated.admissionAlternativePaths).toEqual(detail.admissionAlternativePaths);
        expect(updated.quantitativeMinRequirement).toBe(detail.quantitativeMinRequirement);
        expect(updated.englishMinRequirement).toBe(detail.englishMinRequirement);
      }
    }
  });

  it('does not derive admission facts from newly added display text', () => {
    const original = allPrograms.find((program) => program.id === 'mon_12341134448_business')!;
    const facts: NonNullable<Program['institutionDetails']>[number]['admissionFacts'] = [];
    const input = {
      ...original,
      institutionDetails: original.institutionDetails!.map((detail) => ({
        ...detail,
        admissionFacts: facts,
      })),
    };
    expect(applyCatalogueContentRepair(input).institutionDetails![0].admissionFacts).toBe(facts);
  });
});

it('D repairs the legacy Braude CS static identity without changing its saved ID', () => {
  const institution = 'המכללה האקדמית להנדסה אורט בראודה';
  const shortened = 'המכללה האקדמית להנדסה בראודה';
  const base = allPrograms.find((program) => program.id === 'braude_engineering')!;
  const original: Program = {
    ...base,
    id: 'mon_12220708942_cs',
    name: `מדעי המחשב - ${shortened}`,
    institution: shortened,
    institutionDetails: base.institutionDetails?.map((detail) => ({
      ...detail,
      institutionName: shortened,
    })),
  };
  const result = applyCatalogueContentRepair(original);
  expect(result).toMatchObject({
    id: 'mon_12220708942_cs',
    name: `מדעי המחשב - ${institution}`,
    institution,
  });
  expect(result.institutionDetails![0].institutionName).toBe(institution);
  expect(original.name).toBe(`מדעי המחשב - ${shortened}`);
});
