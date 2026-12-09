import { describe, expect, it } from 'vitest';
import { tryReadInput } from '../../utils';
import { part1, part2 } from './index';

const example = `\
...#..
......
F...F.
L..7..
......
...#..
`;

describe('day 09 — example', () => {
  it('part 1', () => {
    expect(part1(example)).toBe(290521);
  });

  it.skip('part 2', () => {
    expect(part2(example)).toBe(undefined); // TODO: expected example answer
  });
});

const input = tryReadInput(import.meta.dirname);

describe.skipIf(!input)('day 09 — real input', () => {
  it('part 1', () => {
    expect(part1(input!)).toBe(8072985006);
  });

  it.skip('part 2', () => {
    expect(part2(input!)).toBe(undefined);
  });
});
