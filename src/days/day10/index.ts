import { blocks, charGrid } from '../../utils';

type CellKind = 'path' | 'crystal' | 'robot' | 'shelter';
type CellChar = '.' | '#' | '@' | 'S';

const CELL_KINDS: Record<CellChar, CellKind> = {
  '.': 'path',
  '#': 'crystal',
  '@': 'robot',
  S: 'shelter',
};

type Step = { dx: number; dy: number };

const STEPS: readonly Step[] = [
  { dx: 0, dy: -1 }, // up
  { dx: 0, dy: 1 }, // down
  { dx: -1, dy: 0 }, // left
  { dx: 1, dy: 0 }, // right
];

type Cell = {
  x: number;
  y: number;
  coords: string;
  kind: CellKind;
};

type Grid = Cell[][];

/** Cells → distance to the shelter in the same compartment. */
type DistanceMap = Map<string, number>;

type SearchState = { robots: Cell[]; instructions: number };

function isCellChar(char: string): char is CellChar {
  return char in CELL_KINDS;
}

function parse(input: string): Grid[] {
  return blocks(input).map((region) =>
    charGrid(region).map((row, y) =>
      row.map((char, x) => {
        if (!isCellChar(char)) {
          throw new Error(`Unexpected character '${char}' at ${x},${y}`);
        }
        return { x, y, coords: `${x},${y}`, kind: CELL_KINDS[char] };
      }),
    ),
  );
}

/** The cell one step away, or `undefined` if that would leave the grid. */
function neighbour(grid: Grid, cell: Cell, step: Step): Cell | undefined {
  return grid[cell.y + step.dy]?.[cell.x + step.dx];
}

const isBlocked = (cell: Cell | undefined): boolean => !cell || cell.kind === 'crystal';

const cellsOfKind = (grid: Grid, kind: CellKind): Cell[] =>
  grid.flat().filter((cell) => cell.kind === kind);

const stateKey = (robots: Cell[]): string => robots.map((robot) => robot.coords).join('|');

function shortestPathToShelter(grid: Grid, robot: Cell): number {
  const visited = new Set<Cell>();
  const queue = [{ cell: robot, instructions: 0 }];

  while (queue.length > 0) {
    const { cell, instructions } = queue.shift()!;
    visited.add(cell);

    for (const step of STEPS) {
      const next = neighbour(grid, cell, step);
      if (isBlocked(next)) {
        continue;
      }
      if (next!.kind === 'shelter') {
        return instructions + 1;
      }
      if (next!.kind === 'path' && !visited.has(next!)) {
        queue.push({ cell: next!, instructions: instructions + 1 });
      }
    }
  }
  return -1;
}

/**
 * Every robot sits in its own walled-off compartment with exactly one shelter. For each robot
 * (by index in `robots`), returns the distance from every reachable cell to that shelter.
 */
function distanceMapsByRobot(grid: Grid, robots: Cell[]): DistanceMap[] {
  const distanceMaps: DistanceMap[] = [];

  for (const shelter of cellsOfKind(grid, 'shelter')) {
    const distances: DistanceMap = new Map();
    const queue = [{ cell: shelter, distance: 0 }];

    while (queue.length > 0) {
      const { cell, distance } = queue.shift()!;

      for (const step of STEPS) {
        const next = neighbour(grid, cell, step);
        if (isBlocked(next) || distances.has(next!.coords)) {
          continue;
        }
        distances.set(next!.coords, distance + 1);
        queue.push({ cell: next!, distance: distance + 1 });
      }

      const robotIndex = robots.indexOf(cell);
      if (robotIndex !== -1) {
        distanceMaps[robotIndex] = distances;
      }
    }
  }

  robots.forEach((robot, index) => {
    if (!distanceMaps[index]) {
      throw new Error(`Robot at ${robot.coords} cannot reach any shelter`);
    }
  });

  return distanceMaps;
}

/** A* priority: instructions so far plus the distance of the robot furthest from its shelter. */
function priority(robots: Cell[], instructions: number, distanceMaps: DistanceMap[]): number {
  const furthest = Math.max(
    ...robots.map((robot, index) => distanceMaps[index].get(robot.coords)!),
  );
  return instructions + furthest;
}

/** Fewest shared instructions that bring every robot to its shelter at the same time. */
function shortestSharedInstructions(grid: Grid, startRobots: Cell[]): number {
  const distanceMaps = distanceMapsByRobot(grid, startRobots);
  const expanded = new Set<string>();
  const buckets: SearchState[][] = [];
  let maxPriority = priority(startRobots, 0, distanceMaps);
  buckets[maxPriority] = [{ robots: startRobots, instructions: 0 }];

  const popLowestPriority = (): SearchState | undefined => {
    for (let i = 0; i <= maxPriority; i++) {
      if (buckets[i]?.length) {
        return buckets[i].shift();
      }
    }
    return undefined;
  };

  for (let current = popLowestPriority(); current; current = popLowestPriority()) {
    const { robots, instructions } = current;
    const currentKey = stateKey(robots);
    if (expanded.has(currentKey)) {
      continue;
    }
    expanded.add(currentKey);

    for (const step of STEPS) {
      const nextRobots = robots.map((robot) => {
        const next = neighbour(grid, robot, step);
        return isBlocked(next) ? robot : next!;
      });

      if (nextRobots.every((robot) => robot.kind === 'shelter')) {
        return instructions + 1;
      }

      if (expanded.has(stateKey(nextRobots))) {
        continue;
      }

      const nextPriority = priority(nextRobots, instructions, distanceMaps);
      maxPriority = Math.max(maxPriority, nextPriority);
      (buckets[nextPriority] ??= []).push({ robots: nextRobots, instructions: instructions + 1 });
    }
  }

  return -1;
}

export function part1(input: string): number {
  let result = 1;

  for (const grid of parse(input)) {
    let totalInstructions = 0;
    for (const robot of cellsOfKind(grid, 'robot')) {
      totalInstructions += shortestPathToShelter(grid, robot);
    }
    result *= totalInstructions;
  }

  return result;
}

export function part2(input: string): number {
  let result = 1;

  parse(input).forEach((grid, index) => {
    const instructions = shortestSharedInstructions(grid, cellsOfKind(grid, 'robot'));
    if (instructions === -1) {
      throw new Error(`No shared instructions found for region ${index}`);
    }
    result *= instructions;
  });

  return result;
}
