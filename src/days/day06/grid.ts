import type { Coordinates, Light } from './types';

export function constructGrid(lights: Light[], centerPiece: Light) {
  // Start from the center-most light, and connect the neighors outwardly
  centerPiece.neighbors = {};
  // arbitrarily pick the first connected light as the top neighbor
  centerPiece.neighbors.up = centerPiece.connectedLights[0];

  // right neighbor should have a connected light in common with the top neighbor
  centerPiece.neighbors.right = centerPiece.connectedLights.find(
    (l) =>
      l !== centerPiece.neighbors.up &&
      l.connectedLights.some(
        (cl) => cl !== centerPiece && centerPiece.neighbors.up?.connectedLights.includes(cl),
      ),
  )!;

  // likewise for down and right
  centerPiece.neighbors.down = centerPiece.connectedLights.find(
    (l) =>
      l !== centerPiece.neighbors.right &&
      l !== centerPiece.neighbors.up &&
      l.connectedLights.some(
        (cl) => cl !== centerPiece && centerPiece.neighbors.right?.connectedLights.includes(cl),
      ),
  )!;

  // likewise for left and down
  centerPiece.neighbors.left = centerPiece.connectedLights.find(
    (l) =>
      l !== centerPiece.neighbors.right &&
      l !== centerPiece.neighbors.up &&
      l !== centerPiece.neighbors.down &&
      l.connectedLights.some(
        (cl) => cl !== centerPiece && centerPiece.neighbors.up?.connectedLights.includes(cl),
      ),
  )!;

  let currentLight = centerPiece.neighbors.up;
  currentLight.neighbors.down = centerPiece;
  currentLight = centerPiece.neighbors.down;
  currentLight.neighbors.up = centerPiece;
  currentLight = centerPiece.neighbors.right;
  currentLight.neighbors.left = centerPiece;
  currentLight = centerPiece.neighbors.left;
  currentLight.neighbors.right = centerPiece;

  const queue: Light[] = [...lights];

  while (queue.length > 0) {
    // bring the most assigned lights up front
    queue.sort(
      (a, b) =>
        Object.values(b.neighbors).filter((n) => !!n).length -
        Object.values(a.neighbors).filter((n) => !!n).length,
    );
    currentLight = queue.splice(0, 1)[0];

    // if a light has already 3 neighbors assigned and is connected
    // to 4 other lights, then we know who the remaining neighbor is
    if (Object.values(currentLight.neighbors).length === 3) {
      currentLight.neighbors[
        ['up', 'right', 'down', 'left'].find(
          (key) => !currentLight.neighbors[key as keyof Light['neighbors']],
        )! as keyof Light['neighbors']
      ] = currentLight.connectedLights.find(
        (cl) => !Object.values(currentLight.neighbors).includes(cl),
      );
    }

    // if both the top neighbor and the right neighbor are resolved,
    // then we can work out the light that connects them from the other side
    // forming a square with the current one
    if (currentLight.neighbors.up && currentLight.neighbors.right) {
      const topRight = lights.find(
        (l) =>
          l.connectedLights.includes(currentLight.neighbors.up!) &&
          l.connectedLights.includes(currentLight.neighbors.right!) &&
          l !== currentLight,
      );
      if (topRight) {
        topRight.neighbors.left = currentLight.neighbors.up;
        topRight.neighbors.down = currentLight.neighbors.right;
        currentLight.neighbors.up.neighbors.right = topRight;
        currentLight.neighbors.right.neighbors.up = topRight;
      }
    }

    // likewise for the bottom-right combination
    if (currentLight.neighbors.right && currentLight.neighbors.down) {
      const bottomRight = lights.find(
        (l) =>
          l.connectedLights.includes(currentLight.neighbors.right!) &&
          l.connectedLights.includes(currentLight.neighbors.down!) &&
          l !== currentLight,
      );
      if (bottomRight) {
        bottomRight.neighbors.up = currentLight.neighbors.right;
        bottomRight.neighbors.left = currentLight.neighbors.down;
        currentLight.neighbors.right.neighbors.down = bottomRight;
        currentLight.neighbors.down.neighbors.right = bottomRight;
      }
    }

    // likewise for the bottom-left combination
    if (currentLight.neighbors.down && currentLight.neighbors.left) {
      const bottomLeft = lights.find(
        (l) =>
          l.connectedLights.includes(currentLight.neighbors.down!) &&
          l.connectedLights.includes(currentLight.neighbors.left!) &&
          l !== currentLight,
      );
      if (bottomLeft) {
        bottomLeft.neighbors.up = currentLight.neighbors.left;
        bottomLeft.neighbors.right = currentLight.neighbors.down;
        currentLight.neighbors.left.neighbors.down = bottomLeft;
        currentLight.neighbors.down.neighbors.left = bottomLeft;
      }
    }

    // likewise for the top-left combination
    if (currentLight.neighbors.left && currentLight.neighbors.up) {
      const topLeft = lights.find(
        (l) =>
          l.connectedLights.includes(currentLight.neighbors.left!) &&
          l.connectedLights.includes(currentLight.neighbors.up!) &&
          l !== currentLight,
      );
      if (topLeft) {
        topLeft.neighbors.down = currentLight.neighbors.left;
        topLeft.neighbors.right = currentLight.neighbors.up;
        currentLight.neighbors.left.neighbors.up = topLeft;
        currentLight.neighbors.up.neighbors.left = topLeft;
      }
    }
  }
}

export function assignCoordinates(
  lights: Light[],
  baseCoordinates: Record<'1' | '2' | '3', Coordinates>,
) {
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

  // Convert from linked list to array in order to calculate positions easily
  const grid = lightsToGrid(lights);

  const light1 = lights.find((l) => l.name === '1')!;
  const light1Row = grid.filter((row) => row.includes(light1))[0];
  const light1y = grid.indexOf(light1Row);
  const light1x = light1Row.indexOf(light1);

  const light2 = lights.find((l) => l.name === '2')!;
  const light2Row = grid.filter((row) => row.includes(light2))[0];
  const light2y = grid.indexOf(light2Row);
  const light2x = light2Row.indexOf(light2);

  // The grid is transposed if the x difference between light 1 and 2 in our modelling
  // is equal to the y difference in the coordinates given.
  let transposeXForY = false;
  if (
    Math.abs(light1x - light2x) !== Math.abs(baseCoordinates['1']!.x - baseCoordinates['2']!.x) &&
    Math.abs(light1x - light2x) === Math.abs(baseCoordinates['1']!.y - baseCoordinates['2']!.y)
  ) {
    transposeXForY = true;
  }

  let xModifier = 1; // increases towards the right
  let yModifier = 1; // increases towards the bottom
  const xKey: keyof Coordinates = transposeXForY ? 'y' : 'x';
  const yKey: keyof Coordinates = transposeXForY ? 'x' : 'y';

  // To find out if an axis is inverted, we check if
  // light 2 x/y is greater or lower than the
  // respective value of light 1 in both our modeling
  // and the coordinates given
  if ((light1x - light2x) * (baseCoordinates['1']![xKey] - baseCoordinates['2']![xKey]) < 0) {
    xModifier = -1;
  }
  if ((light1y - light2y) * (baseCoordinates['1']![yKey] - baseCoordinates['2']![yKey]) < 0) {
    yModifier = -1;
  }

  // Here we pin the anchor lights to the correct coordinates given to us
  const anchorLights = lights.filter((l) => ['1', '2', '3'].includes(l.name));
  anchorLights.forEach((l) => (l.coordinates = baseCoordinates[l.name as '1' | '2' | '3']));

  const queue: Light[] = [...anchorLights];
  const visited: Light[] = [];

  // Working iteratively to all neighbors of each light visited,
  // we set the neighbors' x/y based on the reference one which is
  // already known (starting from the 3 anchor lights)
  // taking into consideration axis inversion and transposition.
  while (queue.length > 0) {
    const currentLight = queue.splice(0, 1)[0];
    visited.push(currentLight);

    if (
      currentLight.neighbors.up &&
      !visited.includes(currentLight.neighbors.up) &&
      !queue.includes(currentLight.neighbors.up)
    ) {
      currentLight.neighbors.up.coordinates = {
        x: currentLight.coordinates!.x + (transposeXForY ? 1 * xModifier : 0),
        y: currentLight.coordinates!.y - (transposeXForY ? 0 : 1 * yModifier),
      } as Coordinates;
      queue.push(currentLight.neighbors.up);
    }
    if (
      currentLight.neighbors.right &&
      !visited.includes(currentLight.neighbors.right) &&
      !queue.includes(currentLight.neighbors.right)
    ) {
      currentLight.neighbors.right.coordinates = {
        x: currentLight.coordinates!.x + (transposeXForY ? 0 : 1 * xModifier),
        y: currentLight.coordinates!.y - (transposeXForY ? 1 * yModifier : 0),
      } as Coordinates;
      queue.push(currentLight.neighbors.right);
    }
    if (
      currentLight.neighbors.down &&
      !visited.includes(currentLight.neighbors.down) &&
      !queue.includes(currentLight.neighbors.down)
    ) {
      currentLight.neighbors.down.coordinates = {
        x: currentLight.coordinates!.x - (transposeXForY ? 1 * xModifier : 0),
        y: currentLight.coordinates!.y + (transposeXForY ? 0 : 1 * yModifier),
      } as Coordinates;
      queue.push(currentLight.neighbors.down);
    }
    if (
      currentLight.neighbors.left &&
      !visited.includes(currentLight.neighbors.left) &&
      !queue.includes(currentLight.neighbors.left)
    ) {
      currentLight.neighbors.left.coordinates = {
        x: currentLight.coordinates!.x - (transposeXForY ? 0 : 1 * xModifier),
        y: currentLight.coordinates!.y + (transposeXForY ? 1 * yModifier : 0),
      } as Coordinates;
      queue.push(currentLight.neighbors.left);
    }
  }
}

function lightsToGrid(lights: Light[]): Light[][] {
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
