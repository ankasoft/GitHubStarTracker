import { describe, it, expect } from 'vitest';
import { formatNumber, calculateTotalStars } from '../utils/formatters';
import type { Repo } from '../types';

describe('formatNumber', () => {
  it('should format small numbers as is', () => {
    expect(formatNumber(500)).toBe('500');
  });

  it('should format thousands with K', () => {
    expect(formatNumber(1500)).toBe('1.5K');
  });

  it('should format millions with M', () => {
    expect(formatNumber(1500000)).toBe('1.5M');
  });
});

describe('calculateTotalStars', () => {
  it('should calculate total stars from repos', () => {
    const repos = [
      { stargazers_count: 100 },
      { stargazers_count: 200 },
      { stargazers_count: 300 },
    ] as Repo[];

    expect(calculateTotalStars(repos)).toBe(600);
  });

  it('should return 0 for empty array', () => {
    expect(calculateTotalStars([])).toBe(0);
  });
});
