export function percentageToAnswer(answer: number, guess: number): number {
  return Math.abs(100 - (guess / answer * 100));
}

const MAXIMUM_COUNTRY_POPULATION = 1.5 * (10 ** 9);

export function getScore({ population, guess }: { population: number; guess: number }): number {
  const absoluteError = Math.abs(guess - population);
  const scaledError = (absoluteError / MAXIMUM_COUNTRY_POPULATION) * 100;
  const inversedScaledError = 1 / (1 + scaledError);

  return Math.round(inversedScaledError * 5000);
}
