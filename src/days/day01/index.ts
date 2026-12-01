import { lines } from '../../utils';

function parse(input: string) {
  return lines(input).map((line) => parseInt(line, 10));
}

export function part1(input: string): number {
  const data = parse(input);
  const grouped = data.reduce((acc, curr) => {
    acc[curr] = (acc[curr] || 0) + 1;
    return acc;
  }, {} as Record<number, number>);


  const mostFrequentNumbers = Object.entries(grouped)
    .sort(([, a], [, b]) => b - a)
    .map(([num]) => parseInt(num, 10));

  return mostFrequentNumbers[0] * mostFrequentNumbers[1] * mostFrequentNumbers[2];
}

export function part2(input: string): number {
  const data = parse(input);
  const grouped = data.reduce((acc, curr) => {
    acc[curr] = (acc[curr] || 0) + 1;
    return acc;
  }, {} as Record<number, number>);


  const leastFrequentNumbers = Object.entries(grouped)
    .sort(([, a], [, b]) => a - b)
    .map(([num]) => parseInt(num, 10));

  return leastFrequentNumbers[0] * leastFrequentNumbers[1] * leastFrequentNumbers[2];
}
