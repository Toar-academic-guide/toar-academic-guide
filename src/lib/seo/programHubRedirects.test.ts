import { unstable_getResponseFromNextConfig } from 'next/experimental/testing/server';
import { expect, it } from 'vitest';
import nextConfig from '../../../next.config';
import { SITE_URL } from '@/lib/site';

it.each([
  ['industrial-engineering', 'industrial'],
  ['data-science', 'datascience'],
  ['computer-science', 'cs'],
  ['political-science', 'political_science'],
  ['life-sciences', 'life_sciences'],
  ['social-humanities', 'social_humanities'],
  ['business-administration', 'business'],
  ['special-education', 'special_education'],
  ['early-childhood', 'early_childhood'],
])('permanently redirects /programs/%s to its hub and preserves the query', async (alias, hub) => {
  const response = await unstable_getResponseFromNextConfig({
    url: `${SITE_URL}/programs/${alias}?ref=saved`,
    nextConfig,
  });
  expect(response.status).toBe(308);
  expect(response.headers.get('location')).toBe(`${SITE_URL}/programs/${hub}?ref=saved`);
});
