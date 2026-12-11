export type Resources = [number, number, number]

export const bankerInitialAllocation: readonly Resources[] = [
  [0, 1, 0],
  [2, 0, 0],
  [3, 0, 2],
  [2, 1, 1],
  [0, 0, 2],
]

export const bankerMaximum: readonly Resources[] = [
  [7, 5, 3],
  [3, 2, 2],
  [9, 0, 2],
  [2, 2, 2],
  [4, 3, 3],
]

export const bankerCapacities: readonly Resources[] = [
  [3, 3, 2],
  [0, 1, 0],
]

export function safetyTrace(
  initial: readonly [number, number, number],
  allocMatrix: readonly (readonly [number, number, number])[],
) {
  const needMatrix = bankerMaximum.map((row, i) =>
    row.map((n, j) => n - allocMatrix[i][j]),
  )
  const work = [...initial]
  const sequence: number[] = []
  while (sequence.length < needMatrix.length) {
    const next = needMatrix.findIndex(
      (row, i) => !sequence.includes(i) && row.every((n, j) => n <= work[j]),
    )
    if (next === -1) break
    sequence.push(next)
    allocMatrix[next].forEach((value, j) => {
      work[j] += value
    })
  }
  return { sequence, needMatrix, finalWork: work as Resources }
}

export function computeRoutingMetrics(
  rate: number,
  zoneCap: number,
  zones: readonly [boolean, boolean],
) {
  const onlineCount = zones.filter(Boolean).length
  const totalCapacity = onlineCount * zoneCap
  const handled = Math.min(rate, totalCapacity)
  const unserved = Math.max(0, rate - handled)
  const first = zones[0] ? Math.ceil(handled / Math.max(1, onlineCount)) : 0
  const traffic = [first, handled - first] as const
  const utilPct =
    totalCapacity > 0
      ? Math.min(100, Math.round((handled / totalCapacity) * 100))
      : 100
  return { onlineCount, totalCapacity, handled, unserved, traffic, utilPct }
}

export type Point = { x: number; y: number }
export type Sample = Point & { kind: 'A' | 'B' }

const initialClassA: Point[] = [
  { x: 11, y: 26 },
  { x: 17, y: 42 },
  { x: 23, y: 22 },
  { x: 25, y: 51 },
  { x: 29, y: 35 },
  { x: 36, y: 61 },
  { x: 39, y: 43 },
  { x: 44, y: 22 },
  { x: 49, y: 53 },
  { x: 57, y: 31 },
]

const initialClassB: Point[] = [
  { x: 37, y: 78 },
  { x: 49, y: 69 },
  { x: 55, y: 56 },
  { x: 61, y: 85 },
  { x: 68, y: 63 },
  { x: 70, y: 44 },
  { x: 77, y: 75 },
  { x: 81, y: 54 },
  { x: 86, y: 84 },
  { x: 91, y: 64 },
]

export const knnDefaultSamples: Sample[] = [
  ...initialClassA.map((p) => ({ ...p, kind: 'A' as const })),
  ...initialClassB.map((p) => ({ ...p, kind: 'B' as const })),
]

export const knnCrescentSamples: Sample[] = [
  { x: 18, y: 44, kind: 'A' },
  { x: 24, y: 30, kind: 'A' },
  { x: 34, y: 20, kind: 'A' },
  { x: 46, y: 17, kind: 'A' },
  { x: 58, y: 21, kind: 'A' },
  { x: 66, y: 32, kind: 'A' },
  { x: 70, y: 46, kind: 'A' },
  { x: 28, y: 54, kind: 'A' },
  { x: 36, y: 38, kind: 'A' },
  { x: 50, y: 30, kind: 'A' },
  { x: 34, y: 68, kind: 'B' },
  { x: 42, y: 80, kind: 'B' },
  { x: 54, y: 84, kind: 'B' },
  { x: 67, y: 80, kind: 'B' },
  { x: 76, y: 68, kind: 'B' },
  { x: 82, y: 54, kind: 'B' },
  { x: 80, y: 38, kind: 'B' },
  { x: 52, y: 60, kind: 'B' },
  { x: 60, y: 52, kind: 'B' },
  { x: 64, y: 66, kind: 'B' },
]

export const knnPocketsSamples: Sample[] = [
  { x: 18, y: 20, kind: 'A' },
  { x: 26, y: 30, kind: 'A' },
  { x: 34, y: 18, kind: 'A' },
  { x: 20, y: 38, kind: 'A' },
  { x: 38, y: 36, kind: 'A' },
  { x: 66, y: 64, kind: 'A' },
  { x: 76, y: 74, kind: 'A' },
  { x: 84, y: 62, kind: 'A' },
  { x: 70, y: 84, kind: 'A' },
  { x: 86, y: 82, kind: 'A' },
  { x: 18, y: 66, kind: 'B' },
  { x: 28, y: 78, kind: 'B' },
  { x: 38, y: 68, kind: 'B' },
  { x: 22, y: 86, kind: 'B' },
  { x: 40, y: 82, kind: 'B' },
  { x: 64, y: 22, kind: 'B' },
  { x: 74, y: 34, kind: 'B' },
  { x: 84, y: 20, kind: 'B' },
  { x: 70, y: 14, kind: 'B' },
  { x: 86, y: 40, kind: 'B' },
]

export const knnDatasetPresets = [
  { id: 'default', label: 'Overlapping clusters', data: knnDefaultSamples },
  { id: 'crescent', label: 'Nonlinear crescent', data: knnCrescentSamples },
  { id: 'pockets', label: 'Diagonal pockets', data: knnPocketsSamples },
] as const

export function knnPredict(
  x: number,
  y: number,
  list: readonly Sample[],
  k: number,
) {
  const ranked = list
    .map((s, index) => ({
      ...s,
      index,
      distance: Math.hypot(s.x - x, s.y - y),
    }))
    .sort((a, b) => a.distance - b.distance || a.index - b.index)
  const effectiveK = Math.min(k, ranked.length)
  const nearest = ranked.slice(0, effectiveK)
  const fringe = ranked.slice(effectiveK, Math.min(effectiveK + 2, ranked.length))
  const aVotes = nearest.filter((s) => s.kind === 'A').length
  const bVotes = nearest.length - aVotes
  const isTie = aVotes === bVotes && nearest.length > 0
  const winner: 'A' | 'B' = isTie
    ? (nearest[0]?.kind ?? 'A')
    : aVotes > bVotes
      ? 'A'
      : 'B'
  return { nearest, fringe, aVotes, bVotes, isTie, winner }
}

/**
 * Zero-allocation evaluator for 96x96 decision surface rasterization.
 * Matches knnPredict distance tie-breaking (#1 closest sample) identically.
 */
export function knnEvaluateCellFast(
  x: number,
  y: number,
  list: readonly Sample[],
  k: number,
  topDistSq: Float64Array,
  topIdx: Int32Array,
): { margin: number; winnerIsA: boolean } {
  const effectiveK = Math.min(k, list.length)
  if (effectiveK === 0) return { margin: 0, winnerIsA: true }

  let filled = 0
  for (let i = 0; i < list.length; i++) {
    const dx = list[i].x - x
    const dy = list[i].y - y
    const d2 = dx * dx + dy * dy
    if (filled < effectiveK || d2 < topDistSq[filled - 1]) {
      let pos = filled < effectiveK ? filled++ : effectiveK - 1
      while (pos > 0 && d2 < topDistSq[pos - 1]) {
        topDistSq[pos] = topDistSq[pos - 1]
        topIdx[pos] = topIdx[pos - 1]
        pos--
      }
      topDistSq[pos] = d2
      topIdx[pos] = i
    }
  }

  let aVotes = 0
  for (let j = 0; j < effectiveK; j++) {
    if (list[topIdx[j]].kind === 'A') aVotes++
  }
  const bVotes = effectiveK - aVotes
  const winnerIsA =
    aVotes === bVotes ? list[topIdx[0]].kind === 'A' : aVotes > bVotes
  return {
    margin: (aVotes - bVotes) / effectiveK,
    winnerIsA,
  }
}

export const neuralInputWeights = [
  [1.4, -0.8, 0.5],
  [-0.7, 1.3, 0.8],
  [0.6, 0.9, -1.2],
  [1, -0.6, 1.1],
] as const

export const neuralHiddenBias = -0.5
export const neuralOutBias = -1.3
export const neuralDefaultOutputWeights = [1.6, -0.9, 0.8, 1.1] as const

export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))

export function evaluateNeuralForwardPass(
  signals: readonly number[],
  outWeights: readonly number[],
) {
  const hiddenPre = neuralInputWeights.map((row) =>
    row.reduce((sum, w, i) => sum + (signals[i] ?? 0) * w, neuralHiddenBias),
  )
  const hidden = hiddenPre.map(sigmoid)
  const contributions = hidden.map((h, i) => h * (outWeights[i] ?? 0))
  const outPre = contributions.reduce((sum, c) => sum + c, neuralOutBias)
  const score = sigmoid(outPre)
  return { hiddenPre, hidden, contributions, outPre, score }
}
