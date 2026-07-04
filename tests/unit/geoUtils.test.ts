import { distanceKm } from '../src/lib/geo/geoUtils.js';

describe('geoUtils', () => {
  it('calculates distance between two points', () => {
    const km = distanceKm([0, 0], [0, 1]);
    expect(km).toBeGreaterThan(0);
  });
});
