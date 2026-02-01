import { computeResults } from "../lib/results";

describe("computeResults", () => {
  it("excludes vetoed movies in hard mode", () => {
    const results = computeResults([
      { id: "1", title: "A", votes: 3, vetoes: 0, addedAt: "2024-01-01" },
      { id: "2", title: "B", votes: 5, vetoes: 1, addedAt: "2024-01-02" }
    ]);

    expect(results.winner?.id).toBe("1");
    expect(results.ranked).toHaveLength(1);
  });

  it("falls back to least vetoes when all vetoed", () => {
    const results = computeResults([
      { id: "1", title: "A", votes: 3, vetoes: 2, addedAt: "2024-01-01" },
      { id: "2", title: "B", votes: 5, vetoes: 1, addedAt: "2024-01-02" }
    ]);

    expect(results.winner?.id).toBe("2");
  });

  it("uses soft veto scoring when enabled", () => {
    const results = computeResults(
      [
        { id: "1", title: "A", votes: 3, vetoes: 1, addedAt: "2024-01-01" },
        { id: "2", title: "B", votes: 2, vetoes: 0, addedAt: "2024-01-02" }
      ],
      "soft"
    );

    expect(results.winner?.id).toBe("2");
  });
});
