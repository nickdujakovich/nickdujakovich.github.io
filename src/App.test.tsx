import { cleanup, render, screen, fireEvent } from "@solidjs/testing-library";
import { afterEach, expect, test } from "vitest";
import App from "./App";

afterEach(cleanup);
test("journey supports keyboard navigation, boundaries and contact", () => {
  render(() => <App />);
  expect(screen.getByRole("heading").textContent).toContain("Dujakovich");
  fireEvent.keyDown(window, { key: "ArrowDown" });
  expect(screen.getByRole("heading").textContent).toContain("dealerships");
  fireEvent.keyDown(window, { key: "End" });
  fireEvent.keyDown(window, { key: "ArrowRight" });
  expect(screen.getByText("Email me").getAttribute("href")).toContain(
    "nikolasdujakovich@gmail.com",
  );
  fireEvent.click(screen.getByLabelText("Restart"));
  expect(
    screen.getByLabelText("Previous chapter").hasAttribute("disabled"),
  ).toBe(true);
});

test("inspect a service and return to the same chapter", () => {
  render(() => <App />);
  fireEvent.click(screen.getByLabelText("AmeriSave"));
  fireEvent.click(screen.getByRole("button", { name: "Explore the system" }));
  fireEvent.click(screen.getByText("04 / Observability"));
  expect(screen.getByText("Trace a slow request")).toBeTruthy();
  fireEvent.keyDown(window, { key: "Escape" });
  expect(screen.queryByText("Trace a slow request")).toBeNull();
  expect(screen.getByRole("heading").textContent).toContain("33,000+");
});
