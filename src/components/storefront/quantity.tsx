"use client";
import { useState } from "react";
import { IconButton } from "@/components/ui";
export function QuantitySelector({
  min = 1,
  max,
  onChange,
}: {
  min?: number;
  max: number;
  onChange?: (n: number) => void;
}) {
  const [quantity, set] = useState(min);
  const value = Math.max(min, Math.min(max, quantity));
  function change(n: number) {
    set(n);
    onChange?.(n);
  }
  return (
    <div role="group" aria-label="Quantity" className="row">
      <IconButton
        label="Decrease quantity"
        disabled={value <= min}
        onClick={() => change(value - 1)}
      >
        −
      </IconButton>
      <output>{value}</output>
      <IconButton
        label="Increase quantity"
        disabled={value >= max}
        onClick={() => change(value + 1)}
      >
        +
      </IconButton>
    </div>
  );
}
