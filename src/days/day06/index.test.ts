import { describe, expect, it } from 'vitest';
import { tryReadInput } from '../../utils';
import { findCenterLight } from './center';
import { assignCoordinates, lightsToGrid, type Anchors } from './grid';
import { constructGrid, debugGrid, parse, part1, part2 } from './index';
import { findLightByName, type Coordinates, type Light } from './light';

const example = `\
7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3
`;

// The 8 symmetries of a square: 4 rotations, each with and without mirroring
const ORIENTATIONS: Record<string, (c: Coordinates) => Coordinates> = {
  identity: ({ x, y }) => ({ x, y }),
  'rotate 90°': ({ x, y }) => ({ x: -y, y: x }),
  'rotate 180°': ({ x, y }) => ({ x: -x, y: -y }),
  'rotate 270°': ({ x, y }) => ({ x: y, y: -x }),
  'mirror x': ({ x, y }) => ({ x: -x, y }),
  'mirror y': ({ x, y }) => ({ x, y: -y }),
  transpose: ({ x, y }) => ({ x: y, y: x }),
  'anti-transpose': ({ x, y }) => ({ x: -y, y: -x }),
};

const buildGrid = (input: string): Light[] => {
  const lights = parse(input);
  constructGrid(lights, findCenterLight(lights));
  return lights;
};

describe('day 06 — example', () => {
  describe('parse', () => {
    it('connects lights in both directions, including lights without their own line', () => {
      const lights = parse(example);
      const connections = (name: string) =>
        findLightByName(lights, name)
          .connectedLights.map((l) => l.name)
          .sort();

      expect(lights.map((l) => l.name).sort()).toEqual([
        '1',
        '2',
        '3',
        '4',
        '5',
        '6',
        '7',
        '8',
        '9',
      ]);
      // '2' only ever appears on the right-hand side
      expect(connections('2')).toEqual(['5', '9']);
      expect(connections('6')).toEqual(['1', '5', '8', '9']);
      expect(connections('3')).toEqual(['1', '8']);
    });
  });

  describe('findCenterLight', () => {
    it('picks the light with the lowest average distance to the others', () => {
      expect(findCenterLight(parse(example)).name).toBe('6');
    });
  });

  describe('assignCoordinates', () => {
    // Real coordinates are our reconstructed grid under some symmetry, shifted by an offset.
    // Whatever the symmetry, every light must end up on its real coordinates.
    it.each(Object.entries(ORIENTATIONS))('handles a grid that is %s', (_, orient) => {
      const lights = buildGrid(example);
      const grid = lightsToGrid(lights);
      const expected = new Map<string, Coordinates>();
      grid.forEach((row, y) =>
        row.forEach((light, x) => {
          const { x: dx, y: dy } = orient({ x, y });
          expected.set(light.name, { x: 100 + dx, y: 50 + dy });
        }),
      );
      const anchors: Anchors = {
        '1': expected.get('1')!,
        '2': expected.get('2')!,
        '3': expected.get('3')!,
      };

      assignCoordinates(lights, anchors);

      for (const light of lights) {
        expect(light.coordinates, `light ${light.name}`).toEqual(expected.get(light.name));
      }
    });

    it('throws when the anchors cannot all be satisfied', () => {
      const lights = buildGrid(example);
      expect(() =>
        assignCoordinates(lights, {
          '1': { x: 11, y: 20 },
          '2': { x: 10, y: 22 },
          '3': { x: 50, y: 50 },
        }),
      ).toThrow('Anchor light 3 does not match the given coordinates');
    });
  });

  describe('constructGrid', () => {
    it('detects the connections between lights in the grid', () => {
      const lights = parse(example);
      constructGrid(
        lights,
        lights.find((l) => l.name === '6')!,
      );
      expect(debugGrid(lights)).toEqual(`\
2-9-4
5-6-1
7-8-3`);
    });
  });
  it('part 1', () => {
    expect(part1(example)).toBe('6');
  });

  it('part 2', () => {
    expect(part2(example, false)).toBe('12,22');
  });
});

const input = tryReadInput(import.meta.dirname);

describe.skipIf(!input)('day 06 — real input', () => {
  it('part 1', () => {
    expect(part1(input!)).toBe('1625');
  });

  it('part 2', () => {
    expect(part2(input!)).toBe('27,54');
  });
});
