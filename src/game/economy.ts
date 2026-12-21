export const ECONOMY_RULES = {
  startingCredits: 800,
  winBonus: 3000,
  lossStreakBonuses: [1900, 2400, 2900] as const,
  killBonus: 200,
  plantDefuseBonus: 300,
  maxCredits: 9000,
  lightArmorCost: 400,
  lightArmorValue: 25,
  heavyArmorCost: 1000,
  heavyArmorValue: 50,
  roundsToWin: 13,
  halfTimeRound: 12,
  buyPhaseSeconds: 30,
  roundSeconds: 100,
  nucleusFuseSeconds: 45,
  plantTimeSeconds: 3.5,
  defuseTimeSeconds: 4.5,
};

export function getLossBonus(lossStreak: number): number {
  const idx = Math.max(0, Math.min(ECONOMY_RULES.lossStreakBonuses.length - 1, lossStreak - 1));
  return ECONOMY_RULES.lossStreakBonuses[idx];
}

export function clampCredits(value: number): number {
  return Math.max(0, Math.min(ECONOMY_RULES.maxCredits, Math.round(value)));
}

export function evaluateMatchWinner(
  allyRounds: number,
  enemyRounds: number,
): 'ally' | 'enemy' | null {
  // Prorrogação no 12x12: vence quem abrir 2 rodadas de vantagem
  if (allyRounds >= ECONOMY_RULES.halfTimeRound && enemyRounds >= ECONOMY_RULES.halfTimeRound) {
    if (allyRounds - enemyRounds >= 2) return 'ally';
    if (enemyRounds - allyRounds >= 2) return 'enemy';
    return null;
  }
  if (allyRounds >= ECONOMY_RULES.roundsToWin) return 'ally';
  if (enemyRounds >= ECONOMY_RULES.roundsToWin) return 'enemy';
  return null;
}

export function shouldSwapSides(completedRounds: number): boolean {
  return completedRounds === ECONOMY_RULES.halfTimeRound;
}

export function getMinimumNextRoundCredits(currentCredits: number, lossStreak: number): number {
  return clampCredits(currentCredits + getLossBonus(lossStreak + 1));
}
