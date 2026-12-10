import { describe, expect, it } from 'vitest';
import { tryReadInput } from '../../utils';
import { part1, part2 } from './index';

const example = `\
###################
#@#...#@....#@....#
#.#.#.#.###.#.#####
#...#.#.#.#.#.#...#
#.#####.#.#.#.#.#.#
#....S#...#S#...#S#
###################

#########################
#@..#.#@....#@..#.#@....#
#.###.#.#####.#.#.#####.#
#.....#.#...#.#.#.#.#...#
#####.#.#.###.###.#.#.###
#....S#....S#....S#....S#
#########################

#########################
#@..#...#@....#.#@......#
#.#.#.#.#.#####.#.#.#####
#.#...#.#.#.....#.#.....#
#.#######.#.###.#.#####.#
#...#...#.#...#.#.#...#.#
#.#.#.###.###.#.#.###.#.#
#.#....S#.....#S#...#..S#
#########################
`;

describe('day 10 — example', () => {
  it('part 1', () => {
    expect(part1(example)).toBe(48384);
  });

  it.skip('part 2', () => {
    expect(part2(example)).toBe(21 * 16 * 34);
  });
});

const input = tryReadInput(import.meta.dirname);

describe.skipIf(!input)('day 10 — real input', () => {
  it('part 1', () => {
    expect(part1(input!)).toBe(39055785984);
  });

  it.skip('part 2', () => {
    expect(part2(input!)).toBe(undefined);
  });
});
