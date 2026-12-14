import { countOf } from '../src/lib/plural';

describe('countOf', () => {
  it('uses the singular only for exactly one', () => {
    expect(countOf(1, 'day')).toBe('1 day');
    expect(countOf(0, 'day')).toBe('0 days');
    expect(countOf(6, 'day')).toBe('6 days');
    expect(countOf(1, 'review')).toBe('1 review');
  });
});
