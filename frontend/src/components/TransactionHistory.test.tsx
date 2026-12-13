import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Transaction } from "@web-kasir/shared";
import { TransactionHistory } from "./TransactionHistory";

afterEach(() => {
  cleanup();
});

const sampleTransaction: Transaction = {
  id: "TRX-0003",
  createdAt: new Date(),
  items: [
    {
      productId: 1,
      name: "Kopi Hitam",
      price: 15_000,
      quantity: 1,
      subtotal: 15_000,
    },
  ],
  subtotal: 15_000,
  tax: 1_500,
  total: 16_500,
  paid: 20_000,
  change: 3_500,
};

describe("TransactionHistory", () => {
  it("menampilkan status loading saat riwayat dimuat", () => {
    render(
      <TransactionHistory
        transactions={[]}
        isLoading
        error={null}
        onViewReceipt={vi.fn()}
      />,
    );

    expect(screen.getByText("Memuat riwayat…")).toBeTruthy();
    expect(screen.queryByText("Belum ada transaksi hari ini")).toBeNull();
  });

  it("menampilkan pesan error saat riwayat gagal dimuat", () => {
    render(
      <TransactionHistory
        transactions={[]}
        isLoading={false}
        error="Gagal mengambil transaksi"
        onViewReceipt={vi.fn()}
      />,
    );

    expect(screen.getByText("Gagal mengambil transaksi")).toBeTruthy();
    expect(screen.queryByText("Belum ada transaksi hari ini")).toBeNull();
  });

  it("menyebutkan hari ini pada empty state filter default", () => {
    render(
      <TransactionHistory
        transactions={[]}
        isLoading={false}
        error={null}
        onViewReceipt={vi.fn()}
      />,
    );

    expect(screen.getByText("Belum ada transaksi hari ini")).toBeTruthy();
  });

  it("menampilkan kata kunci saat pencarian tidak menemukan transaksi", () => {
    render(
      <TransactionHistory
        transactions={[sampleTransaction]}
        isLoading={false}
        error={null}
        onViewReceipt={vi.fn()}
      />,
    );

    fireEvent.change(screen.getByLabelText("Cari transaksi"), {
      target: { value: "TRX-9999" },
    });

    expect(
      screen.getByText("Tidak ada transaksi untuk “TRX-9999”"),
    ).toBeTruthy();
  });

  it("menampilkan transaksi dan memanggil onViewReceipt saat struk diklik", () => {
    const onViewReceipt = vi.fn();
    render(
      <TransactionHistory
        transactions={[sampleTransaction]}
        isLoading={false}
        error={null}
        onViewReceipt={onViewReceipt}
      />,
    );

    expect(screen.getByText("TRX-0003")).toBeTruthy();
    fireEvent.click(screen.getByText("Struk"));
    expect(onViewReceipt).toHaveBeenCalledWith(sampleTransaction);
  });
});
