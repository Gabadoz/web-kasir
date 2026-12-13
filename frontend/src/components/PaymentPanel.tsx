import { useState } from "react";
import { formatRupiah } from "@/utils/format";
import { calculateChange, canCompletePayment } from "@/utils/payment";

interface PaymentPanelProps {
    total: number
    isProcessing: boolean
    onProcess: (paid: number) => void | Promise<void>
}

const NOMINALS = [20000, 50000, 100000, 200000]

export function PaymentPanel({ total, onProcess, isProcessing }: PaymentPanelProps) {
    const [digits, setDigits] = useState('')

    const paid = digits === '' ? 0 : Number(digits)

    const [prevTotal, setPrevTotal] = useState(total)
    if (total !== prevTotal) {
        setPrevTotal(total)
        if (total === 0) setDigits('')
    }

    const change = calculateChange(paid, total)
    const canPay = canCompletePayment(paid, total)
    const handleInput = (value: string) => {
        setDigits(value.replace(/\D/g, ''))
    }

  return (
    <div className="mt-4 border-t border-gray-200 pt-4">
      <label htmlFor="cash" className="text-sm font-medium text-gray-700">
        Uang diterima
      </label>

      <div className="relative mt-1">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
          Rp
        </span>
        <input
          id="cash"
          inputMode="numeric"
          value={digits === '' ? '' : Number(digits).toLocaleString('id-ID')}
          onChange={(e) => handleInput(e.target.value)}
          placeholder="0"
          className="w-full rounded-md border border-gray-300 py-2 pl-9 pr-3 text-right font-mono text-lg tabular-nums focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
      </div>

      <div className="mt-2 grid grid-cols-5 gap-1.5">
        <button
          type="button"
          onClick={() => setDigits(String(total))}
          className="rounded border border-gray-200 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          Uang pas
        </button>
        {NOMINALS.map((amount) => (
          <button
            key={amount}
            type="button"
            onClick={() => setDigits(String(amount))}
            className="rounded border border-gray-200 py-1 text-xs font-medium text-gray-600 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {amount / 1000}rb
          </button>
        ))}
      </div>

      {paid > 0 && (
        <div
          className={`mt-3 flex items-center justify-between rounded-md px-3 py-2 text-sm ${
            change >= 0 ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'
          }`}
        >
          <span>{change >= 0 ? 'Kembalian' : 'Kurang'}</span>
          <span className="font-mono tabular-nums">{formatRupiah(Math.abs(change))}</span>
        </div>
      )}

      <button
        type="button"
        onClick={() => onProcess(paid)}
        disabled={!canPay || isProcessing}
        className="mt-3 w-full rounded-md bg-emerald-600 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
      >
        {isProcessing ? 'Memproses…' : 'Proses Pembayaran'}
      </button>
    </div>
  )
}