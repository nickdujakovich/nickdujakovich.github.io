import { cleanup, render, screen } from "@solidjs/testing-library";
import { afterEach, describe, expect, test } from "vitest";
import { Skills } from "./Skills";

afterEach(() => cleanup());

describe("Skills", () => {
  test("renders all 8 groups and all 30 skills", () => {
    render(() => <Skills />);
    const groups = screen.getByTestId("skill-groups");
    expect(groups.querySelectorAll("h3")).toHaveLength(8);
    expect(groups.querySelectorAll("li")).toHaveLength(30);
    expect(groups.textContent).toContain("Tailwind CSS");
    expect(groups.textContent).toContain("Jira");
  });

  test("marks the 4 most-recent daily stack skills", () => {
    render(() => <Skills />);
    const groups = screen.getByTestId("skill-groups");
    const marked = groups.querySelectorAll('[data-recent="true"]');
    expect(marked).toHaveLength(4);
    expect(groups.textContent).toContain("Microsoft Azure");
  });
});
