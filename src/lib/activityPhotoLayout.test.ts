import { describe, expect, it } from 'vitest';
import { layoutActivityPhotos } from './activityPhotoLayout';

describe('activity photo rows', () => {
  it.each([280, 310, 358, 660])('fits mixed photos into complete rows at %ipx without cropping or overlap', width => {
    const ratios = [1.78, 1.33, 0.56, 1.78, 0.56, 0.56, 0.56];
    const { placements, height } = layoutActivityPhotos(ratios, width);
    expect(placements).toHaveLength(ratios.length);
    placements.forEach((item, index) => {
      expect(item.width / item.height).toBeCloseTo(ratios[index]);
      expect(item.x).toBeGreaterThanOrEqual(0);
      expect(item.x + item.width).toBeLessThanOrEqual(width + 0.001);
      expect(item.y + item.height).toBeLessThanOrEqual(height + 0.001);
    });
    const rows = [...new Set(placements.map(item => item.y))].map(y => placements.filter(item => item.y === y));
    rows.forEach(row => {
      expect(row.length).toBeGreaterThanOrEqual(2);
      expect(row.length).toBeLessThanOrEqual(3);
      expect(row.at(-1)!.x + row.at(-1)!.width).toBeCloseTo(width);
      row.slice(1).forEach((item, index) => expect(item.x - row[index].x - row[index].width).toBeCloseTo(8));
    });
  });
  it('centers a single image and handles an empty list', () => {
    const { placements: [photo] } = layoutActivityPhotos([0.7], 320);
    expect(photo.x * 2 + photo.width).toBe(320);
    expect(photo.width / photo.height).toBeCloseTo(0.7);
    expect(layoutActivityPhotos([], 320)).toEqual({ height: 0, placements: [] });
  });
});
