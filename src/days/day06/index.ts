import uniq from 'lodash/uniq';
import { lines } from '../../utils';
import { findCenterLight } from './center';
import { assignCoordinates, constructGrid } from './grid';
import type { Coordinates, Light, LightConfiguration } from './types';

export { constructGrid } from './grid';
export { debugCoordinates, debugGrid } from './debug';

export function parse(input: string): Light[] {
  const data = lines(input).map((line) => {
    const [light, connectedLights] = line.split('-');
    return [light, connectedLights.split(',')] as LightConfiguration;
  });

  const lights: Light[] = [];

  for (const [light] of data) {
    const lightObj: Light = { name: light, connectedLights: [], neighbors: {} };
    lights.push(lightObj);
  }

  for (const [light, connectedLights] of data) {
    let lightObj = lights.find((l) => l.name === light);
    if (!lightObj) {
      lightObj = { name: light, connectedLights: [], neighbors: {} };
      lights.push(lightObj);
    }

    for (const connectedLight of connectedLights) {
      let connectedLightObj = lights.find((l) => l.name === connectedLight);
      if (!connectedLightObj) {
        connectedLightObj = { name: connectedLight, connectedLights: [], neighbors: {} };
        lights.push(connectedLightObj);
      }

      lightObj.connectedLights = uniq([...lightObj.connectedLights, connectedLightObj]);
      connectedLightObj.connectedLights = uniq([...connectedLightObj.connectedLights, lightObj]); // Add the reverse connection
    }
  }

  return lights;
}

export function part1(input: string): string {
  const lights = parse(input);

  const centerLight = findCenterLight(lights);

  return centerLight.name;
}

export function part2(input: string, useRealInput: boolean = true): string {
  const lights = parse(input);

  const baseCoordinates: Record<'1' | '2' | '3', Coordinates> = useRealInput
    ? {
        '1': { x: 47, y: 30 },
        '2': { x: 29, y: 59 },
        '3': { x: 56, y: 35 },
      }
    : {
        '1': { x: 11, y: 20 },
        '2': { x: 10, y: 22 },
        '3': { x: 12, y: 20 },
      };

  const centerLight = findCenterLight(lights);
  constructGrid(lights, centerLight);

  assignCoordinates(lights, baseCoordinates);

  const lightToTest = useRealInput
    ? lights.find((l) => l.name === '2026')
    : lights.find((l) => l.name === '7');
  return `${lightToTest!.coordinates!.x},${lightToTest!.coordinates!.y}`;
}
