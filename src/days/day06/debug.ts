import { lightsToGrid } from './grid';
import type { Coordinates, Light } from './light';

export const debugLights = (lights: Light[]): string => {
  return lights
    .map((light) => `${light.name}-${light.connectedLights.map((l) => l.name).join(',')}`)
    .join('\n');
};

export function debugGrid(lights: Light[]): string {
  return lightsToGrid(lights)
    .map((row) => row.map((light) => light.name).join('-'))
    .join('\n');
}

const stringifyCoordinates = (coordinates: Coordinates): string => {
  return `${coordinates.x},${coordinates.y}`;
};

export function debugCoordinates(lights: Light[]): string {
  return lightsToGrid(lights)
    .map((row) => row.map((light) => stringifyCoordinates(light.coordinates!)).join(' '))
    .join('\n');
}
