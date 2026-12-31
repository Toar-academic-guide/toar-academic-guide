#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REGISTRY_PATH = 'src/lib/seo/pageContentDates.ts';
const SITEMAP_PATH = 'src/app/sitemap.ts';
const REPAIR_PATH = 'src/data/admissions/catalogueContentRepair.json';
const STALE_DEFAULT_DATE = '2026-10-24';
const DEGREE_FILES = new Set([
  'src/data/degrees/academic.ts',
  'src/data/degrees/academicPrograms.ts',
  'src/data/degrees/vocationalPrograms.ts',
  'src/data/degrees/collegeProgrammes.ts',
  'src/data/degrees/fineArtsProgrammes.ts',
]);
const NON_CONTENT_PAGE_FILES =
  /^(?:opengraph-image|twitter-image|error|global-error|loading|layout|not-found|default|template|route|icon|apple-icon|manifest|robots|sitemap)\.(?:ts|tsx)$|\.(?:test|spec)\.(?:ts|tsx)$/;

const defaultRootDir = dirname(fileURLToPath(new URL('../package.json', import.meta.url)));

function isValidIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parsed = new Date(value);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
}

export function parsePageContentDates(source, fileLabel = REGISTRY_PATH) {
  const match = source.match(
    /export\s+const\s+PAGE_CONTENT_DATES\s*:\s*Readonly<Record<string,\s*string>>\s*=\s*\{([\s\S]*?)\};/,
  );
  if (!match) {
    throw new Error(`Could not find PAGE_CONTENT_DATES object in ${fileLabel}.`);
  }

  const body = stripComments(match[1]);
  const dates = new Map();
  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const entry = line.match(/^'([^']+)'\s*:\s*'(\d{4}-\d{2}-\d{2})'\s*,?$/);
    if (!entry) {
      throw new Error(
        `Invalid entry in ${fileLabel}: "${line}". Use literal 'YYYY-MM-DD' dates only (never new Date() or dynamic expressions).`,
      );
    }
    const [, route, date] = entry;
    if (!isValidIsoDate(date)) {
      throw new Error(`Invalid ISO calendar date in ${fileLabel}: ${route} -> ${date}.`);
    }
    if (dates.has(route)) {
      throw new Error(`Duplicate route in ${fileLabel}: ${route}.`);
    }
    dates.set(route, date);
  }
  return dates;
}

function extractProgramIds(source) {
  const ids = new Set();
  for (const match of source.matchAll(/^ {2,4}(?:\{\s*)?id:\s*'([a-z0-9_]+)'/gm)) {
    ids.add(match[1]);
  }
  return ids;
}

function readAllDegreeProgramIds(rootDir) {
  const ids = new Set();
  for (const filePath of DEGREE_FILES) {
    const full = join(rootDir, filePath);
    if (!existsSync(full)) continue;
    for (const id of extractProgramIds(readFileSync(full, 'utf8'))) {
      ids.add(id);
    }
  }
  return ids;
}

function readCheckedDates(rootDir) {
  const repairFile = join(rootDir, REPAIR_PATH);
  const checkedDates = new Map();
  if (!existsSync(repairFile)) {
    return checkedDates;
  }
  const repair = JSON.parse(readFileSync(repairFile, 'utf8'));
  for (const row of repair.requirements ?? []) {
    if (!row?.programId || typeof row.checkedAt !== 'string') continue;
    const day = row.checkedAt.slice(0, 10);
    if (!isValidIsoDate(day)) continue;
    const prev = checkedDates.get(row.programId);
    if (!prev || day > prev) {
      checkedDates.set(row.programId, day);
    }
  }
  return checkedDates;
}

function runGit(rootDir, args) {
  const result = spawnSync('git', args, {
    cwd: rootDir,
    encoding: 'utf8',
    stdio: 'pipe',
  });
  return result.status === 0 ? result.stdout.trim() : null;
}

function splitLines(output) {
  return output ? output.split(/\r?\n/).filter(Boolean) : [];
}

function resolveBaseRef(rootDir, explicitBase) {
  const candidate = explicitBase?.trim() || process.env.BASE_REF?.trim();
  if (candidate) {
    const resolved = runGit(rootDir, ['rev-parse', '--verify', `${candidate}^{commit}`]);
    if (!resolved) {
      throw new Error(`Could not resolve base ref '${candidate}' for sitemap date check.`);
    }
    return runGit(rootDir, ['merge-base', 'HEAD', resolved]) ?? resolved;
  }
  const remoteMain = runGit(rootDir, ['rev-parse', '--verify', 'origin/main']);
  if (remoteMain) {
    return runGit(rootDir, ['merge-base', 'HEAD', 'origin/main']);
  }
  return runGit(rootDir, ['rev-parse', '--verify', 'HEAD~1']);
}

function getChangedFiles(rootDir, baseSha, includeWorkingTree) {
  const committedOut = runGit(rootDir, ['diff', '--name-only', '--no-renames', `${baseSha}...HEAD`]);
  if (committedOut === null) {
    throw new Error(`git diff failed comparing ${baseSha}...HEAD.`);
  }
  const committed = splitLines(committedOut);
  if (!includeWorkingTree) {
    return [...new Set(committed)].sort();
  }
  const stagedOut = runGit(rootDir, ['diff', '--cached', '--name-only', '--no-renames']);
  const unstagedOut = runGit(rootDir, ['diff', '--name-only', '--no-renames']);
  const untrackedOut = runGit(rootDir, ['ls-files', '--others', '--exclude-standard']);
  if (stagedOut === null || unstagedOut === null || untrackedOut === null) {
    throw new Error('git status/diff failed while inspecting working tree.');
  }
  return [
    ...new Set([
      ...committed,
      ...splitLines(stagedOut),
      ...splitLines(unstagedOut),
      ...splitLines(untrackedOut),
    ]),
  ].sort();
}

function routeForStaticFile(filePath, knownRoutes) {
  if (filePath === 'src/app/page.tsx') {
    return '/';
  }
  const match = filePath.match(/^src\/app\/([^/[\]]+)\/([^/]+)\.(ts|tsx)$/);
  if (!match) return null;
  const [, segment, stem, ext] = match;
  if (NON_CONTENT_PAGE_FILES.test(`${stem}.${ext}`)) {
    return null;
  }
  const route = `/${segment}`;
  return knownRoutes.has(route) ? route : null;
}

/**
 * @param {{ rootDir?: string; baseRef?: string; includeWorkingTree?: boolean }} [options]
 * @returns {string[]}
 */
export function checkSitemapDates({
  rootDir = defaultRootDir,
  baseRef,
  includeWorkingTree = false,
} = {}) {
  const errors = [];

  const sitemapFile = join(rootDir, SITEMAP_PATH);
  if (existsSync(sitemapFile)) {
    const sitemapCode = stripComments(readFileSync(sitemapFile, 'utf8'));
    if (/\bnew\s+Date\s*\(|\bDate\.now\s*\(/.test(sitemapCode)) {
      errors.push(`${SITEMAP_PATH} must not use build/request time (new Date() or Date.now()).`);
    }
  }

  const registryFile = join(rootDir, REGISTRY_PATH);
  let headDates;
  try {
    headDates = parsePageContentDates(readFileSync(registryFile, 'utf8'));
  } catch (error) {
    return [error instanceof Error ? error.message : String(error)];
  }

  let baseSha;
  try {
    baseSha = resolveBaseRef(rootDir, baseRef);
  } catch (error) {
    return [...errors, error instanceof Error ? error.message : String(error)];
  }
  if (!baseSha) {
    return errors;
  }

  const baseRegistrySource = runGit(rootDir, ['show', `${baseSha}:${REGISTRY_PATH}`]);
  if (baseRegistrySource === null) {
    return errors;
  }

  let baseDates;
  try {
    baseDates = parsePageContentDates(baseRegistrySource, `${baseSha}:${REGISTRY_PATH}`);
  } catch (error) {
    return [error instanceof Error ? error.message : String(error)];
  }

  const activeDegreeIds = readAllDegreeProgramIds(rootDir);
  for (const [route, baseDate] of baseDates.entries()) {
    const headDate = headDates.get(route);
    if (headDate && headDate < baseDate) {
      errors.push(
        `Sitemap date regression for ${route}: ${headDate} is older than base ${baseDate}. Preserve the newer content date.`,
      );
    } else if (!headDate) {
      const staticPagePath =
        route === '/'
          ? join(rootDir, 'src/app/page.tsx')
          : /^\/[^/]+$/.test(route)
            ? join(rootDir, `src/app${route}/page.tsx`)
            : null;
      const programMatch = route.match(/^\/programs\/([^/]+)$/);
      const stillExists =
        (staticPagePath !== null && existsSync(staticPagePath)) ||
        (programMatch !== null && activeDegreeIds.has(programMatch[1]));
      if (stillExists) {
        errors.push(
          `Sitemap date entry removed for active route ${route} (was ${baseDate}). Preserve the entry in ${REGISTRY_PATH}.`,
        );
      }
    }
  }

  let changedFiles;
  try {
    changedFiles = getChangedFiles(rootDir, baseSha, includeWorkingTree);
  } catch (error) {
    return [...errors, error instanceof Error ? error.message : String(error)];
  }

  const knownStaticRoutes = new Set(
    [...baseDates.keys(), ...headDates.keys()].filter(
      (route) => route === '/' || /^\/[^/]+$/.test(route),
    ),
  );
  const routesNeedingBump = new Map();

  for (const filePath of changedFiles) {
    if (!existsSync(join(rootDir, filePath))) continue;
    const route = routeForStaticFile(filePath, knownStaticRoutes);
    if (!route) continue;
    const files = routesNeedingBump.get(route) ?? [];
    files.push(filePath);
    routesNeedingBump.set(route, files);
  }

  for (const [route, files] of routesNeedingBump.entries()) {
    const baseDate = baseDates.get(route);
    const headDate = headDates.get(route);
    if (!headDate) {
      errors.push(
        `Missing sitemap content date for ${route} (changed: ${files.join(', ')}). Add '${route}' to ${REGISTRY_PATH}.`,
      );
    } else if (baseDate && headDate <= baseDate) {
      errors.push(
        `Page content changed for ${route} (${files.join(', ')}) without bumping ${REGISTRY_PATH} above ${baseDate} (still ${headDate}). See docs/sitemap-content-dates.md.`,
      );
    }
  }

  const checkedDates = readCheckedDates(rootDir);
  for (const filePath of changedFiles) {
    if (!DEGREE_FILES.has(filePath)) continue;
    const absPath = join(rootDir, filePath);
    if (!existsSync(absPath)) continue;
    const headIds = extractProgramIds(readFileSync(absPath, 'utf8'));
    const baseSource = runGit(rootDir, ['show', `${baseSha}:${filePath}`]) ?? '';
    const baseIds = extractProgramIds(baseSource);
    for (const id of headIds) {
      if (baseIds.has(id)) continue;
      const route = `/programs/${id}`;
      const regDate = headDates.get(route);
      const checkedDate = checkedDates.get(id);
      const hasRealDate =
        (regDate && regDate > STALE_DEFAULT_DATE) ||
        (checkedDate && checkedDate > STALE_DEFAULT_DATE);
      if (!hasRealDate) {
        errors.push(
          `New catalogue programme '${id}' in ${filePath} has no sitemap date newer than stale default ${STALE_DEFAULT_DATE}. Add '${route}' to ${REGISTRY_PATH} or a reviewed checkedAt entry in ${REPAIR_PATH}.`,
        );
      }
    }
  }

  return errors;
}

function parseArgs(argv) {
  let rootDir = defaultRootDir;
  let baseRef;
  let includeWorkingTree = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--base') {
      if (!argv[i + 1]) throw new Error('Missing value for --base.');
      baseRef = argv[++i];
    } else if (arg === '--root') {
      if (!argv[i + 1]) throw new Error('Missing value for --root.');
      rootDir = resolve(argv[++i]);
    } else if (arg === '--include-working-tree') {
      includeWorkingTree = true;
    }
  }
  return { rootDir, baseRef, includeWorkingTree };
}

const entryPath = process.argv[1] ? resolve(process.argv[1]) : '';
if (entryPath === fileURLToPath(import.meta.url)) {
  const errors = checkSitemapDates(parseArgs(process.argv.slice(2)));
  if (errors.length > 0) {
    console.error('Sitemap content date check failed:');
    for (const error of errors) {
      console.error(`  - ${error}`);
    }
    process.exit(1);
  }
  console.log('Sitemap content date check passed.');
}
