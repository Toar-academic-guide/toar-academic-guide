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

  write(
    'src/app/sitemap.ts',
    `export default function sitemap() { return []; }\n`,
  );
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
  write(
    'src/app/psychometric-accommodations/page.test.tsx',
    'export {};\n',
  );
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
});
