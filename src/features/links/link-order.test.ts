import { describe, expect, it } from "vitest";

import { reorderByDirection } from "@/features/links/link-order";

const rows = [
  { id: "a", version: 1 },
  { id: "b", version: 2 },
  { id: "c", version: 3 },
];

describe("reorderByDirection", () => {
  it("moves a record up or down without mutating the original list", () => {
    expect(reorderByDirection(rows, "b", 2, "up")?.map((row) => row.id)).toEqual([
      "b",
      "a",
      "c",
    ]);
    expect(reorderByDirection(rows, "b", 2, "down")?.map((row) => row.id)).toEqual([
      "a",
      "c",
      "b",
    ]);
    expect(rows.map((row) => row.id)).toEqual(["a", "b", "c"]);
  });

  it("rejects stale versions and impossible moves", () => {
    expect(reorderByDirection(rows, "b", 99, "up")).toBeNull();
    expect(reorderByDirection(rows, "a", 1, "up")).toBeNull();
    expect(reorderByDirection(rows, "c", 3, "down")).toBeNull();
  });
});

