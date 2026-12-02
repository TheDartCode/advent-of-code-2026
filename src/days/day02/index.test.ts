import { describe, expect, it } from 'vitest';
import { tryReadInput } from '../../utils';
import { part1, part2 } from './index';

describe('day 02 — example', () => {
  it('part 1', () => {
    expect(part1('obbvb')).toBe(16); // TODO: expected example answer
  });

  it('part 2', () => {
    expect(part2('rybryb')).toBe(32); // TODO: expected example answer
  });
});

const input = tryReadInput(import.meta.dirname);

// Remove .skip and fill in your accepted answers to guard against regressions.
describe.skipIf(!input)('day 02 — real input', () => {
  it('part 1', () => {
    expect(part1(input!)).toBe(3963);
  });

  it('part 2', () => {
    expect(part2(input!)).toBe(6427);
  });
});
