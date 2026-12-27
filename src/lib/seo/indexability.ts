import { loadPublicCatalogue, subjectProgramPages } from '@/lib/publicCataloguePages';
import { canonicalProgramId, PROGRAM_RETIREMENT_REDIRECTS } from './programAliases';

type Catalogue = Awaited<ReturnType<typeof loadPublicCatalogue>>;

// Pharmacy compares both universities directly, without separate programme pages.
export function isPublishedSubject(id: string, programLinks: number) {
  return id === 'pharmacy' || programLinks > 0;
}

export async function isIndexableInstitution(id: string, catalogue?: Catalogue): Promise<boolean> {
  const { institutions, programs } = catalogue ?? (await loadPublicCatalogue());
  return (
    !id.startsWith('mon_') &&
    institutions.some((institution) => institution.id === id) &&
    programs.some(
      (program) => program.isListed !== false && program.linkedInstitutionIds.includes(id),
    )
  );
}

export async function isIndexableProgram(id: string, catalogue?: Catalogue): Promise<boolean> {
  catalogue ??= await loadPublicCatalogue();
  const { institutions, programs, generalProgramIds } = catalogue;
  const program = programs.find((program) => program.id === id);
  return (
    !Object.hasOwn(PROGRAM_RETIREMENT_REDIRECTS, id) &&
    canonicalProgramId(id) === id &&
    !id.startsWith('mon_') &&
    !!program &&
    // Broad institution categories have no programme-specific admission requirements.
    id !== `${program.institutionId}_engineering` &&
    program.isListed !== false &&
    institutions.some((institution) => program.linkedInstitutionIds.includes(institution.id)) &&
    (!generalProgramIds.has(id) ||
      isPublishedSubject(id, subjectProgramPages(catalogue, program).size))
  );
}

export async function indexableInstitutionIds(catalogue?: Catalogue): Promise<string[]> {
  catalogue ??= await loadPublicCatalogue();
  const flags = await Promise.all(
    catalogue.institutions.map((institution) => isIndexableInstitution(institution.id, catalogue)),
  );
  return catalogue.institutions
    .filter((_, index) => flags[index])
    .map((institution) => institution.id);
}

export async function indexableProgramIds(catalogue?: Catalogue): Promise<string[]> {
  catalogue ??= await loadPublicCatalogue();
  const flags = await Promise.all(
    catalogue.programs.map((program) => isIndexableProgram(program.id, catalogue)),
  );
  return catalogue.programs.filter((_, index) => flags[index]).map((program) => program.id);
}
