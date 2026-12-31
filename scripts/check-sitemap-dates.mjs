#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REGISTRY_PATH = 'src/lib/seo/pageContentDates.ts';
const SITEMAP_PATH = 'src/app/sitemap.ts';
const REPAIR_PATH = 'src/data/admissions/catalogueContentRepair.json';
const DYNAMIC_PROGRAM_ROUTE_PATH = 'src/app/programs/[programId]/page.tsx';
const METADATA_PATH = 'src/lib/seo/metadata.ts';
const EDUCATION_HUBS_DATA_PATH = 'src/data/educationHubs.ts';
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

const TEST_OR_STYLE_FILE = /\.(?:test|spec)\.(?:ts|tsx|js|mjs)$|\.css$/;

/** Shared SEO primitives that render across many routes; edits must not force bulk bumps. */
const SHARED_SEO_COMPONENTS = new Set([
  'AdmissionGuidanceText.tsx',
  'CatalogueLinks.tsx',
  'JsonLd.tsx',
  'SekhemCalculatorLink.tsx',
]);

/** Known single-hub / single-programme guide components under src/components/seo/. */
const SEO_COMPONENT_ROUTES = {
  'AccountingComparison.tsx': ['/programs/accounting'],
  'BusinessAdmissions.tsx': ['/programs/business'],
  'CivilGuide.tsx': ['/programs/civil'],
  'CsComparison.tsx': ['/programs/cs'],
  'DataScienceComparison.tsx': ['/programs/datascience'],
  'EconomicsComparison.tsx': ['/programs/economics'],
  'EducationGuide.tsx': ['/programs/education'],
  'EeComparison.tsx': ['/programs/ee'],
  'EngineeringGuide.tsx': ['/programs/engineering'],
  'FineArtsGuide.tsx': ['/programs/fine_arts'],
  'HaifaNursingPathways.tsx': ['/programs/haifa_nursing'],
  'HaifaPsychologyOfek.tsx': ['/programs/haifa_psychology'],
  'IndustrialGuide.tsx': ['/programs/industrial'],
  'LawBarOutcomes.tsx': ['/programs/law'],
  'MedicineGuide.tsx': ['/programs/medicine'],
  'NursingGuide.tsx': ['/programs/nursing'],
  'PharmacyGuide.tsx': ['/programs/pharmacy'],
  'PoliticalScienceComparison.tsx': ['/programs/political_science'],
  'PrepGuide.tsx': ['/programs/prep'],
  'PsychologyComparison.tsx': ['/programs/psychology'],
  'SocialHumanitiesGuide.tsx': ['/programs/social_humanities'],
};

/** Companion hub-content data files mapped to their primary hub/programme route(s). */
const HUB_DATA_ROUTES = {
  'src/data/civilGuide.ts': ['/programs/civil'],
  'src/data/csComparison.ts': ['/programs/cs'],
  'src/data/dataScienceAdmissions.ts': ['/programs/datascience'],
  'src/data/economicsComparison.ts': ['/programs/economics'],
  'src/data/eeComparison.ts': ['/programs/ee'],
  'src/data/fineArtsGuide.json': ['/programs/fine_arts'],
  'src/data/haifaNursingPathways.ts': ['/programs/haifa_nursing'],
  'src/data/industrialEngineering.ts': ['/programs/industrial'],
  'src/data/lawBarOutcomes.ts': ['/programs/law'],
  'src/data/medicineGuide.ts': ['/programs/medicine'],
  'src/data/nursingInstitutions.ts': ['/programs/nursing'],
  'src/data/nursingRegions.ts': ['/programs/nursing'],
  'src/data/politicalScience.ts': ['/programs/political_science'],
  'src/data/psychologyComparison.ts': ['/programs/psychology'],
  'src/lib/prepGuide.ts': ['/programs/prep'],
  'src/lib/seo/socialHumanities.ts': ['/programs/social_humanities'],
};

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

function normalizeCodeBlock(source) {
  return stripComments(source)
    .replace(/\s+/g, ' ')
    .replace(/,\s*([}\]])/g, ' $1')
    .replace(/\s+/g, ' ')
    .trim();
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

/**
 * Extract top-level object literals in a degree data file keyed by their `id: '...'` field.
 * Preserves full normalized object text so edits to existing programmes can be detected reliably.
 *
 * @param {string} source
 * @returns {Map<string, string>}
 */
export function extractProgramBlocks(source) {
  const blocks = new Map();
  const stack = [];
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    const next = source[i + 1];

    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i += 1;
      }
      continue;
    }
    if (inSingle) {
      if (ch === '\\') {
        i += 1;
      } else if (ch === "'") {
        inSingle = false;
      }
      continue;
    }
    if (inDouble) {
      if (ch === '\\') {
        i += 1;
      } else if (ch === '"') {
        inDouble = false;
      }
      continue;
    }
    if (inTemplate) {
      if (ch === '\\') {
        i += 1;
      } else if (ch === '`') {
        inTemplate = false;
      }
      continue;
    }

    if (ch === '/' && next === '/') {
      inLineComment = true;
      i += 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      inBlockComment = true;
      i += 1;
      continue;
    }
    if (ch === "'") {
      inSingle = true;
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      continue;
    }
    if (ch === '`') {
      inTemplate = true;
      continue;
    }

    if (ch === '{') {
      stack.push(i);
    } else if (ch === '}' && stack.length > 0) {
      const start = stack.pop();
      const rawBlock = source.slice(start, i + 1);
      // Match an object literal whose own `id` field appears at the top of the block.
      const idMatch = rawBlock.match(
        /^\{\s*(?:\/\/[^\n]*\n\s*|\/\*[\s\S]*?\*\/\s*)*id:\s*'([a-z0-9_]+)'/,
      );
      if (idMatch) {
        blocks.set(idMatch[1], normalizeCodeBlock(rawBlock));
      }
    }
  }

  return blocks;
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

function parseCheckedDates(source) {
  const checkedDates = new Map();
  if (!source) {
    return checkedDates;
  }
  let repair;
  try {
    repair = JSON.parse(source);
  } catch {
    return checkedDates;
  }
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

function readCheckedDates(rootDir) {
  const repairFile = join(rootDir, REPAIR_PATH);
  if (!existsSync(repairFile)) {
    return new Map();
  }
  return parseCheckedDates(readFileSync(repairFile, 'utf8'));
}

function runGit(rootDir, args) {
  const result = spawnSync('git', args, {
    cwd: rootDir,
    encoding: 'utf8',
    stdio: 'pipe',
  });
  return result.status === 0 ? result.stdout.trim() : null;
}

function runGitRaw(rootDir, args) {
  const result = spawnSync('git', args, {
    cwd: rootDir,
    encoding: 'utf8',
    stdio: 'pipe',
  });
  return result.status === 0 ? result.stdout : null;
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
  const committedOut = runGit(rootDir, [
    'diff',
    '--name-only',
    '--no-renames',
    `${baseSha}...HEAD`,
  ]);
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

function getFileDiff(rootDir, baseSha, filePath, includeWorkingTree) {
  const args = includeWorkingTree
    ? ['diff', '-U0', '--no-renames', baseSha, '--', filePath]
    : ['diff', '-U0', '--no-renames', `${baseSha}...HEAD`, '--', filePath];
  return runGitRaw(rootDir, args) ?? '';
}

function readHeadOrWorkingFile(rootDir, filePath, includeWorkingTree) {
  if (includeWorkingTree) {
    const abs = join(rootDir, filePath);
    return existsSync(abs) ? readFileSync(abs, 'utf8') : null;
  }
  const committed = runGitRaw(rootDir, ['show', `HEAD:${filePath}`]);
  if (committed !== null) return committed;
  const abs = join(rootDir, filePath);
  return existsSync(abs) ? readFileSync(abs, 'utf8') : null;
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

function addRouteReason(map, route, reason) {
  const list = map.get(route) ?? [];
  if (!list.includes(reason)) {
    list.push(reason);
  }
  map.set(route, list);
}

/**
 * Parse unified diff (`-U0`) into hunks with base/head line ranges and changed lines.
 * @param {string} diffText
 */
function parseUnifiedDiffHunks(diffText) {
  const hunks = [];
  let current = null;
  for (const line of diffText.split(/\r?\n/)) {
    const header = line.match(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/);
    if (header) {
      if (current) hunks.push(current);
      current = {
        oldStart: Number(header[1]),
        oldCount: header[2] === undefined ? 1 : Number(header[2]),
        newStart: Number(header[3]),
        newCount: header[4] === undefined ? 1 : Number(header[4]),
        added: [],
        removed: [],
      };
      continue;
    }
    if (!current) continue;
    if (line.startsWith('+') && !line.startsWith('+++')) {
      current.added.push(line.slice(1));
    } else if (line.startsWith('-') && !line.startsWith('---')) {
      current.removed.push(line.slice(1));
    }
  }
  if (current) hunks.push(current);
  return hunks;
}

/**
 * Return the set of 1-indexed line numbers belonging to single-line or multi-line import statements.
 * @param {string} source
 * @returns {Set<number>}
 */
function computeImportLineNumbers(source) {
  const importLines = new Set();
  const lines = source.split(/\r?\n/);
  let inImport = false;
  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i].trim();
    if (!inImport && /^import\b/.test(trimmed)) {
      inImport = true;
    }
    if (inImport) {
      importLines.add(i + 1);
      if (/;\s*(?:\/\/.*)?$/.test(trimmed) || /\bfrom\s+['"][^'"]+['"]\s*;?\s*$/.test(trimmed)) {
        inImport = false;
      }
    }
  }
  return importLines;
}

/**
 * Mask string literals and comments with spaces while keeping exact character offsets and newlines,
 * so structural brace/paren matching never confuses punctuation inside strings or comments.
 * Template expression interpolations (`${...}`) stay unmasked.
 * @param {string} source
 * @returns {string}
 */
function maskStringsAndComments(source) {
  const out = new Array(source.length);
  let i = 0;
  let inLineComment = false;
  let inBlockComment = false;
  let inSingle = false;
  let inDouble = false;
  /** @type {number[]} */
  const templateBraceDepths = [];
  let inTemplateText = false;

  const maskChar = (ch) => (ch === '\n' || ch === '\r' ? ch : ' ');

  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];

    if (inLineComment) {
      out[i] = maskChar(ch);
      if (ch === '\n') inLineComment = false;
      i += 1;
      continue;
    }
    if (inBlockComment) {
      out[i] = maskChar(ch);
      if (ch === '*' && next === '/') {
        out[i + 1] = ' ';
        inBlockComment = false;
        i += 2;
        continue;
      }
      i += 1;
      continue;
    }
    if (inSingle) {
      out[i] = maskChar(ch);
      if (ch === '\\' && i + 1 < source.length) {
        out[i + 1] = maskChar(next);
        i += 2;
        continue;
      }
      if (ch === "'") inSingle = false;
      i += 1;
      continue;
    }
    if (inDouble) {
      out[i] = maskChar(ch);
      if (ch === '\\' && i + 1 < source.length) {
        out[i + 1] = maskChar(next);
        i += 2;
        continue;
      }
      if (ch === '"') inDouble = false;
      i += 1;
      continue;
    }
    if (inTemplateText) {
      if (ch === '\\' && i + 1 < source.length) {
        out[i] = ' ';
        out[i + 1] = maskChar(next);
        i += 2;
        continue;
      }
      if (ch === '$' && next === '{') {
        out[i] = ' ';
        out[i + 1] = '{';
        templateBraceDepths.push(0);
        inTemplateText = false;
        i += 2;
        continue;
      }
      out[i] = maskChar(ch);
      if (ch === '`') inTemplateText = false;
      i += 1;
      continue;
    }

    if (ch === '/' && next === '/') {
      out[i] = ' ';
      out[i + 1] = ' ';
      inLineComment = true;
      i += 2;
      continue;
    }
    if (ch === '/' && next === '*') {
      out[i] = ' ';
      out[i + 1] = ' ';
      inBlockComment = true;
      i += 2;
      continue;
    }
    if (ch === "'") {
      out[i] = ' ';
      inSingle = true;
      i += 1;
      continue;
    }
    if (ch === '"') {
      out[i] = ' ';
      inDouble = true;
      i += 1;
      continue;
    }
    if (ch === '`') {
      out[i] = ' ';
      inTemplateText = true;
      i += 1;
      continue;
    }

    if (templateBraceDepths.length > 0) {
      if (ch === '{') {
        templateBraceDepths[templateBraceDepths.length - 1] += 1;
      } else if (ch === '}') {
        if (templateBraceDepths[templateBraceDepths.length - 1] === 0) {
          templateBraceDepths.pop();
          out[i] = '}';
          inTemplateText = true;
          i += 1;
          continue;
        }
        templateBraceDepths[templateBraceDepths.length - 1] -= 1;
      }
    }

    out[i] = ch;
    i += 1;
  }

  return out.join('');
}

/**
 * Discover route mappings for imported symbols & boolean flags in a dynamic route/metadata file.
 * @param {string} source
 */
function buildDynamicFileMaps(source) {
  const symbolToRoutes = new Map();
  const flagToRoutes = new Map();

  // Map symbols imported from src/components/seo/* or hub data files.
  for (const match of source.matchAll(
    /import\s+(?:([A-Za-z0-9_$]+)\s*,?\s*)?(?:\{([^}]*)\})?\s*from\s*'@\/(components\/seo\/[^']+|data\/[^']+|lib\/[^']+)';/g,
  )) {
    const defaultImport = match[1];
    const namedBlock = match[2] ?? '';
    const relImport = match[3];
    let routes = null;
    if (relImport.startsWith('components/seo/')) {
      const fileName = `${basename(relImport)}.tsx`;
      routes = SEO_COMPONENT_ROUTES[fileName] ?? null;
    } else {
      routes =
        HUB_DATA_ROUTES[`src/${relImport}.ts`] ?? HUB_DATA_ROUTES[`src/${relImport}`] ?? null;
    }
    if (!routes) continue;
    if (defaultImport) {
      symbolToRoutes.set(defaultImport, routes);
    }
    for (const part of namedBlock.split(',')) {
      const cleaned = part.trim().replace(/^type\s+/, '');
      if (!cleaned) continue;
      const local = cleaned.includes(' as ') ? cleaned.split(/\s+as\s+/)[1].trim() : cleaned;
      if (local) symbolToRoutes.set(local, routes);
    }
  }

  // Map local flags like `const isCsHub = isGeneral && program.id === 'cs';`.
  // Never match `institution.id === '...'` or other non-programme `.id` properties.
  for (const match of source.matchAll(
    /\bconst\s+(is[A-Z][A-Za-z0-9_]*)\s*=\s*[^;\n]*?(?:(?<![.\w])(?:programId|sourceProgramId|id)|\b(?:program|source)\.id)\s*===\s*'([a-z0-9_]+)'/g,
  )) {
    flagToRoutes.set(match[1], [`/programs/${match[2]}`]);
  }

  return { symbolToRoutes, flagToRoutes };
}

/**
 * Count programme/hub route references in a code snippet.
 * Only matches programme identifiers (`programId`, `sourceProgramId`, `program.id`, `source.id`,
 * or bare `id`) — never `institution.id` or other member `.id` lookups.
 */
function countRoutesInCode(
  snippet,
  { symbolToRoutes, flagToRoutes, includeNegated = false, includeSymbols = true },
) {
  const counts = new Map();
  const bump = (route) => counts.set(route, (counts.get(route) ?? 0) + 1);

  const op = includeNegated ? '[!=]==?' : '===?';
  const idCondRegex = new RegExp(
    `(?:(?<![.\\w])(?:programId|sourceProgramId|id)|\\b(?:program|source)\\.id)\\s*${op}\\s*'([a-z0-9_]+)'`,
    'g',
  );
  for (const match of snippet.matchAll(idCondRegex)) {
    bump(`/programs/${match[1]}`);
  }

  for (const [flag, mapped] of flagToRoutes.entries()) {
    const flagRegex = includeNegated
      ? new RegExp(`\\b${flag}\\b`, 'g')
      : new RegExp(`(?<![!\\w])${flag}\\b`, 'g');
    const matches = snippet.match(flagRegex);
    if (matches) {
      for (const route of mapped) {
        counts.set(route, (counts.get(route) ?? 0) + matches.length);
      }
    }
  }

  if (includeSymbols) {
    for (const [symbol, mapped] of symbolToRoutes.entries()) {
      const symRegex = new RegExp(`\\b${symbol}\\b`, 'g');
      const matches = snippet.match(symRegex);
      if (matches) {
        for (const route of mapped) {
          counts.set(route, (counts.get(route) ?? 0) + matches.length);
        }
      }
    }
  }

  return counts;
}

/**
 * Extract programme/hub routes directly referenced in a code snippet.
 */
function extractRoutesFromCode(
  snippet,
  { symbolToRoutes, flagToRoutes, includeNegated = false, includeSymbols = true },
) {
  return new Set(
    countRoutesInCode(snippet, {
      symbolToRoutes,
      flagToRoutes,
      includeNegated,
      includeSymbols,
    }).keys(),
  );
}

/**
 * Compute character start offsets for each 0-indexed line in a source string.
 * @param {string} source
 * @returns {number[]}
 */
function computeLineOffsets(source) {
  const offsets = [0];
  for (let i = 0; i < source.length; i += 1) {
    if (source[i] === '\n') {
      offsets.push(i + 1);
    }
  }
  return offsets;
}

function skipWhitespaceBackward(text, index) {
  let pos = index;
  while (pos >= 0 && /\s/.test(text[pos])) {
    pos -= 1;
  }
  return pos;
}

/**
 * Given a closing `)` at `closeIdx` in masked text, find its matching `(`.
 */
function findMatchingOpenParen(masked, closeIdx) {
  let depth = 0;
  for (let i = closeIdx; i >= 0; i -= 1) {
    if (masked[i] === ')') depth += 1;
    else if (masked[i] === '(') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * Extract the condition expression directly preceding `&&` or `?` before an enclosing `(` at `parenPos`.
 */
function extractGuardBeforeParen(source, masked, parenPos) {
  const beforeParen = skipWhitespaceBackward(masked, parenPos - 1);
  if (beforeParen < 0) return null;

  let guardEnd = -1;
  if (masked[beforeParen] === '?') {
    guardEnd = beforeParen;
  } else if (beforeParen >= 1 && masked[beforeParen] === '&' && masked[beforeParen - 1] === '&') {
    guardEnd = beforeParen - 1;
  } else {
    // Not a `cond && (` or `cond ? (` guard (for example `: (` ternary else branch or `map((x) => (`).
    return null;
  }

  let depthParen = 0;
  let depthBrace = 0;
  let depthBracket = 0;
  let guardStart = 0;
  for (let i = guardEnd - 1; i >= 0; i -= 1) {
    const ch = masked[i];
    if (ch === ')') depthParen += 1;
    else if (ch === '(') {
      if (depthParen === 0) {
        guardStart = i + 1;
        break;
      }
      depthParen -= 1;
    } else if (ch === '}') depthBrace += 1;
    else if (ch === '{') {
      if (depthBrace === 0) {
        guardStart = i + 1;
        break;
      }
      depthBrace -= 1;
    } else if (ch === ']') depthBracket += 1;
    else if (ch === '[') {
      if (depthBracket === 0) {
        guardStart = i + 1;
        break;
      }
      depthBracket -= 1;
    } else if (depthParen === 0 && depthBrace === 0 && depthBracket === 0) {
      if (ch === ';' || ch === ':' || ch === '=') {
        // Allow `===` / `!==` / `==` / `!=` / `<=` / `>=` inside the condition itself.
        if (
          ch === '=' &&
          (masked[i - 1] === '=' ||
            masked[i - 1] === '!' ||
            masked[i - 1] === '<' ||
            masked[i - 1] === '>' ||
            masked[i + 1] === '=')
        ) {
          continue;
        }
        guardStart = i + 1;
        break;
      }
    }
  }
  return source.slice(guardStart, guardEnd).trim();
}

/**
 * Structurally walk enclosing `{ ... }` and `( ... )` scopes around `oneIndexedLine`
 * to find ONLY conditional guards (`if (...) {`, `{cond && (...)}`, `cond ? (...) : ...`)
 * or subject-map entries (`softwareeng: ...`) that actually wrap the line.
 * Never reads closed sibling statements, JSX attributes (`className={...}`), negated guards,
 * or ternary else branches.
 */
function findEnclosingRoutes(
  source,
  masked,
  lines,
  lineOffsets,
  oneIndexedLine,
  { symbolToRoutes, flagToRoutes, knownProgramIds },
) {
  const routes = new Set();
  if (!lines.length || oneIndexedLine < 1) return routes;

  const startIdx = Math.min(oneIndexedLine - 1, lines.length - 1);
  const currentLine = lines[startIdx] ?? '';

  // Check if the changed line itself is an entry in a subject lookup map (`softwareeng: '...'`).
  const keyMatch = currentLine.match(/^\s*([a-z0-9_]+)\s*:\s*['"`]/);
  if (keyMatch && knownProgramIds.has(keyMatch[1])) {
    routes.add(`/programs/${keyMatch[1]}`);
  }

  const startOffset = lineOffsets[startIdx] ?? 0;
  let braceDepth = 0;
  let parenDepth = 0;

  for (let pos = startOffset - 1; pos >= 0; pos -= 1) {
    const ch = masked[pos];

    if (ch === '}') {
      braceDepth += 1;
      continue;
    }
    if (ch === '{') {
      if (braceDepth > 0) {
        braceDepth -= 1;
        continue;
      }
      // Enclosing `{` at `pos`!
      const prev = skipWhitespaceBackward(masked, pos - 1);

      // Skip JSX attribute expressions (`className={...}`, `href={...}`).
      if (prev >= 0 && masked[prev] === '=') {
        continue;
      }

      // Case 1: `if (<cond>) {` or `else if (<cond>) {` or top-level function declaration.
      if (prev >= 0 && masked[prev] === ')') {
        const condStart = findMatchingOpenParen(masked, prev);
        if (condStart >= 0) {
          const beforeCond = masked.slice(Math.max(0, condStart - 80), condStart);
          if (/\bif\s*$/.test(beforeCond)) {
            const condText = source.slice(condStart + 1, prev);
            for (const r of extractRoutesFromCode(condText, {
              symbolToRoutes,
              flagToRoutes,
              includeNegated: false,
              includeSymbols: false,
            })) {
              routes.add(r);
            }
          } else if (/\bexport\s+(?:default\s+)?(?:async\s+)?function\b/.test(beforeCond)) {
            break;
          }
        }
        continue;
      }

      // Case 2: Object entry keyed by a known programme id (`softwareeng: { ... }`).
      if (prev >= 0 && masked[prev] === ':') {
        const keyWindow = source.slice(Math.max(0, prev - 60), prev);
        const objKey = keyWindow.match(/(?:^|[,{\s])([a-z0-9_]+)\s*$/);
        if (objKey && knownProgramIds.has(objKey[1])) {
          routes.add(`/programs/${objKey[1]}`);
        }
        continue;
      }

      // Case 3: JSX conditional expression `{<cond> && ...}` or `{<cond> ? ... : ...}`
      // where the target line is inside the guarded branch.
      let dParen = 0;
      let dBrace = 0;
      let dBracket = 0;
      let condEnd = -1;
      let isTernary = false;
      let sawColonAfterTernary = false;
      for (let k = pos + 1; k < startOffset; k += 1) {
        const c = masked[k];
        if (c === '(') dParen += 1;
        else if (c === ')') dParen -= 1;
        else if (c === '{') dBrace += 1;
        else if (c === '}') dBrace -= 1;
        else if (c === '[') dBracket += 1;
        else if (c === ']') dBracket -= 1;
        else if (dParen === 0 && dBrace === 0 && dBracket === 0) {
          if (condEnd === -1) {
            if (c === '&' && masked[k + 1] === '&') {
              condEnd = k;
              break;
            }
            if (c === '?') {
              condEnd = k;
              isTernary = true;
              continue;
            }
            if (c === '<' || c === ';') {
              break;
            }
          } else if (isTernary && c === ':') {
            sawColonAfterTernary = true;
            break;
          }
        }
      }
      if (condEnd !== -1 && (!isTernary || !sawColonAfterTernary)) {
        const condText = source.slice(pos + 1, condEnd);
        for (const r of extractRoutesFromCode(condText, {
          symbolToRoutes,
          flagToRoutes,
          includeNegated: false,
          includeSymbols: false,
        })) {
          routes.add(r);
        }
      }
      continue;
    }

    if (ch === ')') {
      parenDepth += 1;
      continue;
    }
    if (ch === '(') {
      if (parenDepth > 0) {
        parenDepth -= 1;
        continue;
      }
      // Enclosing `(` at `pos` (handles chained ternaries like `) : isArchitectureHub ? (\n ... \n)`).
      const guard = extractGuardBeforeParen(source, masked, pos);
      if (guard) {
        for (const r of extractRoutesFromCode(guard, {
          symbolToRoutes,
          flagToRoutes,
          includeNegated: false,
          includeSymbols: false,
        })) {
          routes.add(r);
        }
      }
    }
  }

  return routes;
}

/**
 * Attribute changes in src/app/programs/[programId]/page.tsx or src/lib/seo/metadata.ts
 * to the specific programme/hub routes whose branches or copy were modified.
 */
function attributeDynamicRouteChanges(
  rootDir,
  baseSha,
  filePath,
  includeWorkingTree,
  knownProgramIds,
) {
  const diffText = getFileDiff(rootDir, baseSha, filePath, includeWorkingTree);
  if (!diffText) return new Set();

  const headSource = readHeadOrWorkingFile(rootDir, filePath, includeWorkingTree) ?? '';
  const baseSource = runGitRaw(rootDir, ['show', `${baseSha}:${filePath}`]) ?? '';
  const headLines = headSource.split(/\r?\n/);
  const baseLines = baseSource.split(/\r?\n/);
  const headMasked = maskStringsAndComments(headSource);
  const baseMasked = maskStringsAndComments(baseSource);
  const headOffsets = computeLineOffsets(headSource);
  const baseOffsets = computeLineOffsets(baseSource);
  const headImportLines = computeImportLineNumbers(headSource);
  const baseImportLines = computeImportLineNumbers(baseSource);
  const headMaps = buildDynamicFileMaps(headSource);
  const baseMaps = buildDynamicFileMaps(baseSource);

  const routes = new Set();
  const hunks = parseUnifiedDiffHunks(diffText);

  for (const hunk of hunks) {
    const changedAdded = [];
    for (let i = 0; i < hunk.added.length; i += 1) {
      if (!headImportLines.has(hunk.newStart + i)) {
        changedAdded.push(hunk.added[i]);
      }
    }
    const changedRemoved = [];
    for (let i = 0; i < hunk.removed.length; i += 1) {
      if (!baseImportLines.has(hunk.oldStart + i)) {
        changedRemoved.push(hunk.removed[i]);
      }
    }

    if (changedAdded.length === 0 && changedRemoved.length === 0) {
      continue;
    }

    // Diff-aware direct route attribution: only attribute programme/hub identifiers whose
    // occurrence count actually changed in the hunk (never untouched flags in a reformatted
    // condition or shared className expression such as `!isMedicineHub` or `isCsHub || ...`).
    const addedCounts = countRoutesInCode(changedAdded.join('\n'), {
      ...headMaps,
      includeNegated: true,
    });
    const removedCounts = countRoutesInCode(changedRemoved.join('\n'), {
      ...baseMaps,
      includeNegated: true,
    });
    const diffDirectRoutes = new Set();
    for (const route of new Set([...addedCounts.keys(), ...removedCounts.keys()])) {
      if ((addedCounts.get(route) ?? 0) !== (removedCounts.get(route) ?? 0)) {
        diffDirectRoutes.add(route);
        routes.add(route);
      }
    }

    // Check key entries in subject maps on added/removed lines.
    let sawSubjectMapKey = false;
    for (const line of [...changedAdded, ...changedRemoved]) {
      const keyMatch = line.match(/^\s*([a-z0-9_]+)\s*:\s*['"`]/);
      if (keyMatch && knownProgramIds.has(keyMatch[1])) {
        routes.add(`/programs/${keyMatch[1]}`);
        sawSubjectMapKey = true;
      }
    }

    // If a hunk modified body copy on a single-line guarded expression without adding/removing
    // any route identifier (e.g. `{program.id === 'law' && <p>New copy</p>}`), attribute its
    // positive guard. Skip shared className/boolean-attribute lines.
    if (diffDirectRoutes.size === 0 && !sawSubjectMapKey) {
      for (const line of changedAdded) {
        if (/\bclassName\s*=/.test(line)) continue;
        for (const r of extractRoutesFromCode(line, { ...headMaps, includeNegated: false })) {
          routes.add(r);
        }
      }
      for (const line of changedRemoved) {
        if (/\bclassName\s*=/.test(line)) continue;
        for (const r of extractRoutesFromCode(line, { ...baseMaps, includeNegated: false })) {
          routes.add(r);
        }
      }
    }

    if (hunk.newCount > 0) {
      for (let lineNo = hunk.newStart; lineNo < hunk.newStart + hunk.newCount; lineNo += 1) {
        if (headImportLines.has(lineNo)) continue;
        for (const r of findEnclosingRoutes(
          headSource,
          headMasked,
          headLines,
          headOffsets,
          lineNo,
          {
            ...headMaps,
            knownProgramIds,
          },
        )) {
          routes.add(r);
        }
      }
    }
    if (hunk.oldCount > 0) {
      for (let lineNo = hunk.oldStart; lineNo < hunk.oldStart + hunk.oldCount; lineNo += 1) {
        if (baseImportLines.has(lineNo)) continue;
        for (const r of findEnclosingRoutes(
          baseSource,
          baseMasked,
          baseLines,
          baseOffsets,
          lineNo,
          {
            ...baseMaps,
            knownProgramIds,
          },
        )) {
          routes.add(r);
        }
      }
    }
  }

  return routes;
}

/**
 * Dynamically infer hub/programme route(s) for a component under src/components/seo/
 * or hub data file not listed in the static maps (for example newly added *Guide.tsx files).
 */
function inferRoutesForSeoFile(rootDir, filePath, includeWorkingTree, knownProgramIds) {
  const source = readHeadOrWorkingFile(rootDir, filePath, includeWorkingTree) ?? '';
  const inferred = new Set();

  // 1. Explicit `*_HUB_PATH = '/programs/<id>'` or canonical path export in the file itself.
  for (const match of source.matchAll(
    /\b[A-Z0-9_]*PATH\s*=\s*'(\/programs\/[a-z0-9_]+)'|canonical:\s*'(\/programs\/[a-z0-9_]+)'/g,
  )) {
    inferred.add(match[1] ?? match[2]);
  }
  if (inferred.size > 0) return [...inferred];

  // 2. Scan src/app/programs/[programId]/page.tsx for imports of this component/data module.
  const pageSource = readHeadOrWorkingFile(rootDir, DYNAMIC_PROGRAM_ROUTE_PATH, includeWorkingTree);
  if (!pageSource) return [];

  const importSpecifier = filePath.replace(/^src\//, '@/').replace(/\.(?:ts|tsx|json)$/, '');
  const escaped = importSpecifier.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const importRegex = new RegExp(
    `import\\s+(?:([A-Za-z0-9_$]+)\\s*,?\\s*)?(?:\\{([^}]*)\\})?\\s*from\\s*'${escaped}(?:\\.json)?';`,
    'g',
  );
  const importedSymbols = new Set();
  for (const match of pageSource.matchAll(importRegex)) {
    if (match[1]) importedSymbols.add(match[1]);
    for (const part of (match[2] ?? '').split(',')) {
      const cleaned = part.trim().replace(/^type\s+/, '');
      if (!cleaned) continue;
      const local = cleaned.includes(' as ') ? cleaned.split(/\s+as\s+/)[1].trim() : cleaned;
      if (local) importedSymbols.add(local);
    }
  }
  if (importedSymbols.size === 0) return [];

  const pageLines = pageSource.split(/\r?\n/);
  const pageMasked = maskStringsAndComments(pageSource);
  const pageOffsets = computeLineOffsets(pageSource);
  const pageImportLines = computeImportLineNumbers(pageSource);
  const pageMaps = buildDynamicFileMaps(pageSource);
  for (let idx = 0; idx < pageLines.length; idx += 1) {
    if (pageImportLines.has(idx + 1)) continue;
    const line = pageLines[idx];
    for (const sym of importedSymbols) {
      if (new RegExp(`\\b${sym}\\b`).test(line)) {
        for (const r of extractRoutesFromCode(line, { ...pageMaps, includeNegated: false })) {
          inferred.add(r);
        }
        for (const r of findEnclosingRoutes(
          pageSource,
          pageMasked,
          pageLines,
          pageOffsets,
          idx + 1,
          { ...pageMaps, knownProgramIds },
        )) {
          inferred.add(r);
        }
      }
    }
  }
  return [...inferred];
}

/**
 * Attribute edits in src/data/educationHubs.ts to the specific education hub slug(s) changed.
 */
function attributeEducationHubsChanges(rootDir, baseSha, includeWorkingTree) {
  const headSource =
    readHeadOrWorkingFile(rootDir, EDUCATION_HUBS_DATA_PATH, includeWorkingTree) ?? '';
  const baseSource = runGitRaw(rootDir, ['show', `${baseSha}:${EDUCATION_HUBS_DATA_PATH}`]) ?? '';

  const parseHubVars = (source) => {
    const slugToVar = new Map();
    for (const match of source.matchAll(/\[\s*'([a-z0-9_]+)'\s*,\s*([A-Za-z0-9_]+)\s*\]/g)) {
      slugToVar.set(match[1], match[2]);
    }
    const varToBlock = new Map();
    for (const match of source.matchAll(
      /const\s+([A-Za-z0-9_]+)\s*:\s*EducationHub\s*=\s*(\{[\s\S]*?\n\});/g,
    )) {
      varToBlock.set(match[1], normalizeCodeBlock(match[2]));
    }
    const slugToBlock = new Map();
    for (const [slug, varName] of slugToVar.entries()) {
      if (varToBlock.has(varName)) {
        slugToBlock.set(slug, varToBlock.get(varName));
      }
    }
    return slugToBlock;
  };

  const headHubs = parseHubVars(headSource);
  const baseHubs = parseHubVars(baseSource);
  const routes = new Set();
  for (const [slug, block] of headHubs.entries()) {
    if (!baseHubs.has(slug) || baseHubs.get(slug) !== block) {
      routes.add(`/programs/${slug}`);
    }
  }
  return routes;
}

/**
 * Attribute edits in EducationHubGuide.tsx to any specific education hub slug(s) referenced in its diff.
 */
function attributeEducationHubGuideComponentChanges(
  rootDir,
  baseSha,
  filePath,
  includeWorkingTree,
  knownProgramIds,
) {
  const diffText = getFileDiff(rootDir, baseSha, filePath, includeWorkingTree);
  const routes = new Set();
  for (const hunk of parseUnifiedDiffHunks(diffText)) {
    const text = [...hunk.added, ...hunk.removed].join('\n');
    for (const match of text.matchAll(/'([a-z0-9_]+)'/g)) {
      const candidate = match[1];
      if (knownProgramIds.has(candidate)) {
        routes.add(`/programs/${candidate}`);
      }
    }
  }
  return routes;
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
  const knownProgramIds = new Set(activeDegreeIds);
  for (const route of [...baseDates.keys(), ...headDates.keys()]) {
    const match = route.match(/^\/programs\/([^/]+)$/);
    if (match) knownProgramIds.add(match[1]);
  }

  const routesNeedingBump = new Map();

  for (const filePath of changedFiles) {
    if (!existsSync(join(rootDir, filePath))) continue;
    if (TEST_OR_STYLE_FILE.test(filePath)) continue;

    // 1. Static top-level app pages under src/app/<segment>/.
    const staticRoute = routeForStaticFile(filePath, knownStaticRoutes);
    if (staticRoute) {
      addRouteReason(routesNeedingBump, staticRoute, filePath);
      continue;
    }

    // 2. Dynamic programme / subject-hub route and metadata module.
    if (filePath === DYNAMIC_PROGRAM_ROUTE_PATH || filePath === METADATA_PATH) {
      const dynamicRoutes = attributeDynamicRouteChanges(
        rootDir,
        baseSha,
        filePath,
        includeWorkingTree,
        knownProgramIds,
      );
      for (const route of dynamicRoutes) {
        addRouteReason(routesNeedingBump, route, filePath);
      }
      continue;
    }

    // 3. Hub and programme guide components under src/components/seo/.
    if (filePath.startsWith('src/components/seo/') && filePath.endsWith('.tsx')) {
      const fileName = basename(filePath);
      if (SHARED_SEO_COMPONENTS.has(fileName)) continue;
      if (fileName === 'EducationHubGuide.tsx') {
        const eduRoutes = attributeEducationHubGuideComponentChanges(
          rootDir,
          baseSha,
          filePath,
          includeWorkingTree,
          knownProgramIds,
        );
        for (const route of eduRoutes) {
          addRouteReason(routesNeedingBump, route, filePath);
        }
        continue;
      }
      const mapped =
        SEO_COMPONENT_ROUTES[fileName] ??
        inferRoutesForSeoFile(rootDir, filePath, includeWorkingTree, knownProgramIds);
      for (const route of mapped) {
        addRouteReason(routesNeedingBump, route, filePath);
      }
      continue;
    }

    // 4. Companion hub data files.
    if (filePath === EDUCATION_HUBS_DATA_PATH) {
      for (const route of attributeEducationHubsChanges(rootDir, baseSha, includeWorkingTree)) {
        addRouteReason(routesNeedingBump, route, filePath);
      }
      continue;
    }
    if (Object.hasOwn(HUB_DATA_ROUTES, filePath)) {
      for (const route of HUB_DATA_ROUTES[filePath]) {
        addRouteReason(routesNeedingBump, route, filePath);
      }
      continue;
    }
    if (filePath.startsWith('src/data/') && /(?:Guide|Comparison)\.(?:ts|json)$/.test(filePath)) {
      for (const route of inferRoutesForSeoFile(
        rootDir,
        filePath,
        includeWorkingTree,
        knownProgramIds,
      )) {
        addRouteReason(routesNeedingBump, route, filePath);
      }
    }
  }

  const headCheckedDates = readCheckedDates(rootDir);
  const baseCheckedDates = parseCheckedDates(
    runGitRaw(rootDir, ['show', `${baseSha}:${REPAIR_PATH}`]),
  );

  for (const [route, files] of routesNeedingBump.entries()) {
    const baseDate = baseDates.get(route);
    const headDate = headDates.get(route);
    const programMatch = route.match(/^\/programs\/([^/]+)$/);
    const programId = programMatch?.[1];
    const baseChecked = programId ? baseCheckedDates.get(programId) : undefined;
    const headChecked = programId ? headCheckedDates.get(programId) : undefined;
    const checkedBumped =
      Boolean(headChecked) &&
      (baseChecked ? headChecked > baseChecked : headChecked > STALE_DEFAULT_DATE);

    if (!headDate) {
      if (checkedBumped) continue;
      errors.push(
        `Missing sitemap content date for ${route} (changed: ${files.join(', ')}). Add '${route}' to ${REGISTRY_PATH}.`,
      );
    } else if (baseDate && headDate <= baseDate) {
      if (checkedBumped) continue;
      errors.push(
        `Page content changed for ${route} (${files.join(', ')}) without bumping ${REGISTRY_PATH} above ${baseDate} (still ${headDate}). See docs/sitemap-content-dates.md.`,
      );
    } else if (!baseDate && headDate <= STALE_DEFAULT_DATE) {
      if (checkedBumped) continue;
      errors.push(
        `Sitemap content date for ${route} (${files.join(', ')}) must be newer than stale default ${STALE_DEFAULT_DATE} (found ${headDate}).`,
      );
    }
  }

  // 5. Catalogue degree data files: check both newly added and edited existing programmes/hubs.
  for (const filePath of changedFiles) {
    if (!DEGREE_FILES.has(filePath)) continue;
    const absPath = join(rootDir, filePath);
    if (!existsSync(absPath)) continue;
    const headSource = readHeadOrWorkingFile(rootDir, filePath, includeWorkingTree) ?? '';
    const baseSource = runGitRaw(rootDir, ['show', `${baseSha}:${filePath}`]) ?? '';
    const headBlocks = extractProgramBlocks(headSource);
    const baseBlocks = extractProgramBlocks(baseSource);
    const headIds = new Set([...extractProgramIds(headSource), ...headBlocks.keys()]);
    const baseIds = new Set([...extractProgramIds(baseSource), ...baseBlocks.keys()]);

    for (const id of headIds) {
      const route = `/programs/${id}`;
      // Avoid duplicating an error already reported by routesNeedingBump above.
      const baseRegDate = baseDates.get(route);
      const headRegDate = headDates.get(route);
      const baseChecked = baseCheckedDates.get(id);
      const headChecked = headCheckedDates.get(id);

      if (!baseIds.has(id)) {
        const hasRealDate =
          (headRegDate && headRegDate > STALE_DEFAULT_DATE) ||
          (headChecked && headChecked > STALE_DEFAULT_DATE);
        if (!hasRealDate && !routesNeedingBump.has(route)) {
          errors.push(
            `New catalogue programme '${id}' in ${filePath} has no sitemap date newer than stale default ${STALE_DEFAULT_DATE}. Add '${route}' to ${REGISTRY_PATH} or a reviewed checkedAt entry in ${REPAIR_PATH}.`,
          );
        }
        continue;
      }

      const baseBlock = baseBlocks.get(id);
      const headBlock = headBlocks.get(id);
      if (baseBlock && headBlock && baseBlock !== headBlock) {
        const regBumped =
          Boolean(headRegDate) &&
          (baseRegDate ? headRegDate > baseRegDate : headRegDate > STALE_DEFAULT_DATE);
        const checkedBumped =
          Boolean(headChecked) &&
          (baseChecked ? headChecked > baseChecked : headChecked > STALE_DEFAULT_DATE);
        if (!regBumped && !checkedBumped && !routesNeedingBump.has(route)) {
          if (baseRegDate && headRegDate) {
            errors.push(
              `Catalogue content changed for ${route} (${filePath}) without bumping ${REGISTRY_PATH} above ${baseRegDate} (still ${headRegDate}). See docs/sitemap-content-dates.md.`,
            );
          } else {
            errors.push(
              `Catalogue content changed for ${route} (${filePath}) without recording a fresh date in ${REGISTRY_PATH} or ${REPAIR_PATH}.`,
            );
          }
        }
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
