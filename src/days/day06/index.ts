import uniq from 'lodash/uniq';
import { lines } from '../../utils';

type LightConfiguration = [string, string[]];

type Light = {
  name: string;
  connectedLights: Light[];
  x?: number;
  y?: number;
};

function parse(input: string): LightConfiguration[] {
  return lines(input).map((line) => {
    const [light, connectedLights] = line.split('-');
    return [light, connectedLights.split(',')] as LightConfiguration;
  });
}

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

export function part1(input: string): string {
  const data = parse(input);
  const lights: Light[] = [];

  for (const [light] of data) {
    const lightObj: Light = { name: light, connectedLights: [] };
    lights.push(lightObj);
  }

  for (const [light, connectedLights] of data) {
    let lightObj = lights.find((l) => l.name === light);
    if (!lightObj) {
      lightObj = { name: light, connectedLights: [] };
      lights.push(lightObj);
    }

    for (const connectedLight of connectedLights) {
      let connectedLightObj = lights.find((l) => l.name === connectedLight);
      if (!connectedLightObj) {
        connectedLightObj = { name: connectedLight, connectedLights: [] };
        lights.push(connectedLightObj);
      }

      lightObj.connectedLights = uniq([...lightObj.connectedLights, connectedLightObj]);
      connectedLightObj.connectedLights = uniq([...connectedLightObj.connectedLights, lightObj]); // Add the reverse connection
    }
  }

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

  return lightWithMinAverageDistance.lightName;
}

export function part2(input: string, useRealInput: boolean = true): string {
  const data = parse(input);
  const lights: Light[] = [];

  for (const [light] of data) {
    const lightObj: Light = { name: light, connectedLights: [] };
    lights.push(lightObj);
  }

  for (const [light, connectedLights] of data) {
    let lightObj = lights.find((l) => l.name === light);
    if (!lightObj) {
      lightObj = { name: light, connectedLights: [] };
      lights.push(lightObj);
    }

    for (const connectedLight of connectedLights) {
      let connectedLightObj = lights.find((l) => l.name === connectedLight);
      if (!connectedLightObj) {
        connectedLightObj = { name: connectedLight, connectedLights: [] };
        lights.push(connectedLightObj);
      }

      lightObj.connectedLights = uniq([...lightObj.connectedLights, connectedLightObj]);
      connectedLightObj.connectedLights = uniq([...connectedLightObj.connectedLights, lightObj]); // Add the reverse connection
    }
  }

  const distances = new Map<string, Map<string, number>>();
  const queue: { light: Light; distance: number }[] = lights.map((light) => ({
    light,
    distance: 0,
  }));

  while (queue.length > 0) {
    const currentLight = queue.shift()!;
    distances.set(currentLight.light.name, calculateDistancesFromLight(currentLight.light));
  }

  const baseCoordinates: Record<string, string> = useRealInput
    ? {
        '1': '47,30',
        '2': '29,59',
        '3': '56,35',
      }
    : {
        '1': '11,20',
        '2': '10,22',
        '3': '12,20',
      };

  [1, 2, 3].forEach((lightName) => {
    const lightDistances = distances.get(lightName.toString())!;
    console.log(
      lightName,
      baseCoordinates[lightName],
      lightDistances.get('1'),
      lightDistances.get('2'),
      lightDistances.get('3'),
    );
  });

  const lightToTest = useRealInput
    ? lights.find((l) => l.name === '2026')
    : lights.find((l) => l.name === '7');
  return `${lightToTest!.x},${lightToTest!.y}`;
}
