'use client'
import { useState } from 'react'
import { motion, MotionConfig } from 'motion/react'
import {
  Database,
  ChartNoAxesCombined,
  Cloud,
  Cog,
  CodeXml,
  Workflow,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
const stages = [
  'Operational Problem',
  'Data Collection',
  'Research',
  'Analysis',
  'Technology',
  'Implementation',
  'Measurable Results',
]
const explanations = [
  'Identify a broken handoff.',
  'Connect records from separate tools.',
  'Trace a transaction across teams.',
  'Locate delays and measure their cost.',
  'Unify the workflow in one system.',
  'Roll out the change with users.',
  'Compare performance to the baseline.',
]
const nodes = [
  [90, 136],
  [318, 54],
  [544, 138],
  [541, 353],
  [316, 446],
  [86, 354],
]
const diamond =
  'M302 122Q318 114 334 122L461 189Q480 200 461 211L334 278Q318 286 302 278L175 211Q156 200 175 189Z'
export function Flow() {
  const [step, set] = useState(0)
  function advance(n: number) {
    set((n + 7) % 7)
  }
  return (
    <MotionConfig reducedMotion="user">
      <div className="flow">
        <svg
          viewBox="0 0 636 505"
          aria-label="Interactive workflow from disconnected tools to one system"
        >
          <defs>
            {[
              ['face', '#7dd2ff', '#287aff', '#1240e7'],
              ['rim', '#5fc6ff', '#003bde', '#217aff'],
              ['ice', '#ffffff', '#dceeff', '#a2cdff'],
              ['edge', '#9ccaff', '#498efa', '#b1e3ff'],
              ['tile', '#ffffff', '#ffffff', '#e1eeff'],
            ].map(([key, a, b, c]) => (
              <linearGradient
                key={key}
                id={key}
                x2={key === 'rim' || key === 'edge' ? '1' : '.65'}
                y2={key === 'rim' || key === 'edge' ? '0' : '1'}
              >
                <stop stopColor={a} />
                <stop offset=".55" stopColor={b} />
                <stop offset="1" stopColor={c} />
              </linearGradient>
            ))}
            <filter id="blur" x="-50%" y="-100%" width="200%" height="300%">
              <feGaussianBlur stdDeviation="13" />
            </filter>
            <pattern id="grid" width="84" height="44" patternUnits="userSpaceOnUse">
              <path
                d="M0 0L84 44M84 0L0 44"
                fill="none"
                stroke="#9ac3fe"
                strokeWidth=".8"
                opacity=".46"
              />
            </pattern>
            <pattern id="etch" width="24" height="13" patternUnits="userSpaceOnUse">
              <path
                d="M0 0L24 13M24 0L0 13"
                fill="none"
                stroke="white"
                strokeWidth=".5"
                opacity=".32"
              />
            </pattern>
          </defs>
          <rect x="-450" y="-250" width="1600" height="1050" fill="url(#grid)" className="gridBG" />
          <g stroke="#86b2fc" strokeWidth="1.2" fill="none">
            <path
              d="M-120 54L318 284 756 54M-80 454L318 245 716 454M318 -40V553"
              strokeDasharray="4 5"
            />
            <path d="M-8 243L90 192V136L236 213M400 213L544 138V193L699 274M86 354L224 282M541 353L413 285M318 54L410 103V175M316 446L223 397V336" />
            {[
              [28, 225],
              [606, 226],
              [155, 318],
              [470, 316],
              [410, 104],
              [223, 396],
              [90, 193],
              [544, 193],
              [160, 173],
              [478, 172],
            ].map(([x, y]) => (
              <circle key={x + ',' + y} cx={x} cy={y} r="4.5" fill="#347aff" stroke="white" />
            ))}
          </g>
          <path
            d={diamond}
            transform="translate(0 158)"
            fill="#1265ed"
            filter="url(#blur)"
            opacity=".27"
          />
          {[2, 1, 0].map((i) => (
            <motion.g
              key={i}
              initial={false}
              animate={{ y: i * (step === 6 ? 31 : 62) + (step === 6 ? 32 : 0) }}
              transition={{ type: 'spring', stiffness: 110, damping: 18 }}
            >
              <path
                d={diamond}
                transform="translate(0 17)"
                fill={i ? 'url(#edge)' : 'url(#rim)'}
                stroke="#77b7ff"
              />
              <path
                d="M165.5 200v17Q166 223 175 228L302 295Q318 303 334 295L461 228Q470 223 470.5 217V200Z"
                fill={i ? 'url(#edge)' : 'url(#rim)'}
              />
              <path
                d={diamond}
                transform="translate(0 13)"
                fill="none"
                stroke="#baffff"
                strokeWidth="2"
              />
              <path
                d={diamond}
                fill={i ? 'url(#ice)' : 'url(#face)'}
                stroke="white"
                strokeWidth="2"
              />
              <path d={diamond} fill="url(#etch)" />
              <path
                d={diamond}
                transform="translate(19 12) scale(.94)"
                fill="none"
                stroke="white"
                opacity=".55"
              />
              {i ? (
                <path
                  d={diamond}
                  transform="translate(64 17) scale(.8)"
                  fill="#005aff"
                  filter="url(#blur)"
                  opacity=".7"
                />
              ) : (
                <g transform="matrix(2.55 1.34 -2.55 1.34 311 133)" fill="white">
                  <path d="M0 42 21 2h7L12 42ZM29 7l19 35H36L24 19ZM16 42l7-16 9 16Z" />
                </g>
              )}
            </motion.g>
          ))}
          {nodes.map(([x, y], i) => {
            const Icon = [Workflow, Database, Cloud, ChartNoAxesCombined, CodeXml, Cog][i]
            return (
              <g
                transform={'translate(' + x + ' ' + y + ')'}
                key={i}
                className="node"
                onClick={() => advance(i + 1)}
              >
                <motion.g whileHover={{ y: -6 }} animate={{ y: step === i + 1 ? -5 : 0 }}>
                  <ellipse
                    cy="26"
                    rx="52"
                    ry="19"
                    fill="#4986ef"
                    opacity=".3"
                    filter="url(#blur)"
                  />
                  {[10, 6, 0].map((d) => (
                    <path
                      key={d}
                      transform={'translate(0 ' + d + ')'}
                      d="M-55 -6L-10 -29Q0 -34 10 -29L55 -6Q65 0 55 6L10 30Q0 35 -10 30L-55 6Q-65 0 -55 -6"
                      fill={
                        d === 10
                          ? '#a9cdff'
                          : d
                            ? '#d7eaff'
                            : step === i + 1
                              ? '#2563eb'
                              : 'url(#tile)'
                      }
                      stroke={d === 10 ? '#86b4ff' : '#fff'}
                      strokeWidth="1.5"
                    />
                  ))}
                  <Icon
                    x="-19"
                    y="-23"
                    size={38}
                    color={step === i + 1 ? 'white' : '#1960ec'}
                    strokeWidth={1.85}
                  />
                </motion.g>
              </g>
            )
          })}
        </svg>
        <div className="control">
          <button aria-label="Previous workflow stage" onClick={() => advance(step - 1)}>
            <ChevronLeft size={17} />
          </button>
          <button
            aria-label={
              'Workflow stage ' +
              (step + 1) +
              '. ' +
              stages[step] +
              '. ' +
              explanations[step] +
              ' Next stage'
            }
            onClick={() => advance(step + 1)}
          >
            <span>0{step + 1}</span> {stages[step]}
          </button>
          <button aria-label="Next workflow stage" onClick={() => advance(step + 1)}>
            <ChevronRight size={17} />
          </button>
        </div>
        {step > 0 && <small aria-live="polite">{explanations[step]}</small>}
      </div>
    </MotionConfig>
  )
}
