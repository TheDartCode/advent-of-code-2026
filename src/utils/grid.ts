export type Point = readonly [row: number, col: number];

/** Up, right, down, left. */
export const DIRS4: readonly Point[] = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];

/** All 8 neighbours, clockwise from up. */
export const DIRS8: readonly Point[] = [
  [-1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
  [1, 0],
  [1, -1],
  [0, -1],
  [-1, -1],
];

/** String key for use in Sets/Maps. */
export const key = (r: number, c: number): string => `${r},${c}`;

export const parseKey = (k: string): Point => k.split(',').map(Number) as unknown as Point;

export function inBounds<T>(grid: readonly (readonly T[])[], r: number, c: number): boolean {
  return r >= 0 && r < grid.length && c >= 0 && c < (grid[r]?.length ?? 0);
}

export function* neighbours<T>(
  grid: readonly (readonly T[])[],
  r: number,
  c: number,
  dirs: readonly Point[] = DIRS4,
): Generator<Point> {
  for (const [dr, dc] of dirs) {
    const nr = r + dr;
    const nc = c + dc;
    if (inBounds(grid, nr, nc)) yield [nr, nc];
  }
}

/** Find the first cell equal to `value`. */
export function findInGrid<T>(grid: readonly (readonly T[])[], value: T): Point | undefined {
  for (let r = 0; r < grid.length; r++) {
    const c = grid[r]!.indexOf(value);
    if (c !== -1) return [r, c];
  }
  return undefined;
}

export const manhattan = (a: Point, b: Point): number =>
  Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);

export const gridToString = (grid: readonly (readonly unknown[])[]): string =>
  grid.map((row) => row.join('')).join('\n');
