import 'server-only';
import { cache } from 'react';
import {
  CLB_BUSINESS_ID,
  HUB_SUBJECT_NAMES,
  loadPublicCatalogue,
  subjectProgramPages,
} from '@/lib/publicCataloguePages';
import { isPublishedSubject } from '@/lib/seo/indexability';
import {
  canonicalProgramId,
  PROGRAM_CANONICAL_ALIASES,
  PROGRAM_RETIREMENT_REDIRECTS,
} from '@/lib/seo/programAliases';
import { institutionProgramName } from '@/lib/institutionProgramName';
import { catalogueSubjectName } from '@/data/institutionSubjects';
import type { CatalogueProgram } from '@/types/catalogue';

export interface SubjectHub {
  id: string;
  name: string;
  category: string;
  type: CatalogueProgram['type'];
  programs: CatalogueProgram[];
  /** Number of separate programme pages the hub links to. */
  programLinks: number;
}

type PublicCatalogue = Awaited<ReturnType<typeof loadPublicCatalogue>>;

const complementaryMedicineIds = new Set([
  'mon_12341128804_medicine',
  'mon_12341137918_medicine',
  'reidman_medicine',
]);

const SUBJECT_HUB_NAMES: Readonly<Record<string, string>> = {
  ...HUB_SUBJECT_NAMES,
  colmgmt_infosystems: 'מערכות מידע',
  technion_civil: 'הנדסה אזרחית',
  ariel_civil_eng: 'הנדסה אזרחית',
  tlvyaffo_business: 'כלכלה',
  seminar_dance: 'מחול',
};

const priorityCsPrograms = new Set(['hit_cs', 'ruppin_cs']);

/**
 * The one source of subject hubs: the /programs index, the hub route and the
 * sitemap all read this, so they always agree.
 */
export function buildSubjectHubs(catalogue: PublicCatalogue) {
  const programs = catalogue.programs.filter(
    (program) =>
      program.isListed !== false &&
      program.id !== 'minshar_dance' &&
      program.id !== 'ramat_gan_business' &&
      (!program.id.startsWith('mon_') ||
        program.id === CLB_BUSINESS_ID ||
        complementaryMedicineIds.has(program.id)) &&
      canonicalProgramId(program.id) === program.id &&
      catalogue.institutions.some((institution) =>
        program.linkedInstitutionIds.includes(institution.id),
      ),
  );
  const hubs: SubjectHub[] = programs
    .filter((program) => catalogue.generalProgramIds.has(program.id))
    .map(({ id, name, category, type }) => ({
      id,
      name: id === 'pharmacy' ? 'רוקחות' : name,
      category,
      type,
      programs: [],
      programLinks: 0,
    }));
  const hubByName = new Map(hubs.map((hub) => [hub.name, hub]));
  const hubByProgram = new Map<string, SubjectHub>();
  const usedIds = new Set(catalogue.programs.map((program) => program.id));
  // Subjects whose slug is already taken by a different subject. Their only
  // possible slug would be built from one institution's programme id (e.g.
  // `<programme>_subject`), so they get no public hub.
  const unpublishedNames = new Set<string>();

  for (const program of programs) {
    if (catalogue.generalProgramIds.has(program.id)) continue;
    const institution = catalogue.institutions.find((i) => i.id === program.institutionId);
    const name = catalogueSubjectName(
      program.id,
      SUBJECT_HUB_NAMES[program.id] ??
        (institution ? institutionProgramName(program, institution) : program.name),
    );
    const descriptiveId =
      Object.entries(PROGRAM_CANONICAL_ALIASES).find(
        ([alias, canonical]) => canonical === program.id && !PROGRAM_RETIREMENT_REDIRECTS[alias],
      )?.[0] ?? program.id;
    const prefix = `${program.institutionId}_`;
    const derivedId = complementaryMedicineIds.has(program.id)
      ? 'complementary_medicine'
      : descriptiveId.startsWith(prefix)
        ? descriptiveId.slice(prefix.length)
        : descriptiveId.slice(descriptiveId.indexOf('_') + 1);
    // Canonical hub IDs cannot depend on which provider appears first.
    const subjectId =
      name === 'הנדסת תעשייה וניהול'
        ? 'industrial'
        : derivedId === 'civil_eng'
          ? 'civil'
          : derivedId === 'infosystems'
            ? 'information_systems'
            : derivedId;
    if (unpublishedNames.has(name)) continue;
    let hub =
      hubByName.get(name) ??
      hubs.find(
        (candidate) =>
          candidate.id === subjectId &&
          (candidate.category === program.category ||
            (catalogue.generalProgramIds.has(candidate.id) && candidate.type === program.type)),
      );
    if (!hub) {
      if (usedIds.has(subjectId)) {
        unpublishedNames.add(name);
        continue;
      }
      hub = {
        id: subjectId,
        name,
        category: program.category,
        type: program.type,
        programs: [],
        programLinks: 0,
      };
      hubs.push(hub);
      usedIds.add(subjectId);
    }
    hubByName.set(name, hub);
    hub.programs.push(program);
    hubByProgram.set(program.id, hub);
  }

  for (const hub of hubs) {
    // Reserve space in the eight sibling links before applying the per-page
    // institution and self exclusions. Preserve catalogue order for the rest.
    if (hub.id === 'cs') {
      hub.programs.sort(
        (a, b) => Number(priorityCsPrograms.has(b.id)) - Number(priorityCsPrograms.has(a.id)),
      );
    }
    const general = catalogue.generalProgramIds.has(hub.id)
      ? catalogue.programs.find((program) => program.id === hub.id)
      : undefined;
    hub.programLinks = general ? subjectProgramPages(catalogue, general).size : hub.programs.length;
  }
  const publishedHubs = hubs.filter((hub) => isPublishedSubject(hub.id, hub.programLinks));

  return { hubs, publishedHubs, hubByProgram, programs };
}

const loadCatalogueLinks = cache(async () => {
  const catalogue = await loadPublicCatalogue();
  return { catalogue, ...buildSubjectHubs(catalogue) };
});

export async function getPublicBrowseLinks() {
  const { publishedHubs } = await loadCatalogueLinks();
  return { hubs: publishedHubs };
}

/** Every published subject hub, alphabetical, for the /programs index. */
export async function getPublicSubjectIndex(): Promise<SubjectHub[]> {
  const { publishedHubs } = await loadCatalogueLinks();
  return [...publishedHubs].sort((a, b) => a.name.localeCompare(b.name, 'he'));
}

export async function getPublicSubjectHub(id: string) {
  const { catalogue, hubs } = await loadCatalogueLinks();
  const hub = hubs.find((hub) => hub.id === id);
  return hub ? { hub, institutions: catalogue.institutions } : null;
}

export async function getPublicRelatedPrograms(programId: string) {
  const { catalogue, hubByProgram } = await loadCatalogueLinks();
  const id = canonicalProgramId(programId);
  const program = catalogue.programs.find((p) => p.id === id);
  const hub = hubByProgram.get(id);
  const seen = new Set<string>();
  const programs =
    hub && program
      ? hub.programs
          .filter((candidate) => {
            if (
              !candidate.institutionId ||
              candidate.institutionId === program.institutionId ||
              candidate.id === id ||
              seen.has(candidate.institutionId)
            )
              return false;
            seen.add(candidate.institutionId);
            return true;
          })
          .slice(0, hub.id === 'ee' ? undefined : 8)
      : [];
  return { hub, programs, institutions: catalogue.institutions };
}
