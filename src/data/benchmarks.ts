export type BenchmarkCondition = {
  viewport: string
  cpuThrottle: string
  network: string
  cache: string
  renderer: string
}

export const PORTFOLIO_BENCHMARKS = {
  version: 'Portfolio V4 · release/final-review',
  measuredDate: 'December 2026',
  criticalCssSplit: {
    beforeRawKb: 139.58,
    beforeGzipKb: 28.86,
    afterRawKb: 23.44,
    afterGzipKb: 6.87,
  },
  threeChunkLabel: '565.26 kB raw / 142.42 kB gzip',
  coreTelemetry: {
    drawCalls: 99,
    triangles: 14802,
    note: '99 draw calls · 14,802 triangles verified in Computational Core WebGL overview',
  },
  v4ColdMobileLcp: {
    samplesMs: [2448, 1392, 1408, 1384, 1408] as readonly number[],
    medianMs: 1408,
    worstMs: 2448,
    cls: 0,
    threeFetchedAtY0: false,
    conditions: {
      viewport: '390×844 mobile',
      cpuThrottle: '4× CPU slowdown',
      network: '1.6 Mbps download / 100 ms RTT',
      cache: 'Cold cache disabled',
      renderer: 'Chromium Headless + SwiftShader WebGL',
    } satisfies BenchmarkCondition,
  },
  historicalV3Baseline: {
    branch: 'design/cinematic-laboratory',
    commit: 'a2d0e62',
    samplesMs: [1636, 1664, 1628] as readonly number[],
    medianMs: 1636,
    cls: 0,
    threeFetchedAtY0: false,
  },
  accessibility: {
    axeViolations: 0,
    enginesVerified: ['Chromium', 'Firefox', 'WebKit'] as const,
    viewportMatrix: '320 px to 1920 px (0 horizontal overflow)',
  },
} as const
