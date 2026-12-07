import type { Coordinates, Light } from './types';

export const debugLigths = (lights: Light[]): string => {
  return lights
    .map((light) => `${light.name}-${light.connectedLights.map((l) => l.name).join(',')}`)
    .join('\n');
};

export function debugGrid(lights: Light[]): string {
  const topLeft = lights.find(
    (l) => !l.neighbors.up && !l.neighbors.left && !!l.neighbors.right && !!l.neighbors.down,
  )!;
  const queue = [topLeft];
  const result: string[][] = [];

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
    result.at(-1)!.push(current.name);
  }
  return result.map((l) => l.join('-')).join('\n');
}

const stringifyCoordinates = (coordinates: Coordinates): string => {
  return `${coordinates!.x},${coordinates!.y}`;
};

export function debugCoordinates(lights: Light[]): string {
  const topLeft = lights.find(
    (l) => !l.neighbors.up && !l.neighbors.left && !!l.neighbors.right && !!l.neighbors.down,
  )!;
  const queue = [topLeft];
  const result: string[][] = [];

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
    result.at(-1)!.push(stringifyCoordinates(current.coordinates!));
  }
  return result.map((l) => l.join(' ')).join('\n');
}
