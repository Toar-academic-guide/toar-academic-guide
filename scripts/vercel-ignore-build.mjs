#!/usr/bin/env node
import { pathToFileURL } from 'node:url';

/**
 * Vercel `ignoreCommand` convention:
 *   exit 0 -> skip/ignore build
 *   exit 1 -> proceed with build
 *
 * @param {Record<string, string | undefined>} [env]
 * @returns {boolean}
 */
export function shouldIgnoreVercelBuild(env = process.env) {
  const vercelEnv = (env.VERCEL_ENV ?? '').trim().toLowerCase();
  const branch = (env.VERCEL_GIT_COMMIT_REF ?? '').trim();
  const author = (env.VERCEL_GIT_COMMIT_AUTHOR_LOGIN ?? '').trim().toLowerCase();

  if (vercelEnv === 'production' || branch === 'main') {
    return false;
  }

  if (branch.startsWith('dependabot/') || author === 'dependabot[bot]') {
    return true;
  }

  return false;
}

const isEntrypoint =
  typeof process.argv[1] === 'string' && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isEntrypoint) {
  if (shouldIgnoreVercelBuild()) {
    console.log('Skipping Vercel preview build for Dependabot branch.');
    process.exit(0);
  }
  process.exit(1);
}
