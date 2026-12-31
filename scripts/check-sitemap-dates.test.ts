import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { checkSitemapDates } from './check-sitemap-dates.mjs';

const tempDirs: string[] = [];

function createFixtureRepo() {
  const dir = mkdtempSync(path.join(tmpdir(), 'sitemap-dates-guard-'));
  tempDirs.push(dir);
  const git = (...args: string[]) =>
    execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: 'pipe' }).trim();
  const write = (relPath: string, content: string) => {
    const full = path.join(dir, relPath);
    mkdirSync(path.dirname(full), { recursive: true });
    writeFileSync(full, content);
  };

  git('init', '--quiet');
  git('config', 'user.name', 'Test');
  git('config', 'user.email', 'test@example.com');
  git('config', 'commit.gpgsign', 'false');

  write('src/app/sitemap.ts', `export default function sitemap() { return []; }\n`);
  write(
    'src/lib/seo/pageContentDates.ts',
    [
      'export const PAGE_CONTENT_DATES: Readonly<Record<string, string>> = {',
      "  '/': '2026-11-11',",
      "  '/psychometric-accommodations': '2026-12-29',",
      "  '/programs/softwareeng': '2026-12-16',",
      '};',
      '',
    ].join('\n'),
  );
  write(
    'src/app/psychometric-accommodations/page.tsx',
    'export default function Page() { return null; }\n',
  );
  write('src/app/psychometric-accommodations/page.test.tsx', 'export {};\n');
  write(
    'src/data/degrees/collegeProgrammes.ts',
    `export const collegeProgrammes = [\n  {\n    id: 'existing_prog',\n  },\n];\n`,
  );

  git('add', '.');
  git('commit', '--quiet', '-m', 'base');
  const baseSha = git('rev-parse', 'HEAD');
  return { dir, git, write, baseSha };
}

afterEach(() => {
  while (tempDirs.length > 0) {
    rmSync(tempDirs.pop()!, { recursive: true, force: true });
  }
});

describe('checkSitemapDates guard', () => {
  it('passes when no content changed', () => {
    const { dir, baseSha } = createFixtureRepo();
    expect(checkSitemapDates({ rootDir: dir, baseRef: baseSha })).toEqual([]);
  });

  it('fails when a static page changes without bumping its registry date', () => {
    const { dir, git, write, baseSha } = createFixtureRepo();
    write(
      'src/app/psychometric-accommodations/page.tsx',
      'export default function Page() { return "updated"; }\n',
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'content edit without bump');

    const errors = checkSitemapDates({ rootDir: dir, baseRef: baseSha });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('/psychometric-accommodations');
    expect(errors[0]).toContain('2026-12-29');
  });

  it('passes when a static page changes and its registry date is bumped', () => {
    const { dir, git, write, baseSha } = createFixtureRepo();
    write(
      'src/app/psychometric-accommodations/page.tsx',
      'export default function Page() { return "updated"; }\n',
    );
    write(
      'src/lib/seo/pageContentDates.ts',
      [
        'export const PAGE_CONTENT_DATES: Readonly<Record<string, string>> = {',
        "  '/': '2026-11-11',",
        "  '/psychometric-accommodations': '2026-12-30',",
        "  '/programs/softwareeng': '2026-12-16',",
        '};',
        '',
      ].join('\n'),
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'content edit with bump');

    expect(checkSitemapDates({ rootDir: dir, baseRef: baseSha })).toEqual([]);
  });

  it('ignores test-only edits under a static route', () => {
    const { dir, git, write, baseSha } = createFixtureRepo();
    write('src/app/psychometric-accommodations/page.test.tsx', 'export const updated = true;\n');
    git('add', '.');
    git('commit', '--quiet', '-m', 'test edit only');

    expect(checkSitemapDates({ rootDir: dir, baseRef: baseSha })).toEqual([]);
  });

  it('fails on sitemap date regressions', () => {
    const { dir, git, write, baseSha } = createFixtureRepo();
    write(
      'src/lib/seo/pageContentDates.ts',
      [
        'export const PAGE_CONTENT_DATES: Readonly<Record<string, string>> = {',
        "  '/': '2026-11-11',",
        "  '/psychometric-accommodations': '2026-12-16',",
        "  '/programs/softwareeng': '2026-12-16',",
        '};',
        '',
      ].join('\n'),
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'regress date');

    const errors = checkSitemapDates({ rootDir: dir, baseRef: baseSha });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('regression');
    expect(errors[0]).toContain('/psychometric-accommodations');
  });

  it('fails when sitemap.ts or pageContentDates.ts uses build/request time', () => {
    const { dir, baseSha, write } = createFixtureRepo();
    write('src/app/sitemap.ts', 'export default () => new Date().toISOString();\n');
    const sitemapErrors = checkSitemapDates({ rootDir: dir, baseRef: baseSha });
    expect(sitemapErrors[0]).toContain('new Date()');

    write('src/app/sitemap.ts', 'export default () => [];\n');
    write(
      'src/lib/seo/pageContentDates.ts',
      [
        'export const PAGE_CONTENT_DATES: Readonly<Record<string, string>> = {',
        "  '/': new Date().toISOString().slice(0, 10),",
        '};',
        '',
      ].join('\n'),
    );
    const registryErrors = checkSitemapDates({ rootDir: dir, baseRef: baseSha });
    expect(registryErrors[0]).toContain('literal');
  });

  it('fails when a new catalogue programme lacks a date newer than 2026-10-24', () => {
    const { dir, git, write, baseSha } = createFixtureRepo();
    write(
      'src/data/degrees/collegeProgrammes.ts',
      [
        'export const collegeProgrammes = [',
        "  { id: 'existing_prog' },",
        "  { id: 'new_college_prog' },",
        '];',
        '',
      ].join('\n'),
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'add programme without date');

    const errors = checkSitemapDates({ rootDir: dir, baseRef: baseSha });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('new_college_prog');
    expect(errors[0]).toContain('2026-10-24');

    write(
      'src/lib/seo/pageContentDates.ts',
      [
        'export const PAGE_CONTENT_DATES: Readonly<Record<string, string>> = {',
        "  '/': '2026-11-11',",
        "  '/psychometric-accommodations': '2026-12-29',",
        "  '/programs/new_college_prog': '2026-12-31',",
        "  '/programs/softwareeng': '2026-12-16',",
        '};',
        '',
      ].join('\n'),
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'register programme date');
    expect(checkSitemapDates({ rootDir: dir, baseRef: baseSha })).toEqual([]);
  });

  it('ignores nested dynamic routes and route handlers under registered index segments', () => {
    const { dir, git, write } = createFixtureRepo();
    write(
      'src/lib/seo/pageContentDates.ts',
      [
        'export const PAGE_CONTENT_DATES: Readonly<Record<string, string>> = {',
        "  '/': '2026-11-11',",
        "  '/institutions': '2026-11-19',",
        "  '/programs': '2026-11-19',",
        "  '/threshold-alerts': '2026-11-23',",
        "  '/psychometric-accommodations': '2026-12-29',",
        "  '/programs/softwareeng': '2026-12-16',",
        '};',
        '',
      ].join('\n'),
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'add index routes');
    const indexBase = git('rev-parse', 'HEAD');

    write('src/app/programs/[programId]/page.tsx', 'export default () => null;\n');
    write('src/app/institutions/[institutionId]/page.tsx', 'export default () => null;\n');
    write('src/app/threshold-alerts/unsubscribe/route.ts', 'export async function GET() {}\n');
    git('add', '.');
    git('commit', '--quiet', '-m', 'edit nested dynamic and route handler files');

    expect(checkSitemapDates({ rootDir: dir, baseRef: indexBase })).toEqual([]);
  });

  it('fails closed when an explicit base ref cannot be resolved', () => {
    const { dir } = createFixtureRepo();
    const errors = checkSitemapDates({ rootDir: dir, baseRef: 'refs/heads/does-not-exist' });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('Could not resolve base ref');
  });

  it('fails when an active route entry is deleted from pageContentDates.ts', () => {
    const { dir, git, write, baseSha } = createFixtureRepo();
    write(
      'src/lib/seo/pageContentDates.ts',
      [
        'export const PAGE_CONTENT_DATES: Readonly<Record<string, string>> = {',
        "  '/': '2026-11-11',",
        "  '/programs/softwareeng': '2026-12-16',",
        '};',
        '',
      ].join('\n'),
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'delete active date entry');

    const errors = checkSitemapDates({ rootDir: dir, baseRef: baseSha });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('removed');
    expect(errors[0]).toContain('/psychometric-accommodations');
  });

  it('ignores non-ISO checkedAt placeholders when validating new programmes', () => {
    const { dir, git, write, baseSha } = createFixtureRepo();
    write(
      'src/data/degrees/collegeProgrammes.ts',
      [
        'export const collegeProgrammes = [',
        "  { id: 'existing_prog' },",
        "  { id: 'new_college_prog' },",
        '];',
        '',
      ].join('\n'),
    );
    write(
      'src/data/admissions/catalogueContentRepair.json',
      JSON.stringify({ requirements: [{ programId: 'new_college_prog', checkedAt: 'TBD' }] }),
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'add programme with invalid checkedAt');

    const errors = checkSitemapDates({ rootDir: dir, baseRef: baseSha });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('new_college_prog');
  });

  it('fails when a hub guide component in src/components/seo/ changes without bumping its hub date', () => {
    const { dir, git, write } = createFixtureRepo();
    write(
      'src/lib/seo/pageContentDates.ts',
      [
        'export const PAGE_CONTENT_DATES: Readonly<Record<string, string>> = {',
        "  '/': '2026-11-11',",
        "  '/psychometric-accommodations': '2026-12-29',",
        "  '/programs/engineering': '2026-12-16',",
        "  '/programs/softwareeng': '2026-12-16',",
        '};',
        '',
      ].join('\n'),
    );
    write(
      'src/components/seo/EngineeringGuide.tsx',
      'export default function EngineeringGuide() { return "v1"; }\n',
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'add engineering guide');
    const hubBase = git('rev-parse', 'HEAD');

    write(
      'src/components/seo/EngineeringGuide.tsx',
      'export default function EngineeringGuide() { return "v2"; }\n',
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'update engineering guide copy without date bump');

    const errors = checkSitemapDates({ rootDir: dir, baseRef: hubBase });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('/programs/engineering');
    expect(errors[0]).toContain('EngineeringGuide.tsx');

    write(
      'src/lib/seo/pageContentDates.ts',
      [
        'export const PAGE_CONTENT_DATES: Readonly<Record<string, string>> = {',
        "  '/': '2026-11-11',",
        "  '/psychometric-accommodations': '2026-12-29',",
        "  '/programs/engineering': '2026-12-31',",
        "  '/programs/softwareeng': '2026-12-16',",
        '};',
        '',
      ].join('\n'),
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'bump engineering hub date');
    expect(checkSitemapDates({ rootDir: dir, baseRef: hubBase })).toEqual([]);
  });

  it('catches the 16.12 softwareeng/shenkar_softwareeng change in dynamic page.tsx and degree data', () => {
    const { dir, git, write } = createFixtureRepo();
    write(
      'src/lib/seo/pageContentDates.ts',
      [
        'export const PAGE_CONTENT_DATES: Readonly<Record<string, string>> = {',
        "  '/': '2026-11-11',",
        "  '/psychometric-accommodations': '2026-12-29',",
        "  '/programs/softwareeng': '2026-11-19',",
        '};',
        '',
      ].join('\n'),
    );
    write(
      'src/app/programs/[programId]/page.tsx',
      [
        'export async function generateMetadata(programId: string) {',
        '  return {};',
        '}',
        'export default function ProgramPage({ programId }: { programId: string }) {',
        '  return programId;',
        '}',
        '',
      ].join('\n'),
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'base before softwareeng update');
    const beforeSha = git('rev-parse', 'HEAD');

    write(
      'src/app/programs/[programId]/page.tsx',
      [
        'export async function generateMetadata(programId: string) {',
        "  if (programId === 'softwareeng' || programId === 'shenkar_softwareeng') {",
        "    return { description: 'השוואת תנאי קבלה להנדסת תוכנה בשנקר ובאפקה' };",
        '  }',
        '  return {};',
        '}',
        'export default function ProgramPage({ programId }: { programId: string }) {',
        "  if (programId === 'softwareeng') return 'softwareeng cards';",
        '  return programId;',
        '}',
        '',
      ].join('\n'),
    );
    write(
      'src/data/degrees/collegeProgrammes.ts',
      [
        'export const collegeProgrammes = [',
        "  { id: 'existing_prog' },",
        "  { id: 'shenkar_softwareeng', name: 'הנדסת תוכנה' },",
        '];',
        '',
      ].join('\n'),
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'update softwareeng without bumping dates');

    const errors = checkSitemapDates({ rootDir: dir, baseRef: beforeSha });
    expect(errors.some((e) => e.includes('/programs/softwareeng'))).toBe(true);
    expect(errors.some((e) => e.includes('/programs/shenkar_softwareeng'))).toBe(true);

    write(
      'src/lib/seo/pageContentDates.ts',
      [
        'export const PAGE_CONTENT_DATES: Readonly<Record<string, string>> = {',
        "  '/': '2026-11-11',",
        "  '/psychometric-accommodations': '2026-12-29',",
        "  '/programs/shenkar_softwareeng': '2026-12-16',",
        "  '/programs/softwareeng': '2026-12-16',",
        '};',
        '',
      ].join('\n'),
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'bump softwareeng and add shenkar_softwareeng date');
    expect(checkSitemapDates({ rootDir: dir, baseRef: beforeSha })).toEqual([]);
  });

  it('attributes edits inside an existing programme branch of dynamic page.tsx without forcing bulk bumps', () => {
    const { dir, git, write } = createFixtureRepo();
    write(
      'src/lib/seo/pageContentDates.ts',
      [
        'export const PAGE_CONTENT_DATES: Readonly<Record<string, string>> = {',
        "  '/': '2026-11-11',",
        "  '/psychometric-accommodations': '2026-12-29',",
        "  '/programs/cs': '2026-12-16',",
        "  '/programs/softwareeng': '2026-12-16',",
        '};',
        '',
      ].join('\n'),
    );
    write(
      'src/app/programs/[programId]/page.tsx',
      [
        'export async function generateMetadata(programId: string) {',
        "  if (programId === 'cs') {",
        "    return { description: 'old cs copy' };",
        '  }',
        '  return {};',
        '}',
        '',
      ].join('\n'),
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'add cs branch');
    const base = git('rev-parse', 'HEAD');

    write(
      'src/app/programs/[programId]/page.tsx',
      [
        'export async function generateMetadata(programId: string) {',
        "  if (programId === 'cs') {",
        "    return { description: 'new cs copy' };",
        '  }',
        '  return {};',
        '}',
        '',
      ].join('\n'),
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'edit copy inside cs if block');

    const errors = checkSitemapDates({ rootDir: dir, baseRef: base });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('/programs/cs');
    expect(errors[0]).not.toContain('/programs/softwareeng');
  });

  it('fails when an existing programme in a degree data file is edited without bumping its date', () => {
    const { dir, git, write } = createFixtureRepo();
    write(
      'src/lib/seo/pageContentDates.ts',
      [
        'export const PAGE_CONTENT_DATES: Readonly<Record<string, string>> = {',
        "  '/': '2026-11-11',",
        "  '/psychometric-accommodations': '2026-12-29',",
        "  '/programs/existing_prog': '2026-11-19',",
        "  '/programs/softwareeng': '2026-12-16',",
        '};',
        '',
      ].join('\n'),
    );
    write(
      'src/data/degrees/collegeProgrammes.ts',
      [
        'export const collegeProgrammes = [',
        '  {',
        "    id: 'existing_prog',",
        "    notes: ['ממוצע בגרות 85'],",
        '  },',
        '];',
        '',
      ].join('\n'),
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'seed existing_prog');
    const base = git('rev-parse', 'HEAD');

    write(
      'src/data/degrees/collegeProgrammes.ts',
      [
        'export const collegeProgrammes = [',
        '  {',
        "    id: 'existing_prog',",
        "    notes: ['ממוצע בגרות 90'],",
        '  },',
        '];',
        '',
      ].join('\n'),
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'edit existing_prog requirement');

    const errors = checkSitemapDates({ rootDir: dir, baseRef: base });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('/programs/existing_prog');

    write(
      'src/lib/seo/pageContentDates.ts',
      [
        'export const PAGE_CONTENT_DATES: Readonly<Record<string, string>> = {',
        "  '/': '2026-11-11',",
        "  '/psychometric-accommodations': '2026-12-29',",
        "  '/programs/existing_prog': '2026-12-31',",
        "  '/programs/softwareeng': '2026-12-16',",
        '};',
        '',
      ].join('\n'),
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'bump existing_prog date');
    expect(checkSitemapDates({ rootDir: dir, baseRef: base })).toEqual([]);
  });

  it('infers routes for newly added guide components and skips shared SEO primitives', () => {
    const { dir, git, write } = createFixtureRepo();
    write(
      'src/lib/seo/pageContentDates.ts',
      [
        'export const PAGE_CONTENT_DATES: Readonly<Record<string, string>> = {',
        "  '/': '2026-11-11',",
        "  '/psychometric-accommodations': '2026-12-29',",
        "  '/programs/architecture': '2026-11-18',",
        "  '/programs/softwareeng': '2026-12-16',",
        '};',
        '',
      ].join('\n'),
    );
    write('src/components/seo/JsonLd.tsx', 'export default function JsonLd() { return null; }\n');
    git('add', '.');
    git('commit', '--quiet', '-m', 'add shared JsonLd');
    const base = git('rev-parse', 'HEAD');

    // Editing a shared primitive should not demand bulk bumps.
    write('src/components/seo/JsonLd.tsx', 'export default function JsonLd() { return "ok"; }\n');
    git('add', '.');
    git('commit', '--quiet', '-m', 'edit shared JsonLd');
    expect(checkSitemapDates({ rootDir: dir, baseRef: base })).toEqual([]);

    // Adding/editing a hub-specific guide component with a canonical path demands bumping that hub.
    write(
      'src/components/seo/ArchitectureGuide.tsx',
      [
        "export const ARCHITECTURE_HUB_PATH = '/programs/architecture';",
        'export default function ArchitectureGuide() { return "guide"; }',
        '',
      ].join('\n'),
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'add ArchitectureGuide without bumping date');

    const errors = checkSitemapDates({ rootDir: dir, baseRef: base });
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('/programs/architecture');
  });

  it('does not attribute neighbouring sibling guards, untouched negated flags, shared classNames, institution.id, or earlier imports', () => {
    const { dir, git, write } = createFixtureRepo();
    write(
      'src/lib/seo/pageContentDates.ts',
      [
        'export const PAGE_CONTENT_DATES: Readonly<Record<string, string>> = {',
        "  '/': '2026-11-11',",
        "  '/psychometric-accommodations': '2026-12-29',",
        "  '/programs/architecture': '2026-11-18',",
        "  '/programs/civil': '2026-11-19',",
        "  '/programs/technion_civil': '2026-11-19',",
        "  '/programs/cs': '2026-12-16',",
        "  '/programs/industrial': '2026-12-16',",
        "  '/programs/law': '2026-11-19',",
        "  '/programs/medicine': '2026-12-29',",
        "  '/programs/psychology': '2026-11-19',",
        "  '/programs/softwareeng': '2026-12-16',",
        '};',
        '',
      ].join('\n'),
    );
    write(
      'src/app/programs/[programId]/page.tsx',
      [
        "import { MedicineAnswer } from '@/components/seo/MedicineGuide';",
        "import { industrialGuide } from '@/components/seo/IndustrialGuide';",
        'export default function ProgramPage({ programId, program, institution, isGeneral }: any) {',
        '  const isCsHub = isGeneral && program.id === "cs";',
        "  const isMedicineHub = isGeneral && program.id === 'medicine';",
        "  const isPsychologyHub = isGeneral && program.id === 'psychology';",
        "  if (programId === 'industrial') {",
        '    return industrialGuide();',
        '  }',
        '  return (',
        '    <section className={`wrap ${isCsHub || isMedicineHub ? "max-w-6xl" : "max-w-4xl"}`}>',
        "      {isGeneral && program.id === 'law' && <div>law</div>}",
        '      {!isPsychologyHub && <div>general</div>}',
        '      {!isMedicineHub && (',
        '        <div>alert</div>',
        '      )}',
        '      {isMedicineHub && <MedicineAnswer />}',
        '      {institutions.map((item: any) => {',
        '        return <div key={item.id}>{item.name}</div>;',
        '      })}',
        '    </section>',
        '  );',
        '}',
        '',
      ].join('\n'),
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'base dynamic page with sibling guards');
    const base = git('rev-parse', 'HEAD');

    // Add architecture guide (no explicit *_HUB_PATH, inferred from page.tsx),
    // add civil + technion_civil beside industrial and !isMedicineHub,
    // add institution.id === 'ariel' under isArchitectureHub,
    // and bump ONLY architecture, civil, and technion_civil.
    write(
      'src/components/seo/ArchitectureGuide.tsx',
      'export function ArchitectureAnswer() { return <div>arch</div>; }\n',
    );
    write(
      'src/app/programs/[programId]/page.tsx',
      [
        "import { MedicineAnswer } from '@/components/seo/MedicineGuide';",
        "import { industrialGuide } from '@/components/seo/IndustrialGuide';",
        'import {',
        '  ArchitectureAnswer,',
        "} from '@/components/seo/ArchitectureGuide';",
        'export default function ProgramPage({ programId, program, institution, isGeneral }: any) {',
        '  const isCsHub = isGeneral && program.id === "cs";',
        "  const isMedicineHub = isGeneral && program.id === 'medicine';",
        "  const isPsychologyHub = isGeneral && program.id === 'psychology';",
        "  const isArchitectureHub = isGeneral && program.id === 'architecture';",
        "  if (programId === 'industrial') {",
        '    return industrialGuide();',
        '  }',
        "  if (programId === 'civil') {",
        '    return <div>civil</div>;',
        '  }',
        '  return (',
        '    <section className={`wrap ${isCsHub || isMedicineHub || isArchitectureHub ? "max-w-6xl" : "max-w-4xl"}`}>',
        "      {isGeneral && program.id === 'law' && <div>law</div>}",
        '      {!isPsychologyHub && <div>general</div>}',
        '      {isArchitectureHub && <ArchitectureAnswer />}',
        '      {!isMedicineHub &&',
        "        program.id !== 'technion_civil' && (",
        '          <div>alert</div>',
        '        )}',
        '      {isMedicineHub && <MedicineAnswer />}',
        '      {institutions.map((item: any) => {',
        "        return isArchitectureHub && institution.id === 'ariel' ? (",
        '          <div key={item.id}>ariel arch</div>',
        '        ) : (',
        '          <div key={item.id}>{item.name}</div>',
        '        );',
        '      })}',
        '    </section>',
        '  );',
        '}',
        '',
      ].join('\n'),
    );
    write(
      'src/lib/seo/pageContentDates.ts',
      [
        'export const PAGE_CONTENT_DATES: Readonly<Record<string, string>> = {',
        "  '/': '2026-11-11',",
        "  '/psychometric-accommodations': '2026-12-29',",
        "  '/programs/architecture': '2026-12-31',",
        "  '/programs/civil': '2026-12-31',",
        "  '/programs/technion_civil': '2026-12-31',",
        "  '/programs/cs': '2026-12-16',",
        "  '/programs/industrial': '2026-12-16',",
        "  '/programs/law': '2026-11-19',",
        "  '/programs/medicine': '2026-12-29',",
        "  '/programs/psychology': '2026-11-19',",
        "  '/programs/softwareeng': '2026-12-16',",
        '};',
        '',
      ].join('\n'),
    );
    git('add', '.');
    git('commit', '--quiet', '-m', 'add architecture and civil with exact bumps only');

    expect(checkSitemapDates({ rootDir: dir, baseRef: base })).toEqual([]);
  });
});
