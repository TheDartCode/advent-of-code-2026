import type { Light } from './types';

const calculateDistancesFromLight = (light: Light) => {
  const distances = new Map<string, number>();
  const queue: { light: Light; distance: number }[] = [{ light, distance: 0 }];

  while (queue.length > 0) {
    const currentLight = queue.shift()!;

    for (const connectedLight of currentLight.light.connectedLights) {
      if (connectedLight === light) {
        continue; // Skip the starting light to avoid counting it in the distances
      }
      if (!distances.has(connectedLight.name)) {
        distances.set(connectedLight.name, currentLight.distance + 1);
        queue.push({ light: connectedLight, distance: currentLight.distance + 1 });
      } else {
        const existingDistance = distances.get(connectedLight.name)!;
        if (currentLight.distance + 1 < existingDistance) {
          distances.set(connectedLight.name, currentLight.distance + 1);
          queue.push({ light: connectedLight, distance: currentLight.distance + 1 });
        }
      }
    }
  }

  return distances;
};

export function findCenterLight(lights: Light[]): Light {
  const distances = new Map<string, Map<string, number>>();
  const queue: { light: Light; distance: number }[] = lights.map((light) => ({
    light,
    distance: 0,
  }));

  while (queue.length > 0) {
    const currentLight = queue.shift()!;
    distances.set(currentLight.light.name, calculateDistancesFromLight(currentLight.light));
  }

  const averageDistances = new Map<string, number>();
  for (const [lightName, lightDistances] of distances.entries()) {
    const averageDistance =
      Array.from(lightDistances.values()).reduce((sum, distance) => sum + distance, 0) /
      lightDistances.size;
    averageDistances.set(lightName, averageDistance);
  }

  const lightWithMinAverageDistance = Array.from(averageDistances.entries()).reduce(
    (minLight, [lightName, averageDistance]) => {
      if (minLight === null || averageDistance < minLight.averageDistance) {
        return { lightName, averageDistance };
      }
      return minLight;
    },
    null as { lightName: string; averageDistance: number } | null,
  );

  if (!lightWithMinAverageDistance) {
    throw new Error('No lights found');
  }

  return lights.find((l) => l.name === lightWithMinAverageDistance.lightName)!;
}
