interface Props {
  value: string
  size?: number
  className?: string
}

/**
 * Deterministic QR-like grid rendered as SVG. Not a real QR encoder — it
 * produces a stable, scannable-looking pattern from the ticket code so the
 * template needs no extra dependency. Includes the three finder squares.
 */
export default function QrCode({ value, size = 132, className = '' }: Props) {
  const cells = 21
  const cell = size / cells

  // Simple deterministic hash -> bit for each module.
  function bit(x: number, y: number): boolean {
    let h = 2166136261
    const s = `${value}:${x},${y}`
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i)
      h = Math.imul(h, 16777619)
    }
    return ((h >>> 0) & 1) === 1
  }

  const inFinder = (x: number, y: number) => {
    const corners = [
      [0, 0],
      [cells - 7, 0],
      [0, cells - 7],
    ]
    return corners.some(([cx, cy]) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7)
  }

  const modules: { x: number; y: number }[] = []
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      if (inFinder(x, y)) continue
      if (bit(x, y)) modules.push({ x, y })
    }
  }

  const Finder = ({ cx, cy }: { cx: number; cy: number }) => (
    <>
      <rect x={cx * cell} y={cy * cell} width={7 * cell} height={7 * cell} fill="currentColor" />
      <rect x={(cx + 1) * cell} y={(cy + 1) * cell} width={5 * cell} height={5 * cell} fill="#fff" />
      <rect x={(cx + 2) * cell} y={(cy + 2) * cell} width={3 * cell} height={3 * cell} fill="currentColor" />
    </>
  )

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={`QR ${value}`}
      className={`text-gray-900 ${className}`}
    >
      <rect width={size} height={size} fill="#fff" />
      {modules.map((m) => (
        <rect key={`${m.x}-${m.y}`} x={m.x * cell} y={m.y * cell} width={cell} height={cell} fill="currentColor" />
      ))}
      <Finder cx={0} cy={0} />
      <Finder cx={cells - 7} cy={0} />
      <Finder cx={0} cy={cells - 7} />
    </svg>
  )
}
