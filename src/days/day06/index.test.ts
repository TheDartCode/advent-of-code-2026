import { describe, expect, it } from 'vitest';
import { tryReadInput } from '../../utils';
import { constructGrid, debugGrid, parse, part1, part2 } from './index';

const example = `\
7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3
`;

describe('day 06 — example', () => {
  describe('constructGrid', () => {
    it('detects the connections between lights in the grid', () => {
      const lights = parse(example);
      constructGrid(
        lights,
        lights.find((l) => l.name === '6')!,
      );
      expect(debugGrid(lights)).toEqual(`\
2-9-4
5-6-1
7-8-3`);
    });
  });
  it('part 1', () => {
    expect(part1(example)).toBe('6');
  });

  it('part 2', () => {
    expect(part2(example, false)).toBe('12,22');
  });
});

const input = tryReadInput(import.meta.dirname);

describe.skipIf(!input)('day 06 — real input', () => {
  it('part 1', () => {
    expect(part1(input!)).toBe('1625');
  });

  it('part 2', () => {
    expect(part2(input!)).toBe('27,54');
  });
});
