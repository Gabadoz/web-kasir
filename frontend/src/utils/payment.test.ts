import { describe, expect, it } from "vitest";
import { calculateChange, canCompletePayment } from "./payment";

describe("calculateChange", () => {
  it("menghitung kembalian saat uang diterima lebih dari total", () => {
    expect(calculateChange(20_000, 16_500)).toBe(3_500);
  });

  it("menghasilkan nol saat uang pas", () => {
    expect(calculateChange(16_500, 16_500)).toBe(0);
  });

  it("menghasilkan nilai negatif saat uang kurang dari total", () => {
    expect(calculateChange(15_000, 16_500)).toBe(-1_500);
  });
});

describe("canCompletePayment", () => {
  it("membolehkan pembayaran saat uang cukup dan total lebih dari nol", () => {
    expect(canCompletePayment(20_000, 16_500)).toBe(true);
    expect(canCompletePayment(16_500, 16_500)).toBe(true);
  });

  it("menolak pembayaran saat uang kurang dari total", () => {
    expect(canCompletePayment(15_000, 16_500)).toBe(false);
  });

  it("menolak pembayaran saat total masih nol", () => {
    expect(canCompletePayment(20_000, 0)).toBe(false);
  });
});
