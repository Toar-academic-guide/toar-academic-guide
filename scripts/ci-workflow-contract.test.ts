import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

// js-yaml is already installed (ESLint's dependency); no new dependency needed.
const { load } = createRequire(import.meta.url)('js-yaml') as {
  load: (source: string) => Workflow;
};
type Step = {
  name?: string;
  id?: string;
  if?: string;
  run?: string;
  with?: Record<string, unknown>;
  env?: Record<string, string>;
};
type Job = {
  permissions?: Record<string, string>;
  name: string;
  needs?: string | string[];
  if?: string;
  concurrency?: { group: string; 'cancel-in-progress': boolean };
  outputs?: Record<string, string>;
  services?: Record<string, { image: string }>;
  steps: Step[];
};
type Workflow = {
  permissions?: Record<string, string>;
  on: Record<string, unknown> & { schedule?: { cron: string }[] };
  concurrency: { group: string; 'cancel-in-progress': string | boolean };
  jobs: Record<string, Job>;
};
const workflow = (name: string) => load(readFileSync(`.github/workflows/${name}.yml`, 'utf8'));
const ci = workflow('ci');
const fullGuard =
  "github.event_name != 'pull_request' || needs.production-sensitive-paths.outputs.docs_only != 'true'";
const skipGuard =
  "github.event_name == 'pull_request' && needs.production-sensitive-paths.outputs.docs_only == 'true'";
const guardedJobs = ['test', 'db-migrations-and-seed', 'admissions-verify', 'build', 'e2e-pr'];

describe('rename-safe docs-only classification', () => {
  const workflows = ['ci'].map((name) => ({
    name,
    commands: Object.values(workflow(name).jobs).flatMap((job) =>
      job.steps.flatMap((step) =>
        (step.run?.match(/git diff\b[^\n|)]+/g) ?? [])
          .filter((command) => command.includes('--name-only'))
          .map((command) => command.trim()),
      ),
    ),
  }));

  it.each(workflows)(
    '$name disables rename detection in every changed-path diff',
    ({ commands }) => {
      expect(commands.length).toBeGreaterThan(0);
      for (const command of commands) {
        expect(command, command).toMatch(/\s--no-renames(?:\s|$)/);
      }
    },
  );

  it.each(
    workflows.flatMap(({ name, commands }) => commands.map((command) => ({ name, command }))),
  )('$name keeps a runtime-to-Markdown rename out of docs-only: $command', ({ command }) => {
    const dir = mkdtempSync(path.join(tmpdir(), 'renamed-runtime-classification-'));
    const git = (...args: string[]) =>
      execFileSync('git', args, { cwd: dir, encoding: 'utf8', stdio: 'pipe' }).trim();
    try {
      git('init', '--quiet');
      git('config', 'user.name', 'Workflow contract test');
      git('config', 'user.email', 'workflow-contract@example.com');
      git('config', 'commit.gpgsign', 'false');
      git('config', 'diff.renames', 'true');
      mkdirSync(path.join(dir, 'src'));
      mkdirSync(path.join(dir, 'docs'));
      writeFileSync(path.join(dir, 'src/foo.ts'), 'export const runtime = true;\n');
      git('add', 'src/foo.ts');
      git('commit', '--quiet', '-m', 'Add runtime file');
      const baseSha = git('rev-parse', 'HEAD');
      git('update-ref', 'refs/remotes/origin/main', baseSha);
      git('mv', 'src/foo.ts', 'docs/foo.md');
      git('commit', '--quiet', '-m', 'Rename runtime file to Markdown');

      const changedPaths = execFileSync('bash', ['-e', '-o', 'pipefail', '-c', command], {
        cwd: dir,
        env: {
          ...process.env,
          BASE_REF: 'main',
          BEFORE_SHA: baseSha,
          DEPLOYED_SHA: git('rev-parse', 'HEAD'),
        },
        encoding: 'utf8',
      });
      const classification = execFileSync(
        process.execPath,
        [path.resolve('scripts/production-sensitive-paths.mjs')],
        { input: changedPaths, encoding: 'utf8' },
      );
      expect(classification).toContain('docs_only=false\n');
      expect(changedPaths.trim().split('\n').sort()).toEqual(['docs/foo.md', 'src/foo.ts']);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('CI minutes and gate contracts', () => {
  it('keeps every CI check name stable', () => {
    expect(Object.fromEntries(Object.entries(ci.jobs).map(([id, job]) => [id, job.name]))).toEqual({
      'production-sensitive-paths': 'Classify production-sensitive changes',
      quality: 'Lint, typecheck & security',
      'operational-schema': 'Production operational schema preflight',
      'operational-schema-gate': 'Production operational schema gate',
      test: 'Unit tests & coverage',
      'db-migrations-and-seed': 'Disposable Postgres migration and seed',
      'admissions-verify': 'Admissions evidence gates',
      build: 'Build application',
      'e2e-pr': 'Playwright PR smoke',
      'internal-data-health-smoke': 'Internal data-health smoke',
      e2e: 'E2E smoke tests',
      'db-seed-verify': 'DB-backed catalogue verification',
      'db-operational-verify': 'Operational DB verification',
      'pr-gate-integrity': 'PR gate integrity',
    });
    expect(ci.on).toHaveProperty('pull_request');
    expect(JSON.stringify(ci.on)).not.toContain('paths-ignore');
  });

  it('cancels PR refs only, preserving every main push preflight', () => {
    expect(ci.concurrency).toEqual({
      group:
        "ci-${{ github.workflow }}-${{ github.event_name == 'pull_request' && github.ref || github.sha }}",
      'cancel-in-progress': "${{ github.event_name == 'pull_request' }}",
    });
  });

  it.each(guardedJobs)('guards every step of %s (including future steps)', (id) => {
    const job = ci.jobs[id];
    expect(job.needs).toContain('production-sensitive-paths');
    const [notice, ...heavySteps] = job.steps;
    expect(notice.if).toBe(`\${{ ${skipGuard} }}`);
    expect(notice.run).toContain('echo ');
    expect(notice.with).toBeUndefined();
    expect(heavySteps.length).toBeGreaterThan(0);
    for (const step of heavySteps) {
      expect(step.if, `${id}: ${step.name}`).toBe(
        step.name?.startsWith('Upload ')
          ? `\${{ failure() && (${fullGuard}) }}`
          : `\${{ ${fullGuard} }}`,
      );
    }
    // Docs-only jobs must be scheduled, rather than skipped at job level.
    expect(job.if ?? '').not.toContain('docs_only');
  });

  it('disables disposable Postgres only on positively classified docs PRs', () => {
    expect(ci.jobs['db-migrations-and-seed'].services?.postgres.image).toBe(
      `\${{ (${fullGuard}) && 'public.ecr.aws/docker/library/postgres:16' || '' }}`,
    );
    expect(ci.jobs['production-sensitive-paths'].outputs?.docs_only).toBe(
      '${{ steps.classify.outputs.docs_only }}',
    );
    expect(ci.jobs.quality.if).toBeUndefined();
    expect(ci.jobs.quality.steps.every((step) => step.if === undefined)).toBe(true);
  });

  it('runs the data-health smoke on main, manual runs, and PRs unless explicitly unnecessary', () => {
    expect(ci.jobs['production-sensitive-paths'].outputs?.data_health_required).toBe(
      '${{ steps.classify.outputs.data_health_required }}',
    );
    const job = ci.jobs['internal-data-health-smoke'];
    expect(job.if?.replace(/\s+/g, ' ')).toBe(
      "${{ !cancelled() && needs.build.result == 'success' && (github.event_name != 'pull_request' || needs.production-sensitive-paths.outputs.data_health_required != 'false') }}",
    );
    expect(job.steps.find((step) => step.name === 'Run internal data-health smoke')?.run).toContain(
      'e2e/internal-data-health.spec.ts',
    );
  });

  it('accepts only a successful PR gate or an explicitly optional data-health skip', () => {
    const gate = ci.jobs['pr-gate-integrity'];
    expect(gate.if).toBe("${{ always() && github.event_name == 'pull_request' }}");
    expect(gate.needs).toEqual([
      'production-sensitive-paths',
      'build',
      'e2e-pr',
      'internal-data-health-smoke',
    ]);
    const step = gate.steps[0];
    expect(step.env).toEqual({
      CLASSIFY_RESULT: '${{ needs.production-sensitive-paths.result }}',
      BUILD_RESULT: '${{ needs.build.result }}',
      PLAYWRIGHT_RESULT: '${{ needs.e2e-pr.result }}',
      DATA_HEALTH_RESULT: '${{ needs.internal-data-health-smoke.result }}',
      DATA_HEALTH_REQUIRED: '${{ needs.production-sensitive-paths.outputs.data_health_required }}',
    });
    const success = {
      CLASSIFY_RESULT: 'success',
      BUILD_RESULT: 'success',
      PLAYWRIGHT_RESULT: 'success',
      DATA_HEALTH_RESULT: 'success',
      DATA_HEALTH_REQUIRED: 'true',
    };
    execFileSync('bash', ['-c', step.run!], { env: { ...process.env, ...success } });
    for (const key of [
      'CLASSIFY_RESULT',
      'BUILD_RESULT',
      'PLAYWRIGHT_RESULT',
      'DATA_HEALTH_RESULT',
    ]) {
      for (const result of ['failure', 'skipped', 'cancelled', '']) {
        expect(() =>
          execFileSync('bash', ['-c', step.run!], {
            env: { ...process.env, ...success, [key]: result },
            stdio: 'pipe',
          }),
        ).toThrow();
      }
    }
    const runOptional = (required: string, result: string) =>
      execFileSync('bash', ['-c', step.run!], {
        env: {
          ...process.env,
          ...success,
          DATA_HEALTH_REQUIRED: required,
          DATA_HEALTH_RESULT: result,
        },
        stdio: 'pipe',
      });
    expect(() => runOptional('false', 'skipped')).not.toThrow();
    expect(() => runOptional('', 'skipped')).toThrow();
    for (const result of ['failure', 'cancelled', '']) {
      expect(() => runOptional('false', result)).toThrow();
    }
  });
});

describe('Preview minutes contracts', () => {
  const preview = workflow('playwright-preview');
  const job = preview.jobs['playwright-preview'];
  it('runs only on manual workflow_dispatch and rejects foreign hosts', () => {
    expect(Object.keys(preview.on)).toEqual(['workflow_dispatch']);
    expect(preview.concurrency).toEqual({
      group: 'playwright-preview-${{ inputs.preview_url }}',
      'cancel-in-progress': true,
    });
    for (const filter of [
      "inputs.preview_url != ''",
      "startsWith(inputs.preview_url, 'https://toar-academic-guide-')",
      "endsWith(inputs.preview_url, '-amitm1630-6681s-projects.vercel.app')",
      "!contains(inputs.preview_url, '@')",
      "!contains(inputs.preview_url, '?')",
      "!contains(inputs.preview_url, '#')",
    ]) {
      expect(job.if).toContain(filter);
    }
    expect(preview.permissions).toEqual({ contents: 'read' });
  });
});

describe('alert cron and operations documentation contracts', () => {
  it.each(['processing', 'delivery', 'cycle-reset'])(
    '%s keeps dispatch and hourly-or-less schedules',
    (name) => {
      const alert = workflow(`admission-alert-${name}`);
      expect(alert.on).toHaveProperty('workflow_dispatch');
      for (const { cron } of alert.on.schedule!) {
        expect(cron).toMatch(/^\d+ (?:\*|\d+) \* \* \*$/);
      }
      if (name === 'processing') expect(alert.on).toHaveProperty('workflow_call');
      if (name !== 'cycle-reset') {
        expect(Object.values(alert.jobs)[0].if).toBe(
          `\${{ vars.ADMISSION_ALERT_${name.toUpperCase()}_ENABLED == 'true' || github.event_name == 'workflow_dispatch' }}`,
        );
      }
    },
  );
  it('runs retention daily even with both pipelines disabled', () => {
    const reset = workflow('admission-alert-cycle-reset');
    expect(reset.on.schedule).toEqual([{ cron: '23 * * * *' }, { cron: '41 1 * * *' }]);
    expect(reset.jobs['expire-prior-cycles'].if).toBe(
      "github.event_name == 'workflow_dispatch' || github.event.schedule == '41 1 * * *' || (github.event.schedule == '23 * * * *' &&\n  (vars.ADMISSION_ALERT_PROCESSING_ENABLED == 'true' || vars.ADMISSION_ALERT_DELIVERY_ENABLED == 'true'))",
    );
    expect(reset.jobs['expire-prior-cycles'].steps.at(-1)?.run).toBe('npm run admissions:expire');
    expect(readFileSync('scripts/expire-admission-alerts.mjs', 'utf8')).toContain(
      'prune_retained_data',
    );
  });
  it('publishes no raw IPv4 addresses in WAF evidence', () => {
    expect(readFileSync('docs/ops/vercel-waf-rate-limits.md', 'utf8')).not.toMatch(
      /\b(?:\d{1,3}\.){3}\d{1,3}\b/,
    );
  });
});
