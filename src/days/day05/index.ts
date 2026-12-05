import uniq from 'lodash/uniq';
import { lines, sum } from '../../utils';

export type Button =
  | {
      type: 'append';
      value: number;
    }
  | {
      type: 'replace';
      from: number;
      to: number;
    }
  | {
      type: 'multiply' | 'divide';
      value: number;
    }
  | {
      type: 'oct' | 'bksp';
    };

type Sequence = {
  buttons: Button[];
  value: number;
  debugValue: string;
};

export function parse(input: string): Button[] {
  const line = lines(input)[0];

  const regex = /\[(\*?\d+|\/\d+|\d+->\d+|oct|bksp)\]/g;
  const matches = line.matchAll(regex);

  const data: string[] = [];
  for (const match of matches) {
    data.push(match[1]);
  }

  const result = data.map((item) => {
    if (item === 'oct') {
      return { type: 'oct' } as Button;
    } else if (item === 'bksp') {
      return { type: 'bksp' } as Button;
    } else if (item.startsWith('*')) {
      return { type: 'multiply', value: parseInt(item.slice(1), 10) } as Button;
    } else if (item.startsWith('/')) {
      return { type: 'divide', value: parseInt(item.slice(1), 10) } as Button;
    } else if (item.includes('->')) {
      const [from, to] = item.split('->').map((x) => parseInt(x, 10));
      return { type: 'replace', from, to } as Button;
    } else {
      return { type: 'append', value: parseInt(item, 10) } as Button;
    }
  });

  return result;
}

function stringifySequence(buttons: Button[], value: number): string {
  return `${value}: ${buttons
    .map((b) => {
      switch (b.type) {
        case 'append':
          return `[${b.value}]`;
        case 'replace':
          return `[${b.from}->${b.to}]`;
        case 'multiply':
          return `[*${b.value}]`;
        case 'divide':
          return `[/${b.value}]`;
        case 'oct':
          return `[oct]`;
        case 'bksp':
          return `[bksp]`;
      }
    })
    .join('')}`;
}

export const evaluateSequence = (sequence: Button[]): number => {
  let value = 0;

  for (const button of sequence) {
    switch (button.type) {
      case 'append':
        value = value * 10 + button.value;
        break;
      case 'replace':
        const strValue = value.toString();
        const replacedValue = strValue.replace(
          new RegExp(button.from.toString(), 'g'),
          button.to.toString(),
        );
        value = parseInt(replacedValue, 10);
        break;
      case 'multiply':
        value *= button.value;
        break;
      case 'divide':
        value = Math.floor(value / button.value);
        break;
      case 'oct':
        value = parseInt(value.toString(8), 10);
        break;
      case 'bksp':
        value = Math.floor(value / 10);
        break;
    }
  }

  return value;
};

export const findAllSequences = (
  buttons: Button[],
  options: { maxLength?: number; maxDigitsShown?: number },
): Sequence[] => {
  const sequences: Sequence[] = [];

  const frontier: Button[][] = [];
  for (const button of buttons) {
    frontier.push([button]);
  }

  while (frontier.length > 0) {
    const current = frontier.pop()!;

    const value = evaluateSequence(current);
    if (options.maxDigitsShown) {
      if (value.toString().length > options.maxDigitsShown) {
        continue;
      }

      if (value === 0) {
        continue;
      }

      if (sequences.some((s) => s.value === value)) {
        continue;
      }
    }

    sequences.push({
      buttons: current,
      value,
      debugValue: stringifySequence(current, value),
    });

    if (options.maxLength) {
      if (current.length >= options.maxLength) {
        continue;
      }
    }

    buttons.forEach((button) => {
      const nextState = [...current, button];
      frontier.push(nextState);
    });
  }

  return sequences;
};

export function part1(input: string) {
  const buttons = parse(input);

  const sequences: Sequence[] = findAllSequences(buttons, { maxLength: 3 });

  return sum(uniq(sequences.map((s) => s.value)));
}

export function part2(input: string): number {
  const buttons = parse(input);

  const sequences: Sequence[] = findAllSequences(buttons, { maxDigitsShown: 4 });

  return sum(uniq(sequences.map((s) => s.value)));
}
