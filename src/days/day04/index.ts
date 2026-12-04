import { lines } from '../../utils';

const COLORS = 'roygbv'.split('');

export const breakdownBarcode = (barcode: string[], length: number): Record<number, string[]> => {
  const base = barcode.slice(0, length);
  const positions = base.reduce((reduction: Record<number, string[]>, item, index) => {
    reduction[`${index}`] = [item];
    return reduction;
  }, {});
  for (let j = length; j < barcode.length; j += length) {
    let slice = barcode.slice(j, j + length);
    slice.forEach((item, index) => {
      positions[`${index}`].push(item);
    });
  }
  return positions;
};

export const findLeastInstructions = (barcode: string[]): number => {
  for (let i = 1; i < barcode.length; i++) {
    const barcodeBreakdown = breakdownBarcode(barcode, i);

    let isValid = true;
    for (let j = 0; j < i; j++) {
      if ([...new Set(barcodeBreakdown[`${j}`].filter((item) => item !== '?'))].length > 1) {
        isValid = false;
        break;
      }
    }

    if (isValid) {
      return i;
    }
  }
  return barcode.length;
};

export function part1(input: string): number {
  const data = lines(input).map((line) => line.split(''));

  return data.reduce((reduction: number, barcode) => {
    return reduction + findLeastInstructions(barcode);
  }, 0);
}

export function part2(input: string): number {
  const barcode = input.replaceAll('\n', '');

  return findLeastInstructions(barcode.split(''));
}
