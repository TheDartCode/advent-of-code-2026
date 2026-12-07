import {
  CLOCKWISE_PAIRS,
  DIRECTIONS,
  OPPOSITE,
  findLightByName,
  neighborCount,
  type Coordinates,
  type Light,
} from './light';

export type AnchorName = '1' | '2' | '3';

export type Anchors = Record<AnchorName, Coordinates>;

export function constructGrid(lights: Light[], centerPiece: Light) {
  // Start from the center-most light, and connect the neighbors outwardly
  centerPiece.neighbors = {};
  // arbitrarily pick the first connected light as the top neighbor
  centerPiece.neighbors.up = centerPiece.connectedLights[0];

  // Going clockwise, each next neighbor shares a connected light (the corner between them)
  // with the previous one: right with up, down with right, left with down
  for (const [previous, direction] of CLOCKWISE_PAIRS.slice(0, 3)) {
    const previousNeighbor = centerPiece.neighbors[previous]!;
    centerPiece.neighbors[direction] = centerPiece.connectedLights.find(
      (l) =>
        !Object.values(centerPiece.neighbors).includes(l) &&
        l.connectedLights.some(
          (cl) => cl !== centerPiece && previousNeighbor.connectedLights.includes(cl),
        ),
    )!;
  }

  for (const direction of DIRECTIONS) {
    centerPiece.neighbors[direction]!.neighbors[OPPOSITE[direction]] = centerPiece;
  }

  const queue: Light[] = [...lights];

  while (queue.length > 0) {
    // bring the most assigned lights up front
    queue.sort((a, b) => neighborCount(b) - neighborCount(a));
    const currentLight = queue.shift()!;

    // if a light has already 3 neighbors assigned and is connected
    // to 4 other lights, then we know who the remaining neighbor is
    if (neighborCount(currentLight) === 3) {
      const missingDirection = DIRECTIONS.find((d) => !currentLight.neighbors[d])!;
      const remainingLight = currentLight.connectedLights.find(
        (cl) => !Object.values(currentLight.neighbors).includes(cl),
      );
      if (remainingLight) {
        currentLight.neighbors[missingDirection] = remainingLight;
      }
    }

    // if two adjacent neighbors (e.g. top and right) are resolved,
    // then we can work out the light that connects them from the other side
    // forming a square with the current one (e.g. the top-right corner)
    for (const [first, second] of CLOCKWISE_PAIRS) {
      const firstNeighbor = currentLight.neighbors[first];
      const secondNeighbor = currentLight.neighbors[second];
      if (!firstNeighbor || !secondNeighbor) {
        continue;
      }

      const corner = lights.find(
        (l) =>
          l !== currentLight &&
          l.connectedLights.includes(firstNeighbor) &&
          l.connectedLights.includes(secondNeighbor),
      );
      if (corner) {
        corner.neighbors[OPPOSITE[second]] = firstNeighbor;
        corner.neighbors[OPPOSITE[first]] = secondNeighbor;
        firstNeighbor.neighbors[second] = corner;
        secondNeighbor.neighbors[first] = corner;
      }
    }
  }
}

// Convert from linked list to array in order to calculate positions easily
export function lightsToGrid(lights: Light[]): Light[][] {
  const topLeft = lights.find(
    (l) => !l.neighbors.up && !l.neighbors.left && !!l.neighbors.right && !!l.neighbors.down,
  )!;
  const queue = [topLeft];
  const result: Light[][] = [];

  while (queue.length > 0) {
    const [current] = queue.splice(0, 1);
    if (!current.neighbors.left) {
      result.push([]);
    }
    if (!current.neighbors.left && current.neighbors.down) {
      queue.push(current.neighbors.down);
    }
    if (current.neighbors.right) {
      queue.unshift(current.neighbors.right);
    }
    result.at(-1)!.push(current);
  }
  return result;
}

const gridPosition = (grid: Light[][], light: Light): Coordinates => {
  const y = grid.findIndex((row) => row.includes(light));
  return { x: grid[y].indexOf(light), y };
};

export function assignCoordinates(lights: Light[], anchors: Anchors) {
  // The main issue here is that we have
  // arbitrarily picked the designations "up"/"right"/"down"/"left"
  // for the neighbors, and we don't know if the coordinate system
  // is using the same directions.

  // Apart from the x/y dimensions being inverted,
  // the grid could also be transposed by 90 degrees
  // meaning that "x" in our modeling may be "y" in the actual data.
  // This is possible because the "up" direction that we
  // picked arbitrarily could very well be "right" after anchoring
  // the lights to the correct coordinates.

  // So we have to calculate if the grid should be transposed,
  // and if each axis should be inverted.

  const grid = lightsToGrid(lights);

  const light1 = gridPosition(grid, findLightByName(lights, '1'));
  const light2 = gridPosition(grid, findLightByName(lights, '2'));
  const gridDelta = { x: light1.x - light2.x, y: light1.y - light2.y };
  const anchorDelta = { x: anchors['1'].x - anchors['2'].x, y: anchors['1'].y - anchors['2'].y };

  // The grid is transposed if the x difference between light 1 and 2 in our modelling
  // is equal to the y difference in the coordinates given.
  const transposeXForY =
    Math.abs(gridDelta.x) !== Math.abs(anchorDelta.x) &&
    Math.abs(gridDelta.x) === Math.abs(anchorDelta.y);

  const xKey: keyof Coordinates = transposeXForY ? 'y' : 'x';
  const yKey: keyof Coordinates = transposeXForY ? 'x' : 'y';

  // To find out if an axis is inverted, we check if
  // light 2 x/y is greater or lower than the
  // respective value of light 1 in both our modeling
  // and the coordinates given
  const xModifier = gridDelta.x * anchorDelta[xKey] < 0 ? -1 : 1; // increases towards the right
  const yModifier = gridDelta.y * anchorDelta[yKey] < 0 ? -1 : 1; // increases towards the bottom

  // Translates a step on our grid into a step in the given coordinate system,
  // taking into consideration axis inversion and transposition.
  const toAnchorDelta = ({ x, y }: Coordinates): Coordinates =>
    transposeXForY
      ? { x: -y * xModifier, y: -x * yModifier }
      : { x: x * xModifier, y: y * yModifier };

  // Every light's coordinates follow from its offset to light 1 on our grid
  grid.forEach((row, y) =>
    row.forEach((light, x) => {
      const delta = toAnchorDelta({ x: x - light1.x, y: y - light1.y });
      light.coordinates = { x: anchors['1'].x + delta.x, y: anchors['1'].y + delta.y };
    }),
  );

  // Sanity check: the other anchor lights must land on the coordinates given to us
  for (const name of ['2', '3'] as const) {
    const { coordinates } = findLightByName(lights, name);
    if (coordinates!.x !== anchors[name].x || coordinates!.y !== anchors[name].y) {
      throw new Error(`Anchor light ${name} does not match the given coordinates`);
    }
  }
}
