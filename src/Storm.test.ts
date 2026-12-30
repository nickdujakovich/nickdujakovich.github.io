import { expect, test } from "vitest";
import { intersects } from "./Storm";
test("storm footprint includes edge contacts but excludes zones beyond the circular boundary", () => {
  expect(intersects(0, 0, 20, 20)).toBe(true);
  expect(intersects(0, 0, 83, 20)).toBe(true);
  expect(intersects(0, 0, 84, 20)).toBe(false);
  expect(intersects(0, 0, 80, 80)).toBe(false);
});
