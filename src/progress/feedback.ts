/** Per-skill progress only. No coins, XP, streaks, badges, or shop. */
export function masteryLabel(correct: number, attempts: number, target = 80): string {
  if (!attempts) return 'Not started';
  const pct = Math.round((correct / attempts) * 100);
  if (pct >= target) return `${pct}% correct, target reached`;
  return `${pct}% correct`;
}
