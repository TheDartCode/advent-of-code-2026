import { describe, expect, it } from 'vitest';
import { blocks, charGrid, ints, lines, uints } from './input';
import { findInGrid, inBounds, key, manhattan, neighbours, parseKey } from './grid';
import { gcd, lcm, mod, product, range, sum } from './math';

describe('input', () => {
  it('lines handles CRLF and trailing newline', () => {
    expect(lines('a\r\nb\r\n')).toEqual(['a', 'b']);
  });

  it('blocks splits on blank lines', () => {
    expect(blocks('a\nb\n\nc\n')).toEqual(['a\nb', 'c']);
  });

  it('ints / uints', () => {
    expect(ints('x=-3, y=12 and 7')).toEqual([-3, 12, 7]);
    expect(uints('3-7')).toEqual([3, 7]);
  });

  it('charGrid', () => {
    expect(charGrid('ab\ncd')).toEqual([
      ['a', 'b'],
      ['c', 'd'],
    ]);
  });
});

describe('grid', () => {
  const g = charGrid('#.\n.S');

  it('inBounds', () => {
    expect(inBounds(g, 1, 1)).toBe(true);
    expect(inBounds(g, 2, 0)).toBe(false);
    expect(inBounds(g, 0, -1)).toBe(false);
  });

  it('neighbours stays in bounds', () => {
    expect([...neighbours(g, 0, 0)]).toEqual([
      [0, 1],
      [1, 0],
    ]);
  });

  it('findInGrid / key / manhattan', () => {
    expect(findInGrid(g, 'S')).toEqual([1, 1]);
    expect(parseKey(key(3, -4))).toEqual([3, -4]);
    expect(manhattan([0, 0], [3, -4])).toBe(7);
  });
});

describe('math', () => {
  it('works', () => {
    expect(sum([1, 2, 3])).toBe(6);
    expect(product([2, 3, 4])).toBe(24);
    expect(gcd(12, 18)).toBe(6);
    expect(lcm(4, 6)).toBe(12);
    expect(mod(-1, 5)).toBe(4);
    expect(range(0, 5)).toEqual([0, 1, 2, 3, 4]);
    expect(range(5, 0, -2)).toEqual([5, 3, 1]);
  });
});
