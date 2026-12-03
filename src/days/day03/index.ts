import { lines } from '../../utils';

function parse(input: string) {
  return lines(input).map((line) => line.split(''));
}

export function part1(input: string): number {
  const data = parse(input);
  const width = data[0].length;
  const height = data.length;

  let squares: { x: number; y: number; dx: number; dy: number }[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cell = data[y][x];
      if (cell === '#') {
        for (let dx = 1; dx < width - x; dx++) {
          if (data[y][x + dx] === '#') {
            let dy = dx;
            if (dy < height - y) {
              if (data[y + dy][x] === '#') {
                if (data[y + dy][x + dx] === '#') {
                  squares.push({ x, y, dx, dy });
                }
              }
            }
          }
        }
      }
    }
  }

  return squares.length;
}

export function part2(input: string): number {
  const data = parse(input);
  const width = data[0].length;
  const height = data.length;

  let squares: { x: number; y: number; dx: number; dy: number }[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const cell = data[y][x];
      if (cell === '#') {
        for (let dx = 1; dx < width - x; dx++) {
          for (let dy = 0; dy < height - y; dy++) {
            if (y + dy + dx >= height || y + dx >= height || x + dx - dy < 0 || x - dy < 0)
              continue; // Skip if out of bounds

            if (data[y + dy][x + dx] === '#') {
              if (data[y + dy + dx][x + dx - dy] === '#') {
                if (data[y + dx][x - dy] === '#') {
                  squares.push({ x, y, dx, dy });
                }
              }
            }
          }
        }
      }
    }
  }

  return squares.length;
}
