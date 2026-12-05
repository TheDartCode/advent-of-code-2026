import { describe, expect, it } from 'vitest';
import uniqBy from 'lodash/uniqBy';
import { tryReadInput } from '../../utils';
import { evaluateSequence, findAllSequences, parse, part1, part2, type Button } from './index';

const example = `[9] [*9] [/2] [1->9] [oct] [bksp]`;

describe('day 05 — example', () => {
  describe('evaluateSequence', () => {
    it('should evaluate a sequence of buttons', () => {
      const sequence = [
        { type: 'append', value: 9 },
        { type: 'multiply', value: 9 },
        { type: 'divide', value: 2 },
      ] as Button[];
      const result = evaluateSequence(sequence);
      expect(result).toBe(40);
    });
  });

  describe('findAllSequences', () => {
    it('should find all sequences of length 2', () => {
      const buttons = parse(example);
      const sequences = findAllSequences(buttons, { maxLength: 2, debug: true }).map(
        (s) => s.debugValue,
      );
      expect(sequences).toEqual([
        '0: [bksp]',
        '0: [bksp][bksp]',
        '0: [bksp][oct]',
        '0: [bksp][1->9]',
        '0: [bksp][/2]',
        '0: [bksp][*9]',
        '9: [bksp][9]',
        '0: [oct]',
        '0: [oct][bksp]',
        '0: [oct][oct]',
        '0: [oct][1->9]',
        '0: [oct][/2]',
        '0: [oct][*9]',
        '9: [oct][9]',
        '0: [1->9]',
        '0: [1->9][bksp]',
        '0: [1->9][oct]',
        '0: [1->9][1->9]',
        '0: [1->9][/2]',
        '0: [1->9][*9]',
        '9: [1->9][9]',
        '0: [/2]',
        '0: [/2][bksp]',
        '0: [/2][oct]',
        '0: [/2][1->9]',
        '0: [/2][/2]',
        '0: [/2][*9]',
        '9: [/2][9]',
        '0: [*9]',
        '0: [*9][bksp]',
        '0: [*9][oct]',
        '0: [*9][1->9]',
        '0: [*9][/2]',
        '0: [*9][*9]',
        '9: [*9][9]',
        '9: [9]',
        '0: [9][bksp]',
        '11: [9][oct]',
        '9: [9][1->9]',
        '4: [9][/2]',
        '81: [9][*9]',
        '99: [9][9]',
      ]);
    });

    it('should find all sequences with max digits shown 1', () => {
      const buttons = parse(example);
      const sequences = findAllSequences(buttons, { maxDigitsShown: 1, debug: true }).map(
        (s) => s.debugValue,
      );
      expect(sequences).toEqual(['9: [9]', '4: [9][/2]', '2: [9][/2][/2]', '1: [9][/2][/2][/2]']);
    });
  });

  it('part 1', () => {
    expect(part1(example)).toBe(4268);
  });

  it('part 2', () => {
    expect(part2(example)).toBe(35332647);
  });
});

const input = tryReadInput(import.meta.dirname);

describe.skipIf(!input)('day 05 — real input', () => {
  it('part 1', () => {
    expect(part1(input!)).toBe(23444);
  });

  it('part 2', () => {
    expect(part2(input!)).toBe(40914088);
  });
});
