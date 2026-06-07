const usdFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function formatUSD(amount: number): string {
  return usdFormatter.format(amount)
}
