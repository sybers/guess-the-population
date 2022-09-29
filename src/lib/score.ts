export function percentageToAnswer(answer: number, guess: number): number {
  return Math.abs(100 - (guess / answer * 100));
}

export function calculateScore(answer: number, guess: number): number {
  const percentage = percentageToAnswer(answer, guess);

  return percentage > 50 ? 0 : 1;
}
