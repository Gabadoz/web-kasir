export function calculateChange(paid: number, total: number): number {
  return paid - total;
}

export function canCompletePayment(paid: number, total: number): boolean {
  return total > 0 && paid >= total;
}
