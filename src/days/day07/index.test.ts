import { describe, expect, it } from 'vitest';
import { tryReadInput } from '../../utils';
import { part1, part2 } from './index';

const example = `\
A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B
`;

describe('day 07 — example', () => {
  it('part 1', () => {
    expect(part1(example)).toBe('10185,13797');
  });

  it.skip('part 2', () => {
    expect(part2(example)).toBe(undefined); // TODO: expected example answer
  });
});

const input = tryReadInput(import.meta.dirname);

// Remove .skip and fill in your accepted answers to guard against regressions.
describe.skipIf(!input)('day 07 — real input', () => {
  it.skip('part 1', () => {
    expect(part1(input!)).toBe(undefined);
  });

  it.skip('part 2', () => {
    expect(part2(input!)).toBe(undefined);
  });
});
