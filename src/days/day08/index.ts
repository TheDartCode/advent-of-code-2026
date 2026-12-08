import { lines } from '../../utils';

const NEW_SECURITY_PROTOCOL_OFFSET = 100_000_000_000_000;

function parse(input: string, useNewSecurityProtocol: boolean) {
  const [seedLine, startLine, lengthLine] = lines(input);
  const passwordStart = parseInt(startLine.replace('Password start: ', ''), 10);
  return {
    seed: seedLine.replace('Seed: ', ''),
    passwordStart: useNewSecurityProtocol
      ? NEW_SECURITY_PROTOCOL_OFFSET + passwordStart
      : passwordStart,
    passwordLength: parseInt(lengthLine.replace('Password length: ', ''), 10),
  };
}

/** The N characters that iteration N appends: the reverse of phrase[N - 1 .. 2N - 2]. */
function iterationOutput(phrase: string, n: number): string {
  return phrase
    .substring(n - 1, 2 * n - 1)
    .split('')
    .reverse()
    .join('');
}

/** Runs iterations 1, 2, 3, ... until the phrase is at least `minLength` characters long. */
function growPhrase(seed: string, minLength: number): string {
  let phrase = seed;
  for (let n = 1; phrase.length < minLength; n++) {
    phrase += iterationOutput(phrase, n);
  }
  return phrase;
}

export function part1(input: string): string {
  const { seed, passwordStart, passwordLength } = parse(input, false);
  const start = passwordStart - 1; // passwordStart is 1-based
  const end = start + passwordLength;

  return growPhrase(seed, end).substring(start, end);
}

// Iteration N appends N characters: the reverse of phrase[N - 1 .. 2N - 2].
// The password starts around index 10^14, so building the whole phrase is too slow.
//
// Instead, we skip straight to the iteration that writes the password:
// 1. Find the iteration N that writes the password, using only lengths
//    (the length after N iterations is seed.length + 1 + 2 + ... + N).
// 2. Iteration N only reads phrase[N - 1 .. 2N - 2], so build the phrase
//    just far enough to contain those characters. That needs far fewer than N iterations.
// 3. Recreate iteration N's output from those characters and take the password from it.
export function part2(input: string): string {
  const { seed, passwordStart, passwordLength } = parse(input, true);
  const start = passwordStart - 1; // passwordStart is 1-based
  const end = start + passwordLength;

  // Step 1
  let n = 0;
  let lengthAfterN = seed.length;
  while (lengthAfterN < end) {
    n++;
    lengthAfterN += n;
  }
  const iterationStart = lengthAfterN - n; // where iteration N's output begins in the full phrase

  // Step 2
  const phrase = growPhrase(seed, 2 * n - 1);

  // Step 3
  const offset = start - iterationStart;
  return iterationOutput(phrase, n).substring(offset, offset + passwordLength);
}
