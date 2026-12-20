/** Share of purchasing power lost after n years at yearly inflation r (0.08 = 8%). */
export function loss(r: number, n: number): number {
  return 1 - 1 / Math.pow(1 + r, n);
}
