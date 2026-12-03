import { describe, expect, it } from 'vitest';
import { tryReadInput } from '../../utils';
import { part1, part2 } from './index';

describe('day 03 — example', () => {
  it('part 1', () => {
    expect(
      part1(`\
#...#
.....
.....
.....
#...#`),
    ).toBe(1);
    expect(
      part1(`\
#..#
.##.
.##.
#..#`),
    ).toBe(2);
    expect(
      part1(`\
#.#.#
.....
#.#.#
.....
#.#.#`),
    ).toBe(5);
    expect(
      part1(`\
#####
#####
#####
#####
#####`),
    ).toBe(30);
  });

  it('part 2', () => {
    expect(
      part2(`\
.#...
....#
.....
#....
...#.`),
    ).toBe(1);
    expect(
      part2(`\
..#....
....#..
.#....#
...#...
#....#.
..#....
....#..`),
    ).toBe(6);
    expect(
      part2(`\
#.###
.##.#
##.##
.#.#.
.##.#`),
    ).toBe(5);
    expect(
      part2(`\
#######
#######
#######
#######
#######
#######
#######`),
    ).toBe(196);
  });
});

const input = tryReadInput(import.meta.dirname);

describe.skipIf(!input)('day 03 — real input', () => {
  it('part 1', () => {
    expect(part1(input!)).toBe(277);
  });

  it('part 2', () => {
    expect(part2(input!)).toBe(1103);
  });
});
