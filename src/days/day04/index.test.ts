import { describe, expect, it } from 'vitest';
import { tryReadInput } from '../../utils';
import { breakdownBarcode, findLeastInstructions, part1, part2 } from './index';

const example1 = `\
rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???
`;

const example2 = `\
rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r
`;

describe('day 04 — example', () => {
  describe('breakdownBarcode', () => {
    it('splits barcode in slices of given length and aggregates characters per position', () => {
      expect(breakdownBarcode(example1.split('\n')[0].split(''), 3)).toEqual({
        0: ['r', 'r', 'r', 'r'],
        1: ['g', 'g', 'g'],
        2: ['b', 'b', 'b'],
      });
      expect(breakdownBarcode(example1.split('\n')[2].split(''), 5)).toEqual({
        0: ['o', '?'],
        1: ['?', '?'],
        2: ['?', 'y'],
        3: ['v'],
        4: ['?'],
      });
    });
  });

  describe('findLeastInstructions', () => {
    it('calculates the fewest instructions needed to describe a barcode', () => {
      expect(findLeastInstructions(example1.split('\n')[0].split(''))).toBe(3);
      expect(findLeastInstructions(example1.split('\n')[1].split(''))).toBe(2);
      expect(findLeastInstructions(example1.split('\n')[2].split(''))).toBe(5);
      expect(findLeastInstructions(example1.split('\n')[3].split(''))).toBe(4);
      expect(findLeastInstructions(example1.split('\n')[4].split(''))).toBe(1);
      expect(findLeastInstructions(example1.split('\n')[5].split(''))).toBe(1);
      expect(findLeastInstructions('r??y?oob'.split(''))).toBe(8);
      expect(findLeastInstructions('oo'.split(''))).toBe(1);
    });
  });

  it('part 1', () => {
    expect(part1(example1)).toBe(16);
  });

  it('part 2', () => {
    expect(part2(example2)).toBe(16);
  });
});

const input = tryReadInput(import.meta.dirname);

describe.skipIf(!input)('day 04 — real input', () => {
  it('part 1', () => {
    expect(part1(input!)).toBe(8064);
  });

  it('part 2', () => {
    expect(part2(input!)).toBe(1640);
  });
});
