import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  Clock3,
  Cable,
  LineChart,
  CalendarClock,
  CodeXml,
  Layers,
  Navigation,
} from 'lucide-react'
import { challenges } from '../lib/challenges'
import { services } from '../lib/content'

const icons = [ChartNoAxesCombined, Clock3, Cable, LineChart, CalendarClock, Layers, CodeXml]
export function Challenges({ preview = false }: { preview?: boolean }) {
  const [params] = useSearchParams()
  const goal = challenges.findIndex(([, , key]) => key === params.get('goal'))
  return (
    <div className={preview ? 'problemPreview' : 'problemList'}>
      {challenges.slice(0, preview ? 3 : undefined).map(([name, desc, key, measure], i) => {
        const Icon = icons[i]
        const service = services.find(([id]) => id === key)
        const target = service ? '/solutions/' + key : '/calculator'
        return preview ? (
          <Link key={key} to={'/solutions?goal=' + key}>
            <Icon size={31} strokeWidth={1.5} />
            <h3>{name}</h3>
            <p>{desc}</p>
            <ArrowUpRight className="endArrow" size={20} />
          </Link>
        ) : (
          <details key={key} open={i === Math.max(goal, 0)}>
            <summary>
              <Icon size={25} />
              {name}
            </summary>
            <div>
              <p>
                {desc} {service?.[4]}
              </p>
              <strong>How to measure it</strong>
              <p>{measure}</p>
              <div className="flex gap-6 flex-wrap">
                <Link className="link" to={target}>
                  {service?.[1] || 'Build vs. Buy'} <ArrowRight />
                </Link>
                <Link className="link" to={'/start?problem=' + encodeURIComponent(name)}>
                  Discuss this problem <ArrowUpRight />
                </Link>
              </div>
            </div>
          </details>
        )
      })}
    </div>
  )
}

export function Project({ full = false }: { full?: boolean }) {
  return (
    <div className="dark projectBand">
      <section className="wrap split">
        <div>
          <span className="eyebrow">
            {full ? 'Transportation · Denver, Colorado' : 'Featured work'}
          </span>
          <h2>Trans Voyage Taxi</h2>
          <p>
            Passengers need a clear fare and an easy way to book. Dispatchers need to know who can
            take the next trip. For Trans Voyage Taxi, we built a passenger booking website and
            TaxiOps, a platform for dispatchers and drivers.
          </p>
          {full ? (
            <>
              <p>
                The passenger website covers bookings, airport transfers and fare estimates. TaxiOps
                gives dispatchers a live fleet map and lets drivers record fares and complete trips
                even when they lose signal.
              </p>
              <div className="flex gap-5 flex-wrap">
                <a className="link" href="https://transvoyagetaxi.com/">
                  Passenger website <ArrowUpRight />
                </a>
                <a className="link" href="https://taxi-ops.com/">
                  TaxiOps platform <ArrowUpRight />
                </a>
              </div>
            </>
          ) : (
            <Link className="link" to="/work">
              Explore the project and demos <ArrowRight />
            </Link>
          )}
        </div>
        <figure className="dispatch">
          <figcaption>
            <span>
              <Navigation size={16} /> TaxiOps
            </span>
            Dispatch illustration
          </figcaption>
          <svg
            viewBox="0 0 510 255"
            role="img"
            aria-label="Illustrative route from a downtown pickup to the airport"
          >
            <defs>
              <pattern
                id="streets"
                width="66"
                height="44"
                patternTransform="rotate(-19)"
                patternUnits="userSpaceOnUse"
              >
                <path d="M0 0H66V44H0Z M33 0V44 M0 22H66" stroke="#294769" fill="none" />
              </pattern>
            </defs>
            <rect width="510" height="255" fill="url(#streets)" />
            <path
              d="M130 -5Q146 68 230 46T330 135T508 214"
              stroke="#33597e"
              strokeWidth="9"
              fill="none"
            />
            <path
              d="M86 176l116 -40 15 42 108 -37 9 -46 80 -28"
              stroke="#f6c675"
              strokeWidth="4"
              fill="none"
              strokeLinejoin="round"
            />
            {[
              [86, 176],
              [414, 67],
            ].map(([x, y]) => (
              <g key={x}>
                <circle cx={x} cy={y} r="16" fill="#f6c67533" />
                <circle cx={x} cy={y} r="6" fill="#f6c675" stroke="white" strokeWidth="2" />
              </g>
            ))}
            <g fill="white" fontSize="15" fontWeight="600">
              <text x="42" y="212">
                Downtown
              </text>
              <text x="385" y="38">
                Airport
              </text>
            </g>
            <g transform="translate(267,161) rotate(26)">
              <circle r="20" fill="white" />
              <path d="M0 -12 10 10 0 6 -10 10Z" fill="#1c4e86" />
            </g>
          </svg>
        </figure>
      </section>
    </div>
  )
}

export function Connect() {
  return (
    <div className="invite">
      <section className="wrap">
        <div>
          <span className="eyebrow">Free 60-minute consultation</span>
          <h2>What’s getting in your way?</h2>
        </div>
        <Link className="btn primary" to="/start">
          Tell Us Your Problem <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  )
}
