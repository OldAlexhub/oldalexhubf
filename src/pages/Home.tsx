import { useState, useEffect, lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  MapPin,
  Navigation,
  Clock,
  Check,
  Globe,
  Smartphone,
  Monitor,
  Workflow,
  ChartSpline,
  BrainCircuit,
} from 'lucide-react'
import { api } from '../lib/api'
import './commercial.css'

const Demos = lazy(() => import('./Work').then(({ Demos }) => ({ default: Demos })))
const capabilities = [
  [
    'Websites & Web Applications',
    'Bring customer orders and staff work into the same system.',
    'Business websites, customer and employee portals, administrative dashboards, e-commerce and operational management.',
  ],
  [
    'Mobile Applications',
    'Give field teams the information they need on the road.',
    'Android, iOS and cross-platform apps with GPS, camera integration, offline access and push notifications.',
  ],
  [
    'Desktop Software',
    'Keep work moving when a connection drops.',
    'Windows and macOS applications with local databases, hardware integration, offline processing and centralized synchronization.',
  ],
  [
    'Automation & Integration',
    'Enter a record once and use it across systems.',
    'Workflow and spreadsheet automation, API connections, invoices, document processing and data synchronization.',
  ],
  [
    'Data Science & Intelligence',
    'Plan tomorrow’s staffing using actual demand.',
    'Business intelligence, statistical and financial analysis, prediction, forecasting, scheduling and resource allocation.',
  ],
  [
    'Artificial Intelligence',
    'Find a policy or extract details from paperwork.',
    'Assistants, knowledge retrieval, document extraction, machine learning, anomaly detection, decision support and private AI deployments.',
  ],
]
function Capabilities() {
  return (
    <section className="wrap cap split">
      <div>
        <span className="eyebrow">Capabilities</span>
        <h2>What we build</h2>
        <p>
          A customer books online. A driver receives the trip. A dispatcher sees how the day is
          going.
        </p>
        <Link className="link mt-6" to="/pricing">
          Configure your solution <ArrowRight size={17} />
        </Link>
      </div>
      <div>
        {capabilities.map(([title, example, detail], i) => {
          const Icon = [Globe, Smartphone, Monitor, Workflow, ChartSpline, BrainCircuit][i]
          return (
            <details key={title}>
              <summary>
                <Icon size={21} />
                {title}
              </summary>
              <p>
                {example} {detail}
              </p>
            </details>
          )
        })}
      </div>
    </section>
  )
}
export function Solutions() {
  return (
    <div className="rev">
      <section className="wrap split">
        <div>
          <span className="eyebrow">Solutions</span>
          <h1>One workflow, across devices.</h1>
          <p>
            See what happens when you assign a trip below. Every screen follows the same booking.
          </p>
        </div>
        <Dispatch />
      </section>
      <Capabilities />
      <Finish />
    </div>
  )
}
function Dispatch() {
  const [step, set] = useState(0)
  const status = ['Ready to assign', 'Driver assigned', 'On the way', 'Trip complete'][step]
  const action = ['Assign driver', 'Start trip', 'Finish trip', 'Reset demo'][step]
  return (
    <div className="fleetPreview" aria-label="Interactive dispatch example">
      <div className="console">
        <div className="topline">
          <span>◉ &nbsp; Fleet desk</span>
          <small>ORLANDO &nbsp; / &nbsp; 09:41</small>
        </div>
        <div className="route">
          <svg viewBox="0 0 400 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <pattern
                id="blocks"
                width="46"
                height="28"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(-17)"
              >
                <rect width="42" height="24" rx="4" fill="#dce6eb" />
              </pattern>
            </defs>
            <rect width="400" height="190" fill="url(#blocks)" />
            <path d="M235 -5Q200 60 255 82T315 -5M30 195Q-8 56 82 110T139 189" fill="#a4d6e3" />
            <path
              d="M0 75L155 27L228 136L400 79M319 -20L220 196"
              stroke="white"
              strokeWidth="9"
              fill="none"
            />
            <path
              d="M72 73L165 45L220 128L324 95"
              stroke="#173d70"
              strokeWidth="5"
              strokeLinejoin="round"
              fill="none"
            />
            <circle cx="72" cy="73" r="7" fill="#163b69" stroke="white" strokeWidth="3" />
            <circle cx="324" cy="95" r="8" fill="#cf892d" stroke="white" strokeWidth="3" />
            <circle
              style={{
                transform: [
                  'translate(72px,73px)',
                  'translate(165px,45px)',
                  'translate(220px,128px)',
                  'translate(324px,95px)',
                ][step],
                transition: 'transform .65s ease',
              }}
              r="9"
              fill="#098a79"
              stroke="white"
              strokeWidth="4"
            />
          </svg>
        </div>
        <div className="tripline">
          <small>TRIP 042 &nbsp; / &nbsp; 10:15 AM</small>
          <b>Lake Eola to MCO</b>
          <span aria-live="polite">{status}</span>
        </div>
      </div>
      <div className="handset">
        <Navigation size={22} />
        <small>DRIVER APP</small>
        <b>{step ? 'Trip 042' : 'Available'}</b>
        <span>{step ? status : 'No trips yet'}</span>
        <div />
        <MapPin size={18} />
        <small>{step ? 'Lake Eola' : 'Orlando'}</small>
      </div>
      <div className="officeView">
        <Clock size={16} /> Admin portal{' '}
        <b>{step === 3 ? '1 completed' : step ? '1 assigned' : '1 pending'}</b>
      </div>
      <div className="simActions">
        <button type="button" onClick={() => set((step + 1) % 4)}>
          {action}
          <ArrowRight size={16} />
        </button>
        <small>Interactive demo · Sample data</small>
      </div>
    </div>
  )
}
function Finish() {
  return (
    <section className="dark endcap">
      <div className="wrap">
        <h2>What Would You Like to Build?</h2>
        <Link className="btn" to="/pricing">
          Get My Personalized Estimate <ArrowRight size={17} />
        </Link>
        <Link to="/start">Let’s Talk</Link>
      </div>
    </section>
  )
}
function PromiseBand() {
  const [p, load] = useState<{ preview: boolean; release?: { ceilings: number[] } }>()
  useEffect(() => {
    api('public/pricing')
      .then(load)
      .catch(() => {})
  }, [])
  return (
    <section className="dark promiseBand">
      <div className="wrap">
        <span className="eyebrow">Our promise {p?.preview ? ' · Local preview' : ''}</span>
        <div>
          {(p?.release
            ? [
                '30-day initial release',
                '30 days of refinement',
                'Up to $' +
                  Math.max(...p.release.ceilings).toLocaleString('en-US') +
                  ' per release',
                'Your custom software, yours to own',
              ]
            : [
                'A defined initial release',
                'Included refinement',
                'Agreed project budget',
                'Client ownership',
              ]
          ).map((v) => (
            <strong key={v}>
              <Check size={18} />
              {v}
            </strong>
          ))}
        </div>
        <small>
          For qualifying agreed scope only. Timing starts after approval, payment, access and
          capacity confirmation. Research, new features and ongoing services are separate. Ownership
          transfers after agreed payment. <Link to="/commitments">See conditions</Link>
        </small>
      </div>
    </section>
  )
}
export default function Home() {
  return (
    <div className="rev">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'Old Alex Hub, LLC',
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'Orlando',
              addressRegion: 'FL',
              addressCountry: 'US',
            },
          }),
        }}
      />

      <section className="revHero">
        <div className="wrap split">
          <div>
            <span className="eyebrow">Old Alex Hub · Orlando, FL</span>
            <h1>
              Technology Built Around <em>Your Business.</em>
            </h1>
            <p>
              We solve operational problems through custom software, intelligent automation, and
              technology your business owns.
            </p>
            <div className="flex flex-wrap gap-5 mt-7">
              <Link className="btn primary" to="/pricing">
                Get Your Free Technology Proposal <ArrowRight size={17} />
              </Link>
              <Link className="link" to="/work">
                Explore Our Work
              </Link>
            </div>
          </div>
          <Dispatch />
        </div>
      </section>
      <PromiseBand />
      <Capabilities />
      <section className="how">
        <div className="wrap split">
          <div>
            <span className="eyebrow">From idea to release</span>
            <h2>How it works</h2>
          </div>
          <div>
            {[
              [
                'Introduction & Discovery',
                'Tell us where work slows down. The first conversation is free.',
              ],
              [
                'Research & Analysis',
                'We observe your workflow, measure the cost and compare existing tools.',
              ],
              [
                'Findings & Solution Proposal',
                'Keep a written recommendation and cost comparison, even if you decide to stop.',
              ],
              [
                'Development & Delivery',
                'Review the working software each week, then take ownership with training and documentation.',
              ],
            ].map(([n, d], i) => (
              <details key={n}>
                <summary>
                  0{i + 1} &nbsp; {n}
                </summary>
                <p>{d}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <Suspense fallback={<p className="wrap">Loading demonstrations…</p>}>
        <Demos />
      </Suspense>
      <Finish />
    </div>
  )
}
