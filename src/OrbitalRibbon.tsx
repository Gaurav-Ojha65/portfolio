import { forwardRef, useImperativeHandle, useRef } from 'react'
import {
  Binary,
  BrainCircuit,
  Cloud,
  GitFork,
  Layers3,
  ScanEye,
} from 'lucide-react'

// Project the two rims of a tilted cylinder through a perspective camera.
// The rear and front halves are painted on opposite sides of the portrait.
const domains = [
  {
    label: ['Machine Learning', '& NLP'],
    skill: 'NLP',
    project: 'CivicResolve AI',
    Icon: BrainCircuit,
  },
  {
    label: ['Computer', 'Vision'],
    skill: 'OpenCV',
    project: 'ASL Gesture Studio',
    Icon: ScanEye,
  },
  {
    label: ['Backend', 'Engineering'],
    skill: 'Spring Boot',
    project: 'CivicResolve AI',
    Icon: Layers3,
  },
  {
    label: ['Cloud', 'Infrastructure'],
    skill: 'AWS',
    project: 'Three-tier AWS',
    Icon: Cloud,
  },
  {
    label: ['System', 'Architecture'],
    skill: 'FastAPI',
    project: 'Mortgage AI and related systems',
    Icon: GitFork,
  },
  {
    label: ['Data Structures', '& Algorithms'],
    skill: 'Algorithms',
    project: 'Deadlock Toolkit',
    Icon: Binary,
  },
]
const cuts = [-1.565, -0.775, -0.365, -0.012, 0.34, 0.765, 1.565]
type Camera = { yaw: number; elevation: number }
const initial: Camera = { yaw: 0, elevation: 0 }
function point(a: number, v: number, c: Camera) {
  const x = Math.sin(a + c.yaw),
    z = Math.cos(a + c.yaw)
  const p = 1 / (1 - 0.068 * z)
  return [
    500 + 471 * x * p,
    252 + (z * (112 + c.elevation) - x * 151 + v * (39 + 8 * z)) * p,
  ]
}
function boundary(start: number, end: number, c: Camera) {
  const pts: number[][] = []
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 32; i++)
      pts.push(
        point(
          start + ((end - start) * (side === -1 ? i : 32 - i)) / 32,
          side,
          c,
        ),
      )
  }
  return (
    'M' + pts.map((p) => p.map((n) => n.toFixed(2)).join(' ')).join('L') + 'Z'
  )
}
function rim(c: Camera) {
  const points = Array.from({ length: 81 }, (_, i) =>
    point(cuts[0] + ((cuts[6] - cuts[0]) * i) / 80, 1, c),
  )
  return 'M' + points.map((p) => p.map((n) => n.toFixed(2)).join(' ')).join('L')
}
function lettering(i: number, c: Camera) {
  // Place titles at the projected midpoint, including on the foreshortened end panels.
  const a = Math.asin((Math.sin(cuts[i]) + Math.sin(cuts[i + 1])) * 0.5)
  const [x, y] = point(a, 0, c)
  const p = point(a + 0.002, 0, c)
  const deg = Math.max(
    -27,
    Math.min(6, (Math.atan2(p[1] - y, p[0] - x) * 180) / Math.PI),
  )
  return 'translate(' + x + ' ' + y + ') rotate(' + deg * 0.52 + ')'
}
export type OrbitHandle = { draw: (yaw: number, elevation: number) => void }
type Props = { rear?: boolean; onSkill: (skill: string) => void }
export const OrbitalRibbon = forwardRef<OrbitHandle, Props>(
  function OrbitalRibbon({ rear = false, onSkill }, ref) {
    const root = useRef<SVGSVGElement>(null)
    const last = useRef('')
    useImperativeHandle(
      ref,
      () => ({
        draw(yaw, elevation) {
          const key = yaw.toFixed(3) + '/' + elevation.toFixed(1)
          if (key === last.current || !root.current) return
          last.current = key
          const camera = { yaw, elevation }
          root.current
            .querySelector('.orbit-highlight')
            ?.setAttribute('d', rim(camera))
          if (rear)
            root.current
              .querySelector('path')
              ?.setAttribute(
                'd',
                boundary(cuts[6], Math.PI * 2 + cuts[0], camera),
              )
          else
            root.current
              .querySelectorAll<SVGAElement>('.orbit-domain')
              .forEach((el, i) => {
                el.querySelector('path')!.setAttribute(
                  'd',
                  boundary(cuts[i] + 0.001, cuts[i + 1] - 0.001, camera),
                )
                el.querySelector('g')!.setAttribute(
                  'transform',
                  lettering(i, camera),
                )
              })
        },
      }),
      [rear],
    )
    return (
      <svg
        ref={root}
        className={'orbit-sheet ' + (rear ? 'orbit-back' : 'orbit-front')}
        viewBox="0 0 1000 540"
        preserveAspectRatio="none"
        role={rear ? undefined : 'group'}
        aria-hidden={rear || undefined}
        aria-label={rear ? undefined : 'Engineering domains'}
      >
        {rear ? (
          <path
            d={boundary(cuts[6], Math.PI * 2 + cuts[0], initial)}
            fill="url(#orbit-back-glass)"
            stroke="url(#orbit-metal)"
            strokeWidth="1.6"
          />
        ) : (
          <>
            <defs>
              <linearGradient
                id="orbit-glass"
                x1=".15"
                y1="0"
                x2=".5"
                y2="1"
                gradientUnits="objectBoundingBox"
              >
                <stop stopColor="#a8794a" stopOpacity=".78" />
                <stop offset=".08" stopColor="#534637" stopOpacity=".91" />
                <stop offset=".4" stopColor="#312c29" stopOpacity=".94" />
                <stop offset=".79" stopColor="#292421" stopOpacity=".93" />
                <stop offset=".96" stopColor="#6b4b32" />
                <stop offset="1" stopColor="#eabc81" />
              </linearGradient>
              <linearGradient id="orbit-back-glass" x2=".4" y2="1">
                <stop stopColor="#3d3630" stopOpacity=".32" />
                <stop offset=".7" stopColor="#302a25" stopOpacity=".44" />
                <stop offset="1" stopColor="#b89067" stopOpacity=".47" />
              </linearGradient>
              <linearGradient id="orbit-metal">
                <stop stopColor="#886547" />
                <stop offset=".21" stopColor="#ffe1a9" />
                <stop offset=".57" stopColor="#8e6849" />
                <stop offset="1" stopColor="#f4c893" />
              </linearGradient>
            </defs>
            {domains.map(({ label, skill, project, Icon }, i) => (
              <a
                key={skill}
                className="orbit-domain"
                href="#projects"
                aria-label={label.join(' ') + ' — explore ' + project}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                  e.preventDefault()
                  onSkill(skill)
                }}
              >
                <title>{project}</title>
                <path
                  d={boundary(cuts[i] + 0.001, cuts[i + 1] - 0.001, initial)}
                  fill="url(#orbit-glass)"
                  stroke="url(#orbit-metal)"
                  strokeWidth="1.25"
                />
                <g transform={lettering(i, initial)} pointerEvents="none">
                  <Icon
                    x="-12"
                    y="-30"
                    width="24"
                    height="24"
                    stroke="#f6c186"
                    strokeWidth="1.4"
                  />
                  <text
                    textAnchor="middle"
                    fill="#fff4df"
                    fontSize="14"
                    fontWeight="550"
                  >
                    <tspan x="0" y="10">
                      {label[0]}
                    </tspan>{' '}
                    <tspan x="0" dy="16">
                      {label[1]}
                    </tspan>
                  </text>
                </g>
              </a>
            ))}
            <path
              className="orbit-highlight"
              d={rim(initial)}
              fill="none"
              stroke="url(#orbit-metal)"
              strokeWidth="2.8"
              pointerEvents="none"
            />
          </>
        )}
      </svg>
    )
  },
)
export function MobileDomains({
  onSkill,
}: {
  onSkill: (skill: string) => void
}) {
  return (
    <div
      className="mobile-domains"
      role="group"
      aria-label="Engineering domains"
    >
      {domains.map(({ label, skill, project, Icon }) => (
        <a
          key={skill}
          href="#projects"
          aria-label={label.join(' ') + ' — explore ' + project}
          onClick={(e) => {
            e.preventDefault()
            onSkill(skill)
          }}
        >
          <Icon size={16} aria-hidden="true" />
          <span>{label.join(' ')}</span>
        </a>
      ))}
    </div>
  )
}
