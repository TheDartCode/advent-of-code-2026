import { lines } from '../../utils';
import { findCenterLight } from './center';
import { assignCoordinates, constructGrid, type Anchors } from './grid';
import { findLightByName, type Light, type LightConfiguration } from './light';

export { constructGrid } from './grid';
export { debugCoordinates, debugGrid } from './debug';

const PART2_CONFIG: Record<'real' | 'example', { anchors: Anchors; target: string }> = {
  real: {
    anchors: {
      '1': { x: 47, y: 30 },
      '2': { x: 29, y: 59 },
      '3': { x: 56, y: 35 },
    },
    target: '2026',
  },
  example: {
    anchors: {
      '1': { x: 11, y: 20 },
      '2': { x: 10, y: 22 },
      '3': { x: 12, y: 20 },
    },
    target: '7',
  },
};

const connect = (a: Light, b: Light) => {
  if (!a.connectedLights.includes(b)) {
    a.connectedLights.push(b);
  }
  // Add the reverse connection
  if (!b.connectedLights.includes(a)) {
    b.connectedLights.push(a);
  }
};

export function parse(input: string): Light[] {
  const configurations = lines(input).map((line) => {
    const [light, connectedLights] = line.split('-');
    return [light, connectedLights.split(',')] as LightConfiguration;
  });

  const lightsByName = new Map<string, Light>();
  const getOrCreateLight = (name: string): Light => {
    let light = lightsByName.get(name);
    if (!light) {
      light = { name, connectedLights: [], neighbors: {} };
      lightsByName.set(name, light);
    }
    return light;
  };

  // Create the listed lights first, so that they keep the order of the input
  configurations.forEach(([light]) => getOrCreateLight(light));

  for (const [light, connectedLights] of configurations) {
    for (const connectedLight of connectedLights) {
      connect(getOrCreateLight(light), getOrCreateLight(connectedLight));
    }
  }

  return Array.from(lightsByName.values());
}

export function part1(input: string): string {
  const lights = parse(input);

  const centerLight = findCenterLight(lights);

  return centerLight.name;
}

export function part2(input: string, useRealInput: boolean = true): string {
  const lights = parse(input);
  const { anchors, target } = PART2_CONFIG[useRealInput ? 'real' : 'example'];

  const centerLight = findCenterLight(lights);
  constructGrid(lights, centerLight);

  assignCoordinates(lights, anchors);

  const { x, y } = findLightByName(lights, target).coordinates!;
  return `${x},${y}`;
}
