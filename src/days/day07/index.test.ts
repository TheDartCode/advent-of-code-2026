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
W is +20,+20 from B
X is +5,+5 from Y
Z is -10,-10 from B
B is between Y and W
`;

describe('day 07 — example', () => {
  it('part 1', () => {
    expect(part1(example)).toBe('10185,13797');
  });

  it('part 2', () => {
    expect(part2(example)).toBe('10608,13531');
  });
});

const input = tryReadInput(import.meta.dirname);

describe.skipIf(!input)('day 07 — real input', () => {
  it('part 1', () => {
    expect(part1(input!)).toBe('13456,19556');
  });

  it.skip('part 2', () => {
    expect(part2(input!)).toBe(undefined);
  });
});
