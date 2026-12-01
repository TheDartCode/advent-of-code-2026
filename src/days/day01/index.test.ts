import { describe, expect, it } from 'vitest';
import { tryReadInput } from '../../utils';
import { part1, part2 } from './index';

// Paste the example from the puzzle text. The backslash right after the
// opening backtick avoids a leading newline.
const example = `\
57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76
`;

describe('day 01 — example', () => {
  it('part 1', () => {
    expect(part1(example)).toBe(186276); // TODO: expected example answer
  });

  it('part 2', () => {
    expect(part2(example)).toBe(193050); // TODO: expected example answer
  });
});

const input = tryReadInput(import.meta.dirname);

// Remove .skip and fill in your accepted answers to guard against regressions.
describe.skipIf(!input)('day 01 — real input', () => {
  it.skip('part 1', () => {
    expect(part1(input!)).toBe(undefined);
  });

  it.skip('part 2', () => {
    expect(part2(input!)).toBe(undefined);
  });
});
