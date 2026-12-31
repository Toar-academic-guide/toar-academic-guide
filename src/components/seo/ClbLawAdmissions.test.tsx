// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));
vi.mock('@/components/WayPageShell', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock('@/components/ProgramTrackedLink', () => ({
  default: ({
    children,
    href,
    event: _event,
    programId: _programId,
    institutionId: _institutionId,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    event?: string;
    programId?: string;
    institutionId?: string;
  }) => {
    void _event;
    void _programId;
    void _institutionId;
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  },
}));
vi.mock('@/components/ThresholdAlertCta', () => ({
  default: () => null,
}));

import {
  CLB_LAW_FAQ_ANSWER,
  CLB_LAW_FAQ_QUESTION,
  CLB_LAW_FOOTER,
  CLB_LAW_INSTITUTION_CARD_LINE,
  CLB_LAW_INTRO,
  CLB_LAW_TABLE_ROWS,
} from '@/data/admissions/clbLawRoutes';
import { getStaticCatalogueInstitutions, getStaticCataloguePrograms } from '@/lib/catalogueStatic';
import { institutionAdmissions } from '@/lib/institutionAdmissions';
import InstitutionPage, {
  revalidate as institutionRevalidate,
} from '@/app/institutions/[institutionId]/page';
import ProgramPage, { revalidate as programRevalidate } from '@/app/programs/[programId]/page';

describe('CLB law and institution pages (#634)', () => {
  it('keeps 1-hour ISR revalidation on both pages', () => {
    expect(institutionRevalidate).toBe(3600);
    expect(programRevalidate).toBe(3600);
  });

  it('renders the exact 5-route CLB law table without check-the-college wording or site links', async () => {
    render(await ProgramPage({ params: Promise.resolve({ programId: 'ramat_gan_law' }) }));
    const heading = screen.getByRole('heading', { name: 'תנאי קבלה' });
    const section = heading.closest('section')!;
    expect(section.textContent).toContain(CLB_LAW_INTRO);
    expect(section.textContent).toContain(CLB_LAW_FOOTER);
    expect(section.textContent).not.toContain('יש לבדוק באתר המוסד');
    expect(section.textContent).not.toContain('מקור');
    expect(within(section).queryByRole('link', { name: 'לאתר המוסד' })).toBeNull();

    const rows = within(within(section).getByRole('table')).getAllByRole('row').slice(1);
    expect(rows).toHaveLength(CLB_LAW_TABLE_ROWS.length);
    CLB_LAW_TABLE_ROWS.forEach((expected, index) => {
      expect(within(rows[index]).getByRole('rowheader').textContent).toBe(expected.route);
      expect(within(rows[index]).getByRole('cell').textContent).toBe(expected.conditions);
    });

    // Existing bar pass-rate block stays intact
    const barLine = screen.getByText(/בחינת ההסמכה בכתב של לשכת עורכי הדין/).closest('section')!;
    expect(barLine.textContent).toContain('66 עוברים מתוך 137 נבחנים, שיעור מעבר 48.18%');
  });

  it('renders the exact law card, law FAQ, 1:1 FAQPage JSON-LD, and clean H1 on /institutions/ramat_gan', async () => {
    const { container } = render(
      await InstitutionPage({ params: Promise.resolve({ institutionId: 'ramat_gan' }) }),
    );
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'המרכז האקדמי למשפט ולעסקים – רמת גן: תנאי קבלה',
    );
    expect(screen.getByRole('heading', { level: 1 }).textContent).not.toContain(' :');

    const lawCard = container.querySelector('li[data-program="ramat_gan_law"]')!;
    expect(lawCard.textContent).toContain(CLB_LAW_INSTITUTION_CARD_LINE);

    const faqSection = screen.getByTestId('institution-faq');
    const lawFaqHeading = within(faqSection).getByRole('heading', {
      level: 3,
      name: CLB_LAW_FAQ_QUESTION,
    });
    expect(lawFaqHeading.nextElementSibling?.textContent).toBe(CLB_LAW_FAQ_ANSWER);

    const graph = JSON.parse(
      container.querySelector('script[type="application/ld+json"]')!.textContent!,
    )['@graph'];
    const faqLd = graph.find((node: { '@type': string }) => node['@type'] === 'FAQPage');
    const lawLd = faqLd.mainEntity.find(
      (item: { name: string }) => item.name === CLB_LAW_FAQ_QUESTION,
    );
    expect(lawLd.acceptedAnswer.text).toBe(CLB_LAW_FAQ_ANSWER);
  });

  it('covers 3 of 3 programmes and strips the repeated institution name on Monday-keyed CLB business', async () => {
    const inst = getStaticCatalogueInstitutions().find((item) => item.id === 'ramat_gan')!;
    const law = getStaticCataloguePrograms().find((item) => item.id === 'ramat_gan_law')!;
    const business = {
      id: 'mon_12341126565_business',
      name: 'מנהל עסקים - המרכז האקדמי למשפט ולעסקים',
      institution: 'המרכז האקדמי למשפט ולעסקים',
      institutionId: 'mon_12341126565' as typeof law.institutionId,
      linkedInstitutionIds: ['ramat_gan'],
      type: 'academic' as const,
      category: 'מנהל עסקים',
      profileScore: law.profileScore,
      admissionType: 'requirements' as const,
      admissionRequirements: ['תעודת בגרות בממוצע 80 ומעלה.'],
    };
    const third = {
      ...law,
      id: 'ramat_gan_accounting_sample',
      name: 'חשבונאות',
      admissionRequirements: ['תעודת בגרות בממוצע 85 ומעלה.'],
    };

    const result = await institutionAdmissions({
      institution: inst,
      programs: [third, business, law],
    });
    expect(result.answer).toContain('3 מסלולי לימוד');
    expect(result.answer).not.toContain('מהם.');
    expect(result.rows.find((row) => row.id === 'mon_12341126565_business')?.name).toBe(
      'מנהל עסקים',
    );
    expect(result.faq.map((entry) => entry.question)).toContain(CLB_LAW_FAQ_QUESTION);
    expect(result.faq.map((entry) => entry.question)).toContain(
      'מה צריך כדי להתקבל למנהל עסקים במרכז האקדמי למשפט ולעסקים – רמת גן?',
    );
  });
});
