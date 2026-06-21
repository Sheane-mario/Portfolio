export function reorderByDirection<T extends { id: string; version: number }>(
  rows: T[],
  id: string,
  expectedVersion: number,
  direction: "up" | "down",
) {
  const index = rows.findIndex((row) => row.id === id);
  if (index < 0 || rows[index].version !== expectedVersion) return null;

  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= rows.length) return null;

  const reordered = [...rows];
  [reordered[index], reordered[targetIndex]] = [
    reordered[targetIndex],
    reordered[index],
  ];
  return reordered;
}

