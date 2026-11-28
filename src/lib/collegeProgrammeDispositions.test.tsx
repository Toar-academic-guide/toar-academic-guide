import { renderToStaticMarkup } from 'react-dom/server';
import { unstable_getResponseFromNextConfig } from 'next/experimental/testing/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import nextConfig from '../../next.config';
import {
  collegeProgrammes,
  applyCollegeProgrammeDispositions,
} from '@/data/degrees/collegeProgrammes';
import { getStaticCatalogueInstitutions, getStaticCataloguePrograms } from './catalogueStatic';
import { getPublicInstitutionPageData } from './publicCataloguePages';
import { getEnquiryTarget } from './enquiryTarget';
import ProgramPage from '@/app/programs/[programId]/page';
import { listCataloguePrograms, listCatalogueInstitutions } from '@/server/catalogue/queries';
import type { CatalogueProgram } from '@/types/catalogue';

vi.mock('server-only', () => ({}));
vi.mock('@/server/catalogue/queries', () => ({
  listCataloguePrograms: vi.fn(),
  listCatalogueInstitutions: vi.fn(),
}));
vi.mock('@/components/WayPageShell', () => ({
  default: ({ children }: { children: React.ReactNode }) => children,
}));

const legacyId = 'mon_12220696298_graphic_design';
beforeEach(() => {
  const programs = getStaticCataloguePrograms();
  const art = programs.find((p) => p.id === 'beit_berl_art_teaching')!;
  const legacy: CatalogueProgram = {
    ...art,
    id: legacyId,
    // Database catalogue IDs also include legacy Monday institutions.
    institutionId: 'mon_12220696298' as CatalogueProgram['institutionId'],
    linkedInstitutionIds: ['mon_12220696298'],
    isListed: true,
  };
  vi.mocked(listCataloguePrograms).mockResolvedValue({
    data: [...programs, applyCollegeProgrammeDispositions(legacy)],
    meta: { catalogueSource: 'database' },
  });
  vi.mocked(listCatalogueInstitutions).mockResolvedValue({
    data: getStaticCatalogueInstitutions(),
    meta: {},
  });
});

describe('approved college dispositions', () => {
  it.each(['beit_berl_ai_education', 'david_yellin_non_formal_education'])(
    'keeps %s honest and without calculator promises',
    async (id) => {
      const program = collegeProgrammes.find((p) => p.id === id)!;
      const text = program.institutionDetails![0].specificAdmissionNotes.join(' ');
      expect(text).toContain('לא מפורסם בעמוד הרשמי');
      expect(text).not.toMatch(/92|95|540|110|יש לבדוק|אפשר לברר/);
      expect(program.institutionDetails![0].admissionsSourceCandidates).toBeUndefined();
      if (id === 'beit_berl_ai_education')
        expect(text).toContain('הענקת התואר מותנית באישור המועצה להשכלה גבוהה');
      else expect(text).toContain('תעודת עובד חינוך');
      const html = renderToStaticMarkup(
        await ProgramPage({ params: Promise.resolve({ programId: id }) }),
      );
      expect(html).toContain('לא מפורסם בעמוד הרשמי');
      expect(html).not.toContain('/sekhem-calculator?');
      expect(html).not.toContain('למחשבון המכללה');
      expect(html).not.toContain('עודכן לאחרונה');
      expect(html).toContain(program.institutionDetails![0].programUrl);
    },
  );

  it('redirects the duplicate programme URL permanently while preserving saved query context', async () => {
    const response = await unstable_getResponseFromNextConfig({
      url: 'https://findmyway.co.il/programs/' + legacyId + '?ref=saved',
      nextConfig,
    });
    expect(response.status).toBe(308);
    expect(response.headers.get('location')).toBe(
      'https://findmyway.co.il/programs/beit_berl_art_teaching?ref=saved',
    );
  });

  it('shows only the canonical art degree and resolves its old enquiry pair to the same school', async () => {
    const page = (await getPublicInstitutionPageData('beit_berl'))!;
    expect(page.programs.filter((p) => /אמנות והוראת אמנות/.test(p.name)).map((p) => p.id)).toEqual(
      ['beit_berl_art_teaching'],
    );
    expect(page.programs.some((p) => p.id === legacyId)).toBe(false);
    const old = await getEnquiryTarget(legacyId, 'mon_12220696298');
    expect(old?.program.id).toBe('beit_berl_art_teaching');
    expect(old?.institution.id).toBe('beit_berl');
    expect((await getEnquiryTarget('tiltan_graphic_design', 'tiltan'))?.institution.id).toBe(
      'tiltan',
    );
  });
});
