const K_FACTOR = 30;

export function expectedScore(ratingA: number, ratingB: number): number {
  return 1 / (1 + Math.pow(10, (ratingB - ratingA) / 400));
}

export function marginOfVictoryBonus(scoreA: number, scoreB: number): number {
  const diff = Math.abs(scoreA - scoreB);
  return Math.min(0.5, diff / 20);
}

export function calculateNewRatings(
  ratingA: number,
  ratingB: number,
  aWon: boolean,
  scoreA: number = 1,
  scoreB: number = 0
): { newRatingA: number; newRatingB: number } {
  const expectedA = expectedScore(ratingA, ratingB);
  const expectedB = 1 - expectedA;

  const actualA = aWon ? 1 : 0;
  const actualB = aWon ? 0 : 1;

  const mov = marginOfVictoryBonus(scoreA, scoreB);

  const winnerBonusA = aWon ? K_FACTOR * mov : 0;
  const winnerBonusB = !aWon ? K_FACTOR * mov : 0;

  return {
    newRatingA: ratingA + K_FACTOR * (actualA - expectedA) + winnerBonusA,
    newRatingB: ratingB + K_FACTOR * (actualB - expectedB) + winnerBonusB,
  };
}

export function getCurrentRating(
  playerName: string,
  matches: {
    player_a: string;
    player_b: string;
    rating_a_after: number;
    rating_b_after: number;
  }[],
  initialRating: number = 1000
): number {
  for (let i = matches.length - 1; i >= 0; i--) {
    const m = matches[i];
    if (m.player_a === playerName) return m.rating_a_after;
    if (m.player_b === playerName) return m.rating_b_after;
  }
  return initialRating;
}
