// Central seeded RNG. Spec rule: no scattered random calls in logic.
// Every random draw in the sim must go through this class, so the same
// seed + config + engine version produces the same logical event trace.
export class SeededRng {
  private state: number;
  constructor(seed: number) {
    // mulberry32, seed forced to uint32. Seed 0 is allowed and maps to 0.
    this.state = seed >>> 0;
  }
  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  range(min: number, max: number): number {
    return min + this.next() * (max - min);
  }
  chance(p: number): boolean {
    return this.next() < p;
  }
  pick<T>(items: readonly T[]): T {
    return items[Math.floor(this.next() * items.length)];
  }
}
