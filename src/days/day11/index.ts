import uniq from 'lodash/uniq';
import { lines } from '../../utils';

const TARGET_VALUE = 2026;

/** `acc = acc + N` or `acc = N - acc` (reflection around N / 2). */
type Operation = { kind: 'add'; value: number } | { kind: 'subtractFrom'; value: number };

/** `if acc < N` / `if acc > N`; absent means the instruction always applies. */
type Condition = { comparison: '<' | '>'; threshold: number };

type Instruction = { operation: Operation; condition?: Condition };

const INSTRUCTION_PATTERN =
  /^acc = (?:acc \+ (?<addend>-?\d+)|(?<minuend>-?\d+) - acc)(?: if acc (?<comparison>[<>]) (?<threshold>-?\d+))?$/;

function parseInstruction(line: string): Instruction {
  const groups = INSTRUCTION_PATTERN.exec(line)?.groups;
  if (!groups) throw new Error(`Unrecognised instruction: ${line}`);

  const { addend, minuend, comparison, threshold } = groups;
  const operation: Operation =
    addend !== undefined
      ? { kind: 'add', value: Number(addend) }
      : { kind: 'subtractFrom', value: Number(minuend) };

  if (comparison === undefined) return { operation };
  return {
    operation,
    condition: { comparison: comparison as Condition['comparison'], threshold: Number(threshold) },
  };
}

function parse(input: string): Instruction[] {
  return lines(input).map(parseInstruction);
}

const satisfiesCondition = (acc: number, condition: Condition): boolean => {
  if (condition.comparison === '>') {
    return acc > condition.threshold;
  }
  if (condition.comparison === '<') {
    return acc < condition.threshold;
  }
  throw new Error(`Unknown condition ${condition}`);
};

const performOperation = (acc: number, operation: Operation): number => {
  switch (operation.kind) {
    case 'add':
      return acc + operation.value;
    case 'subtractFrom':
      return operation.value - acc;
    default:
      throw new Error(`unknown operation ${operation}`);
  }
};

const reverseOperation = (acc: number, operation: Operation): number => {
  switch (operation.kind) {
    case 'add':
      return acc - operation.value;
    case 'subtractFrom':
      return operation.value - acc;
    default:
      throw new Error(`unknown operation ${operation}`);
  }
};

function executeInstructions(instructions: Instruction[], initialValue: number): number {
  let acc = initialValue;
  for (const { condition, operation } of instructions) {
    if (condition && !satisfiesCondition(acc, condition)) {
      continue;
    }
    acc = performOperation(acc, operation);
  }
  return acc;
}

export function part1(input: string): number {
  const instructions = parse(input);
  return executeInstructions(instructions, TARGET_VALUE);
}

export function part2(input: string): number {
  // Passes tests but does not finish with real data
  throw new Error('Not yet implemented');

  const instructions = parse(input).reverse();
  const result: number[] = [];

  let frontier = [{ acc: TARGET_VALUE, index: 0 }];
  let checkedInstructions = 0;
  let totalFlows = 0;

  while (frontier.length > 0) {
    const { acc, index } = frontier.pop()!;
    checkedInstructions++;
    const { condition, operation } = instructions[index];

    const newAcc = reverseOperation(acc, operation);

    const newBranches = !condition
      ? [{ acc: newAcc }]
      : [
          satisfiesCondition(newAcc, condition) ? { acc: newAcc } : undefined,
          !satisfiesCondition(acc, condition) ? { acc } : undefined,
        ].filter((item) => !!item);

    const isLastInstruction = index === instructions.length - 1;

    newBranches.forEach((branch) => {
      if (isLastInstruction) {
        result.push(branch.acc);
        totalFlows++;
      } else {
        frontier.push({ acc: branch.acc, index: index + 1 });
      }
    });
  }

  return uniq(result).length;
}
