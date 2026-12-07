export type LightConfiguration = [string, string[]];

export type Coordinates = { x: number; y: number };

export type Light = {
  name: string;
  connectedLights: Light[];
  coordinates?: Coordinates;
  neighbors: {
    up?: Light;
    right?: Light;
    down?: Light;
    left?: Light;
  };
};
