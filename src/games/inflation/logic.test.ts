import { describe, expect, it } from 'vitest';
import { loss } from './logic';

describe('loss', () => {
  it('is 7.4% after one year at 8%', () => {
    expect(loss(0.08, 1)).toBeCloseTo(0.0741, 4);
  });

  it('is 31.9% after five years at 8%', () => {
    expect(loss(0.08, 5)).toBeCloseTo(0.3194, 4);
  });

  it('is zero with no inflation', () => {
    expect(loss(0, 30)).toBe(0);
  });

  it('only grows with the years', () => {
    for (let n = 1; n < 50; n++) expect(loss(0.08, n + 1)).toBeGreaterThan(loss(0.08, n));
  });
});
