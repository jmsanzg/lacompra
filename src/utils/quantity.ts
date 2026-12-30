export const MIN_QUANTITY = 1
export const MAX_QUANTITY = 999

export function clampQuantity(value: number, fallback = 1): number {
  if (!Number.isFinite(value)) return fallback
  return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, Math.round(value)))
}

export function parseQuantityInput(value: string, fallback = 1): number {
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed)
    ? clampQuantity(parsed)
    : clampQuantity(fallback)
}
