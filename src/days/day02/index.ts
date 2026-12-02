import { lines } from "../../utils";

const SEQUENCE = 'roygbv'.split('');

function parse(input: string) {
  return lines(input)[0].split('');
}

export function part1(input: string): number {
  const data = parse(input);
  let travelled = 0;
  let lastIndex = 0;
  for (let i = 0; i < data.length; i++) {
    const nextIndex = SEQUENCE.indexOf(data[i]);
    let diff = (nextIndex - lastIndex);
    if (diff <= 0) {
      diff += SEQUENCE.length
    }
    lastIndex = nextIndex;
    travelled += diff;
  }
  return travelled;
}


const sortAndCalculateDistances = (program: string[], currenctIndex: number = 0): Record<string, number> => {
  let distances = SEQUENCE.reduce((reduction: Record<string, number>, char, index) => {
    reduction[char] = index <= currenctIndex ?  SEQUENCE.length + index - currenctIndex : index - currenctIndex;
    return reduction;
  }, {});

    program.sort((c1, c2) => {
    return distances[c2] - distances[c1];
  });

  return distances;
};

export function part2(input: string): number {
  const data = parse(input);

  let travelled = 0;
  let currenctIndex = 0;
  
  let distances = sortAndCalculateDistances(data, currenctIndex);

  while(data.length) {
    const char = data.splice(0, 1)[0];
    travelled += distances[char];
    
    currenctIndex = SEQUENCE.indexOf(char);
    distances = sortAndCalculateDistances(data, currenctIndex);
  }

  return travelled;
}
