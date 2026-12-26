import { describe, expect, it } from 'vitest';

import { shouldIgnoreVercelBuild } from './vercel-ignore-build.mjs';

describe('shouldIgnoreVercelBuild', () => {
  it('always builds production and main', () => {
    expect(
      shouldIgnoreVercelBuild({
        VERCEL_ENV: 'production',
        VERCEL_GIT_COMMIT_REF: 'main',
        VERCEL_GIT_COMMIT_AUTHOR_LOGIN: 'dependabot[bot]',
      }),
    ).toBe(false);

    expect(
      shouldIgnoreVercelBuild({
        VERCEL_ENV: 'preview',
        VERCEL_GIT_COMMIT_REF: 'main',
      }),
    ).toBe(false);
  });

  it('skips preview builds for Dependabot branches and bot authors', () => {
    expect(
      shouldIgnoreVercelBuild({
        VERCEL_ENV: 'preview',
        VERCEL_GIT_COMMIT_REF: 'dependabot/npm_and_yarn/vite-8.4.6',
      }),
    ).toBe(true);

    expect(
      shouldIgnoreVercelBuild({
        VERCEL_ENV: 'preview',
        VERCEL_GIT_COMMIT_REF: 'deps-bump',
        VERCEL_GIT_COMMIT_AUTHOR_LOGIN: 'dependabot[bot]',
      }),
    ).toBe(true);
  });

  it('builds normal feature branches and fails open when env is empty', () => {
    expect(
      shouldIgnoreVercelBuild({
        VERCEL_ENV: 'preview',
        VERCEL_GIT_COMMIT_REF: 'feat/calculator-improvement',
        VERCEL_GIT_COMMIT_AUTHOR_LOGIN: 'funksinatra',
      }),
    ).toBe(false);

    expect(shouldIgnoreVercelBuild({})).toBe(false);
  });
});
