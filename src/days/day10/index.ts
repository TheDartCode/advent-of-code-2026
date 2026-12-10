import { charGrid, manhattan } from '../../utils';

type CellKind = 'path' | 'crystal' | 'robot' | 'shelter';
type CellChar = '.' | '#' | '@' | 'S';

const CELL_TYPES: Record<CellChar, CellKind> = {
  '.': 'path',
  '#': 'crystal',
  '@': 'robot',
  S: 'shelter',
};

const STEPS: Record<string, { dx: number; dy: number }> = {
  up: { dx: 0, dy: -1 },
  down: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
  right: { dx: 1, dy: 0 },
};

type Cell = {
  x: number;
  y: number;
  coords: string;
  kind: CellKind;
  char: CellChar;
};

type Grid = Cell[][];

function parse(input: string) {
  const grids: Grid[] = [];
  input.split('\n\n').forEach((region) => {
    const grid = charGrid(region);

    grids.push(
      grid.map((row, y) =>
        row.map((cell, x) => {
          return {
            x,
            y,
            coords: `${x},${y}`,
            kind: CELL_TYPES[cell as CellChar],
            char: cell as CellChar,
          };
        }),
      ),
    );
  });
  return grids;
}

function findShortestPathLength(grid: Grid, robot: Cell): number {
  const visited: Cell[] = [];
  const state = [{ cell: robot, instructions: 0 }];
  while (state.length > 0) {
    const { cell, instructions } = state.shift()!;
    visited.push(cell);
    for (let step of Object.values(STEPS)) {
      const nextCell = grid[cell.y + step.dy][cell.x + step.dx];

      if (nextCell.kind === 'crystal') {
        continue;
      }
      if (nextCell.kind === 'path') {
        if (visited.includes(nextCell)) {
          continue;
        }
        state.push({
          cell: nextCell,
          instructions: instructions + 1,
        });
      }
      if (nextCell.kind === 'shelter') {
        return instructions + 1;
      }
    }
  }
  return -1;
}

export function part1(input: string): number {
  const grids = parse(input);
  let result = 1;
  grids.forEach((grid) => {
    let totalInstructionsForGrid = 0;
    const flatGrid = grid.flat();

    const robots = flatGrid.filter((cell) => cell.kind === 'robot');

    robots.forEach((robot) => {
      const shortestPathLength = findShortestPathLength(grid, robot);

      totalInstructionsForGrid += shortestPathLength;
    });
    result *= totalInstructionsForGrid;
  });
  return result;
}

export function part2(input: string): number {
  return -1;
}
