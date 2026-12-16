import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { describe, expect, it, vi } from 'vitest';
import { renderShareCard } from './shareCardImage';
import { shareCards } from './shareCards';

vi.mock('node:fs/promises', { spy: true });
const readsOnImport = vi.mocked(readFile).mock.calls.length;

describe('share card images', () => {
  it('can load page metadata without reading the image fonts', () => {
    expect(readsOnImport).toBe(0);
  });

  it('renders ימים פתוחים right to left while preserving MyWay, 700 and CS', async () => {
    const response = await renderShareCard({
      ...shareCards.openDays,
      subline: 'דוגמה ב-MyWay: ציון 700, מסלול CS.',
    });
    const expected = readFileSync(new URL('./__snapshots__/shareCard-rtl.png', import.meta.url));
    expect(Buffer.from(await response.arrayBuffer()).equals(expected)).toBe(true);
  });

  it.each(Object.values(shareCards))('renders $id as a 1200×630 PNG', async (card) => {
    const response = await renderShareCard(card);
    const bytes = Buffer.from(await response.arrayBuffer());
    expect(bytes.subarray(1, 4).toString()).toBe('PNG');
    expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1200, 630]);
    expect(response.headers.get('content-type')).toContain('image/png');
  });
});
