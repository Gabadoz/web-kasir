import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PaymentPanel } from "./PaymentPanel";

afterEach(() => {
  cleanup();
});

describe("PaymentPanel", () => {
  it("mengosongkan nominal dan kembalian saat total kembali 0", () => {
    const { rerender } = render(
      <PaymentPanel total={33_000} isProcessing={false} onProcess={vi.fn()} />,
    );
    const input = screen.getByLabelText("Uang diterima") as HTMLInputElement;

    fireEvent.change(input, { target: { value: "50000" } });
    expect(screen.getByText("Kembalian")).toBeTruthy();

    rerender(
      <PaymentPanel total={0} isProcessing={false} onProcess={vi.fn()} />,
    );

    expect(input.value).toBe("");
    expect(screen.queryByText("Kembalian")).toBeNull();
  });
});
