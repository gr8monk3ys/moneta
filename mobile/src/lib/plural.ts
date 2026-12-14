/** "1 day", "6 days": the count with its noun, singular only for exactly one. */
export function countOf(count: number, noun: string): string {
  return `${count} ${count === 1 ? noun : `${noun}s`}`;
}
