export const solutionStatusLabels = {
  UNSOLVED: "Unsolved",
  IN_PROGRESS: "In progress",
  SOLVED_INDEPENDENTLY: "Solved independently",
  SOLVED_WITH_ASSISTANCE: "Solved with assistance",
  REVIEWED_EXISTING_SOLUTION: "Reviewed an existing solution",
} as const;

export function isSolvedStatus(status: keyof typeof solutionStatusLabels) {
  return [
    "SOLVED_INDEPENDENTLY",
    "SOLVED_WITH_ASSISTANCE",
    "REVIEWED_EXISTING_SOLUTION",
  ].includes(status);
}
