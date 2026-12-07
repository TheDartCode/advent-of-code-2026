import { lines } from '../../utils';

type Vec = readonly [x: number, y: number];

type RelativeClue = { kind: 'relative'; name: string; offset: Vec; from: string };

export type Clue =
  | { kind: 'absolute'; name: string; pos: Vec }
  | RelativeClue
  | { kind: 'between'; name: string; a: string; b: string };

const ABSOLUTE = /^([A-Z]+) is at (\d+),(\d+)$/;
const RELATIVE = /^([A-Z]+) is ([+-]\d+),([+-]\d+) from ([A-Z]+)$/;
const BETWEEN = /^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/;

function parseLine(line: string): Clue {
  let m: RegExpMatchArray | null;

  if ((m = line.match(ABSOLUTE))) {
    const [, name, x, y] = m;
    return { kind: 'absolute', name, pos: [Number(x), Number(y)] };
  }
  if ((m = line.match(RELATIVE))) {
    const [, name, dx, dy, from] = m;
    return { kind: 'relative', name, offset: [Number(dx), Number(dy)], from };
  }
  if ((m = line.match(BETWEEN))) {
    const [, name, a, b] = m;
    return { kind: 'between', name, a, b };
  }

  throw new Error(`Unrecognised line: ${line}`);
}

export function parse(input: string): Clue[] {
  return lines(input).map(parseLine);
}

export function resolveLocation(clues: Clue[], name: string): Vec {
  const data = clues.find((s) => s.name === name);

  if (!data) {
    const referencedFrom = clues.find((s) => s.kind === 'relative' && s.from === name)!;
    const referenceLocation = resolveLocation(clues, referencedFrom.name);
    return [
      referenceLocation[0] + (referencedFrom as RelativeClue).offset[0],
      referenceLocation[1] + (referencedFrom as RelativeClue).offset[1],
    ];
  }

  switch (data.kind) {
    case 'absolute':
      return data.pos;
    case 'relative': {
      const referenceVec = resolveLocation(clues, data.from);
      return [referenceVec[0] + data.offset[0], referenceVec[1] + data.offset[1]];
    }
    case 'between': {
      const referenceVec1 = resolveLocation(clues, data.a);
      const referenceVec2 = resolveLocation(clues, data.b);
      return [(referenceVec1[0] + referenceVec2[0]) / 2, (referenceVec1[1] + referenceVec2[1]) / 2];
    }
  }
}

export function part1(input: string): string {
  const clues = parse(input);

  const vec = resolveLocation(clues, 'SHOVEL');

  return `${vec[0]},${vec[1]}`;
}

export function part2(input: string): string {
  const clues = parse(input);

  const resolvedLocations: { name: Clue['name']; pos: Vec }[] = [];
  const findResolved = (name: string) => resolvedLocations.find((l) => l.name === name);
  const addResolved = (name: string, pos: Vec) => {
    if (!findResolved(name)) resolvedLocations.push({ name, pos });
  };

  const dropped: Clue[] = [];
  const queue = [...clues];
  // Consecutive clues re-queued without anything changing. Once every clue left in the
  // queue has been re-queued since the last change, nothing more can be resolved.
  let stalled = 0;
  while (queue.length > 0 && stalled < queue.length) {
    const current = queue.shift()!;
    // Each branch computes only a location that is still missing, and drops the clue
    // once every name it mentions is resolved (it has nothing left to contribute).
    let requeue = false;
    let added = false;

    if (current.kind === 'absolute') {
      addResolved(current.name, current.pos);
    } else if (current.kind === 'relative') {
      // name = from + offset, so either side can be derived from the other
      const self = findResolved(current.name);
      const reference = findResolved(current.from);
      if (reference && !self) {
        addResolved(current.name, [
          reference.pos[0] + current.offset[0],
          reference.pos[1] + current.offset[1],
        ]);
        added = true;
      } else if (self && !reference) {
        addResolved(current.from, [
          self.pos[0] - current.offset[0],
          self.pos[1] - current.offset[1],
        ]);
        added = true;
      } else if (!self && !reference) {
        requeue = true;
      }
    } else if (current.kind === 'between') {
      // name = (a + b) / 2, so any one location can be derived from the other two
      const self = findResolved(current.name);
      const locationA = findResolved(current.a);
      const locationB = findResolved(current.b);
      if (locationA && locationB && !self) {
        addResolved(current.name, [
          (locationA.pos[0] + locationB.pos[0]) / 2,
          (locationA.pos[1] + locationB.pos[1]) / 2,
        ]);
        added = true;
      } else if (self && locationA && !locationB) {
        addResolved(current.b, [
          2 * self.pos[0] - locationA.pos[0],
          2 * self.pos[1] - locationA.pos[1],
        ]);
        added = true;
      } else if (self && locationB && !locationA) {
        addResolved(current.a, [
          2 * self.pos[0] - locationB.pos[0],
          2 * self.pos[1] - locationB.pos[1],
        ]);
        added = true;
      } else if (!(self && locationA && locationB)) {
        requeue = true;
      }
    }

    if (requeue) {
      queue.push(current);
      stalled++;
    } else {
      stalled = 0;
      dropped.push(current);
    }
  }

  console.log(resolvedLocations);
  console.log({ dropped });

  const vec = resolvedLocations.find((l) => l.name === 'X')!.pos;

  return `${vec[0]},${vec[1]}`;
}
