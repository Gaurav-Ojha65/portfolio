import assert from 'node:assert/strict'
import { createServer } from 'vite'
import {
  bankerCapacities,
  bankerInitialAllocation,
  bankerMaximum,
  computeRoutingMetrics,
  evaluateNeuralForwardPass,
  knnDefaultSamples,
  knnEvaluateCellFast,
  knnPredict,
  neuralDefaultOutputWeights,
  safetyTrace,
} from '../src/lab/labMath.ts'
import { resolveSiteConfig } from '../src/data/site.ts'
import { PORTFOLIO_BENCHMARKS } from '../src/data/benchmarks.ts'

let getWalkthroughByProjectId, projectWalkthroughs, resolveExplorationFromSearch
const vite = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
})
try {
  ;({
    getWalkthroughByProjectId,
    projectWalkthroughs,
    resolveExplorationFromSearch,
  } = await vite.ssrLoadModule('/src/intelligence/projectIntelligence.ts'))
} finally {
  await vite.close()
}

// 1. Banker's Algorithm safety & deficit math
{
  const safe = safetyTrace(bankerCapacities[0], bankerInitialAllocation)
  assert.deepEqual(safe.sequence, [1, 3, 0, 2, 4], 'Silberschatz P1->P3->P0->P2->P4 sequence')
  assert.deepEqual(safe.finalWork, [10, 5, 7], 'All allocated resources returned on safe finish')
  assert.deepEqual(safe.needMatrix[0], [7, 4, 3], 'P0 Need = Max - Alloc')
  assert.deepEqual(safe.needMatrix[3], [0, 1, 1], 'P3 Need = Max - Alloc')

  const unsafeZeroOneZero = safetyTrace(bankerCapacities[1], bankerInitialAllocation)
  assert.equal(unsafeZeroOneZero.sequence.length, 0, '[0,1,0] cannot run any process')

  const challengeUnsafe = safetyTrace([2, 1, 0], bankerInitialAllocation)
  assert.equal(challengeUnsafe.sequence.length, 0, 'Challenge 01 initial [2,1,0] is unsafe')

  const challengeRecovered = safetyTrace([2, 3, 2], bankerInitialAllocation)
  assert.equal(challengeRecovered.sequence.length, 5, '[2,3,2] finds safe 5/5 sequence')

  for (let p = 0; p < bankerMaximum.length; p++) {
    for (let r = 0; r < 3; r++) {
      assert.ok(
        bankerInitialAllocation[p][r] <= bankerMaximum[p][r],
        `Initial allocation exceeds max at P${p} r${r}`,
      )
    }
  }
}

// 2. k-NN Euclidean classification, ties & zero-allocation canvas parity
{
  const ch2Before = knnPredict(51, 55, knnDefaultSamples, 3)
  assert.equal(ch2Before.winner, 'B')
  assert.equal(ch2Before.aVotes, 1)
  assert.equal(ch2Before.bVotes, 2)

  const ch2After = knnPredict(51, 55, knnDefaultSamples, 5)
  assert.equal(ch2After.winner, 'A')
  assert.equal(ch2After.aVotes, 3)
  assert.equal(ch2After.bVotes, 2)

  // Distance tie-break test: closest sample #1 is Class B at d=1, #2 is Class A at d=2 -> Class B wins even-K tie
  const tieSamples = [
    { x: 10, y: 11, kind: 'B' },
    { x: 10, y: 8, kind: 'A' },
  ]
  const tieSlow = knnPredict(10, 10, tieSamples, 2)
  assert.equal(tieSlow.isTie, true)
  assert.equal(tieSlow.winner, 'B')
  const topDistSq = new Float64Array(2)
  const topIdx = new Int32Array(2)
  const tieFast = knnEvaluateCellFast(10, 10, tieSamples, 2, topDistSq, topIdx)
  assert.equal(tieFast.margin, 0)
  assert.equal(tieFast.winnerIsA, false, 'Fast grid kernel must break ties using #1 nearest sample')

  // Verify exact agreement across a 25x25 grid on default samples
  const dBuf = new Float64Array(5)
  const iBuf = new Int32Array(5)
  for (let gx = 4; gx < 100; gx += 4) {
    for (let gy = 4; gy < 100; gy += 4) {
      const slow = knnPredict(gx, gy, knnDefaultSamples, 5)
      const fast = knnEvaluateCellFast(gx, gy, knnDefaultSamples, 5, dBuf, iBuf)
      assert.equal(fast.winnerIsA, slow.winner === 'A', `Grid mismatch at (${gx},${gy})`)
    }
  }
}

// 3. Multi-AZ Cloud Routing capacity & failover
{
  const ch3Broken = computeRoutingMetrics(100, 60, [true, false])
  assert.equal(ch3Broken.onlineCount, 1)
  assert.equal(ch3Broken.totalCapacity, 60)
  assert.equal(ch3Broken.handled, 60)
  assert.equal(ch3Broken.unserved, 40)
  assert.deepEqual(ch3Broken.traffic, [60, 0])

  const ch3Restored = computeRoutingMetrics(100, 60, [true, true])
  assert.equal(ch3Restored.onlineCount, 2)
  assert.equal(ch3Restored.totalCapacity, 120)
  assert.equal(ch3Restored.unserved, 0)
  assert.deepEqual(ch3Restored.traffic, [50, 50])

  const totalOutage = computeRoutingMetrics(80, 60, [false, false])
  assert.equal(totalOutage.totalCapacity, 0)
  assert.equal(totalOutage.handled, 0)
  assert.equal(totalOutage.unserved, 80)
  assert.equal(totalOutage.utilPct, 100)
}

// 4. Neural forward pass, hidden logits, output contributions & Challenge 04
{
  const ch4Start = evaluateNeuralForwardPass([0, 1, 0], neuralDefaultOutputWeights)
  assert.ok(
    Math.abs(ch4Start.score - 0.305) < 0.002,
    `Expected [0,1,0] start ~0.305, got ${ch4Start.score}`,
  )

  const tunedWeights = [2.4, -0.9, 0.8, 1.1]
  const ch4Solved = evaluateNeuralForwardPass([1, 0, 1], tunedWeights)
  assert.ok(
    Math.abs(ch4Solved.score - 0.799) < 0.002,
    `Expected [1,0,1] H1=2.4 ~0.799, got ${ch4Solved.score}`,
  )
  assert.ok(ch4Solved.score >= 0.76 && ch4Solved.score <= 0.9)
}

// 5. Connected Project Intelligence URL validation, clamping & SEO config
{
  assert.equal(projectWalkthroughs.length, 6)
  for (const wt of projectWalkthroughs) {
    assert.ok(wt.steps.length >= 3 && wt.steps.length <= 6)
    for (const s of wt.steps) {
      assert.match(s.evidenceUrl, /^https:\/\//)
      assert.ok(s.title.length > 0 && s.summary.length > 0)
    }
  }
  assert.equal(resolveExplorationFromSearch('?explore=does-not-exist&step=2'), null)
  const clamped = resolveExplorationFromSearch('?explore=collegefind&step=999')
  assert.deepEqual(clamped, {
    projectId: 'college',
    stepIndex: getWalkthroughByProjectId('college').steps.length - 1,
  })
  const prevCfg = resolveSiteConfig({ SITE_ENV: 'preview' })
  assert.equal(prevCfg.isPreview, true)
  assert.equal(prevCfg.robots, 'noindex, nofollow')
  assert.ok(PORTFOLIO_BENCHMARKS.v4ColdMobileLcp.medianMs < 2500)
}

console.log(
  JSON.stringify({
    unitSuite: 'passed',
    modulesVerified: [
      'Banker safety & deficit matrix',
      'k-NN prediction, ties & fast raster grid parity',
      'Cloud Dual-AZ capacity & failover',
      'Neural forward pass & Challenge 04 bounds',
      'Project walkthroughs & URL param clamping',
    ],
  }),
)
