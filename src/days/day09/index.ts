import { charGrid, sum } from '../../utils';

type Direction = 'up' | 'down' | 'left' | 'right';

type TileKind =
  | 'obstruction' // #  no traces can pass through
  | 'damaged' //     .  shape unknown
  | 'vertical' //    |
  | 'horizontal' //  -
  | 'downRight' //   F
  | 'downLeft' //    7
  | 'upRight' //     L
  | 'upLeft'; //     J

interface Tile {
  x: number; // column
  y: number; // row
  char: string;
  kind: TileKind;
  /** Neighbours this tile connects to. Empty for obstructions and damaged tiles. */
  connects: readonly Direction[];
  /** Microseconds to print this tile. 0 for obstructions and damaged tiles. */
  printTime: number;
}

const TILE_TYPES: Record<string, Pick<Tile, 'kind' | 'connects' | 'printTime'>> = {
  '#': { kind: 'obstruction', connects: [], printTime: 0 },
  '.': { kind: 'damaged', connects: ['up', 'right', 'down', 'left'], printTime: 0 },
  '|': { kind: 'vertical', connects: ['up', 'down'], printTime: 2 },
  '-': { kind: 'horizontal', connects: ['left', 'right'], printTime: 3 },
  F: { kind: 'downRight', connects: ['down', 'right'], printTime: 5 },
  '7': { kind: 'downLeft', connects: ['down', 'left'], printTime: 7 },
  L: { kind: 'upRight', connects: ['up', 'right'], printTime: 11 },
  J: { kind: 'upLeft', connects: ['up', 'left'], printTime: 13 },
};

function tileTypeFor(a: Direction, b: Direction) {
  const match = Object.entries(TILE_TYPES).find(
    ([, type]) =>
      type.connects.length === 2 && type.connects.includes(a) && type.connects.includes(b),
  );
  if (!match) throw new Error(`No tile connects ${a} and ${b}`);
  const [char, type] = match;
  return { char, ...type };
}

function parse(input: string) {
  const tiles: Tile[][] = charGrid(input).map((row, y) =>
    row.map((char, x) => {
      const type = TILE_TYPES[char];
      if (!type) throw new Error(`Unknown tile '${char}' at (${x}, ${y})`);
      return { x, y, char, ...type };
    }),
  );

  return {
    tiles,
    height: tiles.length,
    width: tiles[0]?.length ?? 0,
  };
}

const STEPS: Record<Direction, { dx: number; dy: number; opposite: Direction }> = {
  up: { dx: 0, dy: -1, opposite: 'down' },
  down: { dx: 0, dy: 1, opposite: 'up' },
  left: { dx: -1, dy: 0, opposite: 'right' },
  right: { dx: 1, dy: 0, opposite: 'left' },
};

type Grid = ReturnType<typeof parse>;

interface Connection {
  direction: Direction;
  neighbour: Tile;
}

/** Neighbours of `tile` that have a trace pointing back at it. Damaged neighbours count. */
function connectionsTo({ tiles, width, height }: Grid, tile: Tile): Connection[] {
  const connections: Connection[] = [];

  for (const [direction, { dx, dy, opposite }] of Object.entries(STEPS)) {
    const x = tile.x + dx;
    const y = tile.y + dy;
    if (x < 0 || x >= width || y < 0 || y >= height) continue;

    const neighbour = tiles[y][x];
    if (neighbour.connects.includes(opposite)) {
      connections.push({ direction: direction as Direction, neighbour });
    }
  }

  return connections;
}

/**
 * Picks the two directions a damaged tile must connect, or undefined if it's still ambiguous.
 * Intact neighbours take priority; damaged ones are only used if they leave exactly two options.
 */
function directionsToRepair(grid: Grid, tile: Tile): [Direction, Direction] | undefined {
  const connections = connectionsTo(grid, tile);
  const intactConnections = connections.filter(({ neighbour }) => neighbour.kind !== 'damaged');

  for (const candidates of [intactConnections, connections]) {
    if (candidates.length === 2) {
      return [candidates[0].direction, candidates[1].direction];
    }
  }
  return undefined;
}

/** Repairs damaged tiles in place, sweeping the grid until a sweep changes nothing. */
function repairDamagedTiles(grid: Grid): void {
  let repairedThisSweep: number;
  do {
    repairedThisSweep = 0;
    for (const tile of grid.tiles.flat()) {
      if (tile.kind !== 'damaged') continue;

      const directions = directionsToRepair(grid, tile);
      if (directions) {
        Object.assign(tile, tileTypeFor(...directions)); // updates char, kind, connects, printTime
        repairedThisSweep++;
      }
    }
  } while (repairedThisSweep > 0);
}

const positionWeight = ({ x, y }: Tile): number => 1 + x * 1000 + y;

export function part1(input: string): number {
  const grid = parse(input);
  repairDamagedTiles(grid);

  return sum(grid.tiles.flat().map((tile) => tile.printTime * positionWeight(tile)));
}

export function part2(input: string): number {
  const data = parse(input);
  return 0;
}
