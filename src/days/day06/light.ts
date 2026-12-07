export type LightConfiguration = [string, string[]];

export type Coordinates = { x: number; y: number };

export const DIRECTIONS = ['up', 'right', 'down', 'left'] as const;

export type Direction = (typeof DIRECTIONS)[number];

export const OPPOSITE: Record<Direction, Direction> = {
  up: 'down',
  right: 'left',
  down: 'up',
  left: 'right',
};

// Pairs of adjacent directions going clockwise: up/right, right/down, down/left, left/up
export const CLOCKWISE_PAIRS = DIRECTIONS.map(
  (direction, i) => [direction, DIRECTIONS[(i + 1) % DIRECTIONS.length]] as const,
);

export type Light = {
  name: string;
  connectedLights: Light[];
  coordinates?: Coordinates;
  neighbors: Partial<Record<Direction, Light>>;
};

export const findLightByName = (lights: Light[], name: string): Light => {
  const light = lights.find((l) => l.name === name);
  if (!light) {
    throw new Error(`Light ${name} not found`);
  }
  return light;
};

export const neighborCount = (light: Light): number =>
  Object.values(light.neighbors).filter((n) => !!n).length;
