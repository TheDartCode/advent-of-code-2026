import mean from 'lodash/mean';
import minBy from 'lodash/minBy';
import type { Light } from './light';

// Breadth-first search, so the first time we reach a light is via its shortest path
const calculateDistancesFromLight = (light: Light): Map<Light, number> => {
  const distances = new Map<Light, number>();
  const queue: { light: Light; distance: number }[] = [{ light, distance: 0 }];

  while (queue.length > 0) {
    const currentLight = queue.shift()!;

    for (const connectedLight of currentLight.light.connectedLights) {
      // Skip the starting light to avoid counting it in the distances
      if (connectedLight === light || distances.has(connectedLight)) {
        continue;
      }
      distances.set(connectedLight, currentLight.distance + 1);
      queue.push({ light: connectedLight, distance: currentLight.distance + 1 });
    }
  }

  return distances;
};

// The center light is the one with the lowest average distance to all other lights
export function findCenterLight(lights: Light[]): Light {
  const centerLight = minBy(lights, (light) =>
    mean(Array.from(calculateDistancesFromLight(light).values())),
  );

  if (!centerLight) {
    throw new Error('No lights found');
  }

  return centerLight;
}
