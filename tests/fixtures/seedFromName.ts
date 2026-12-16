const MODULUS = 2_147_483_647;
const BASE = 31;

export const seedFromName = (name: string): number =>
  Array.from({ length: name.length }, (_unused, index) => name.charCodeAt(index)).reduce(
    (seed, code) => (seed * BASE + code) % MODULUS,
    0
  );
