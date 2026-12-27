import { expect, test, afterEach, vi } from "vitest";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { BrandLogo, BrandMonogram, BrandWordmark } from "@/components/brand";
import { Button, IconButton, LinkButton } from "@/components/ui";
import {
  Input,
  Checkbox,
  RadioGroup,
  Textarea,
  Select,
} from "@/components/forms";
import { Toast, Alert } from "@/components/feedback";
import { QuantitySelector } from "@/components/storefront/quantity";
import { Price } from "@/components/storefront";
import { types, space, colors } from "@/showcase/reference.json";
afterEach(cleanup);
test("brand labels distinguish functional marks from decoration", () => {
  render(
    <>
      <BrandLogo stacked />
      <BrandMonogram decorative />
      <BrandWordmark label="Maison" tone="ink" />
    </>,
  );
  expect(screen.getAllByRole("img")).toHaveLength(2);
  expect(screen.getByLabelText("Maison").style.mask).toContain("wordmark");
  expect(screen.getByLabelText("VANTÈRE").style.mask).toContain("stacked");
});
test.each(["primary", "outline", "text", "secondary"] as const)(
  "button %s retains action semantics",
  (variant) => {
    const click = vi.fn();
    render(
      <Button variant={variant} onClick={click}>
        Test
      </Button>,
    );
    const b = screen.getByRole("button");
    expect(b.classList.contains(variant)).toBe(true);
    fireEvent.click(b);
    expect(click).toHaveBeenCalledOnce();
  },
);
test("busy and disabled controls block repeat actions", () => {
  const click = vi.fn();
  render(
    <>
      <Button disabled onClick={click}>
        Save
      </Button>
      <Button loading onClick={click}>
        Send
      </Button>
    </>,
  );
  screen.getAllByRole("button").forEach((b) => fireEvent.click(b));
  expect(click).not.toHaveBeenCalled();
  expect(screen.getByText("Send").getAttribute("aria-busy")).toBe("true");
});
test("icon and link expose intent", () => {
  render(
    <>
      <IconButton label="Next">→</IconButton>
      <LinkButton href="#details">Details</LinkButton>
    </>,
  );
  expect(screen.getByRole("button", { name: "Next" })).toBeTruthy();
  expect(screen.getByRole("link").getAttribute("href")).toBe("#details");
});
test("errors and instructions reference the correct field", () => {
  render(
    <Input
      required
      label="Email"
      hint="Personal"
      error="Missing"
      type="email"
    />,
  );
  const field = screen.getByRole("textbox", { name: /Email/ });
  expect(field.getAttribute("aria-invalid")).toBe("true");
  expect(
    field
      .getAttribute("aria-describedby")
      ?.split(" ")
      .map((id) => document.getElementById(id)?.textContent),
  ).toEqual(["Personal", "Missing"]);
});
test("selection fields have accessible names and independent state", () => {
  render(
    <>
      <Checkbox label="Gift" />
      <RadioGroup label="Finish" options={["Gold", "Silver"]} />
      <Textarea label="Message" />
      <Select label="Colour">
        <option>Blue</option>
      </Select>
    </>,
  );
  fireEvent.click(screen.getByLabelText("Gold"));
  fireEvent.click(screen.getByLabelText("Silver"));
  expect(screen.getByLabelText<HTMLInputElement>("Gold").checked).toBe(false);
  for (const label of ["Gift", "Message", "Colour"])
    expect(screen.getByLabelText(label)).toBeTruthy();
});
test("notification urgency is intentional", () => {
  render(
    <>
      <Toast>Saved</Toast>
      <Alert tone="error">Retry</Alert>
    </>,
  );
  expect(screen.getByRole("status").textContent).toBe("Saved");
  expect(screen.getByRole("alert").textContent).toContain("Retry");
});
test("honors quantity bounds", () => {
  const change = vi.fn();
  render(<QuantitySelector max={2} onChange={change} />);
  for (const name of ["Decrease", "Increase", "Increase", "Decrease"])
    fireEvent.click(screen.getByLabelText(name + " quantity"));
  expect(change.mock.calls).toEqual([[2], [1]]);
});
test("previous and current price are differentiated", () => {
  render(<Price amount={30} previous={45} currency="USD" />);
  expect(screen.getByText("$45.00").tagName).toBe("DEL");
  expect(screen.getByText("$30.00").tagName).toBe("BDI");
});
test("specimen data preserves readable type and grid steps", () => {
  expect(
    types.every((t) => Number(t.min) >= 12 && Number(t.max) >= Number(t.min)),
  ).toBe(true);
  expect(space.every((s) => s % 4 === 0)).toBe(true);
  expect(Object.values(colors).every((hex) => /^[A-F0-9]{6}$/.test(hex))).toBe(
    true,
  );
});
