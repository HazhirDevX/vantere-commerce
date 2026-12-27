import { afterEach, test, expect } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import Home from "@/app/(storefront)/page";
import { origin } from "@/config/site";
afterEach(cleanup);
test("presents a single text wordmark and descriptive product image", () => {
  render(<Home />);
  expect(screen.getAllByRole("heading")).toHaveLength(1);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("VANTÈRE");
  expect(screen.getByRole("img").getAttribute("alt")).toContain(
    "perfume bottle",
  );
});
test("announces launch without collecting information", () => {
  render(<Home />);
  expect(screen.getByText("Leave an Invisible Signature.")).toBeTruthy();
  expect(screen.getByText("Coming Soon")).toBeTruthy();
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(screen.getByRole("contentinfo").textContent).toContain("Hazhir Aso");
});
test("pauses hidden animation and cleans up on unmount", () => {
  const { unmount } = render(<Home />);
  Object.defineProperty(document, "hidden", {
    value: true,
    configurable: true,
  });
  document.dispatchEvent(new Event("visibilitychange"));
  expect(document.documentElement.hasAttribute("data-paused")).toBe(true);
  unmount();
  Reflect.deleteProperty(document, "hidden");
  expect(document.documentElement.hasAttribute("data-paused")).toBe(false);
});
test("normalizes configured origins", () => {
  expect(origin("https://example.com/")).toBe("https://example.com");
});
test.each([
  "http://example.com",
  "https://user@example.com",
  "https://example.com/path",
  "invalid",
])("rejects %s", (value) => expect(() => origin(value)).toThrow());
