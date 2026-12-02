import { describe, expect, it } from 'vitest';
import { tryReadInput } from '../../utils';
import { part1, part2 } from './index';

// Paste the example from the puzzle text. The backslash right after the
// opening backtick avoids a leading newline.
const example = `\
`;

describe('day 02 — example', () => {
  it('part 1', () => {
    expect(part1(example)).toBe(undefined); // TODO: expected example answer
  });

  it.skip('part 2', () => {
    expect(part2(example)).toBe(undefined); // TODO: expected example answer
  });
});

const input = tryReadInput(import.meta.dirname);

// Remove .skip and fill in your accepted answers to guard against regressions.
describe.skipIf(!input)('day 02 — real input', () => {
  it.skip('part 1', () => {
    expect(part1(input!)).toBe(undefined);
  });

  it.skip('part 2', () => {
    expect(part2(input!)).toBe(undefined);
  });
});
