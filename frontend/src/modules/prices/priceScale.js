// Calculations for the price guide. No Vue and no server here, so they are easy to test.

// Where is this price on the line from the lowest to the highest price? 0 is left, 100 is right.
export function positionOf(price, { lowest, highest }) {
  if (highest === lowest) return 50
  const percent = ((price - lowest) / (highest - lowest)) * 100
  return Math.min(Math.max(percent, 0), 100)
}

// One sentence about the price that somebody asks for
export function judge(price, { lowest, average, highest }) {
  if (price === 0) return 'A gift. That goes fast.'
  if (price < lowest) return 'Lower than every sold item. It will go fast.'
  if (price > highest) return 'Higher than every sold item. It may take longer.'
  return price <= average ? 'A good price for the buyer.' : 'Above the average, but other students paid that much.'
}
