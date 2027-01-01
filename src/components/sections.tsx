import { Link } from 'react-router-dom'
import { useState } from 'react'
import {
  Hand,
  Wallet,
  Unplug,
  Sheet,
  ChartSpline,
  CalendarClock,
  TrendingDown,
  Coins,
  Repeat,
  Boxes,
  Users,
  Monitor,
  ArrowRight,
  ArrowUpRight,
} from 'lucide-react'
import { problems, stages, services, industries, slug } from '../lib/content'
export function Problems() {
  const [active, set] = useState(-1)
  return (
    <section className="wrap centered">
      <span className="eyebrow">Operational challenges</span>
      <h2>What Is Slowing Your Business Down?</h2>
      <div className="tiles">
        {problems.map(([name, ...body], i) => {
          const Icon = [
            Hand,
            Wallet,
            Unplug,
            Sheet,
            ChartSpline,
            CalendarClock,
            TrendingDown,
            Coins,
            Repeat,
            Boxes,
            Users,
            Monitor,
          ][i]
          return (
            <div key={name}>
              <button
                className="row"
                aria-expanded={i === active}
                onClick={() => set(i === active ? -1 : i)}
              >
                <Icon />
                {name}
                <ArrowUpRight size={17} />
              </button>
              {i === active && (
                <article>
                  {body.map((t, j) => (
                    <p key={t}>
                      <strong>{['Symptoms', 'Impact', 'Possible solution', 'Discovery'][j]}</strong>
                      <br />
                      {t}
                    </p>
                  ))}
                  <Link className="link" to={'/start?problem=' + encodeURIComponent(name)}>
                    Discuss this problem <ArrowRight />
                  </Link>
                </article>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
export function Process({ example = false }: { example?: boolean }) {
  const [s, set] = useState(0)
  return (
    <div className="split">
      <div>
        {stages.map(([title], i) => (
          <button key={title} className="row" aria-pressed={s === i} onClick={() => set(i)}>
            <span>0{i + 1}</span>
            {title}
            <ArrowRight />
          </button>
        ))}
      </div>
      <article aria-live="polite">
        <span className="eyebrow">{stages[s][1]}</span>
        <h3>{stages[s][0]}</h3>
        <p>{stages[s][2]}</p>
        <strong>{stages[s][3]}</strong>
        {example && (
          <p className="phaseExample">
            <b>Payroll example</b>
            <br />
            {
              [
                'Trace the last late time sheet from clock-out to payroll cutoff. Decide whether the delay warrants a deeper review.',
                'Compare submission and approval times for two pay periods. Check whether weekend shifts wait longer for sign-off.',
                'Compare a backup approver policy with an automated reminder. Choose a pilot or keep the findings for your team.',
                'Run the selected change alongside the current process. Check missed cutoffs and pay corrections before expanding.',
              ][s]
            }
          </p>
        )}
      </article>
    </div>
  )
}
export function Services() {
  return (
    <div className="tiles">
      {services.map(([k, title, problem], i) => (
        <Link className="panel" key={k} to={'/solutions/' + k}>
          <svg width="90" height="65" viewBox="0 0 90 65" aria-hidden>
            {[0, 1, 2, 3].map((n) => (
              <path
                key={n}
                transform={
                  'translate(' +
                  (n * (i - 3) * 1.4 + 14) +
                  ' ' +
                  (31 - n * 7) +
                  ') rotate(' +
                  i * n * 2 +
                  ' 28 12)'
                }
                d="M0 15 28 0 56 15 28 30Z"
                stroke="#2563eb"
                fill={n === 3 ? '#2563eb' : '#dbeafe'}
                opacity={0.55 + n * 0.15}
              />
            ))}
          </svg>
          <h3>
            {title} <ArrowUpRight />
          </h3>
          <p>{problem}</p>
        </Link>
      ))}
    </div>
  )
}
export function Industries({ detailed = false }: { detailed?: boolean }) {
  return (
    <div className="tiles">
      {industries.map(([name, challenge]) => (
        <Link className="row" to={'/industries/' + slug(name)} key={name} title={challenge}>
          {detailed ? (
            <span>
              {name}
              <small className="block font-normal text-slate-600">{challenge}</small>
            </span>
          ) : (
            name
          )}
          <ArrowUpRight />
        </Link>
      ))}
    </div>
  )
}
export function Ownership() {
  const [choice, set] = useState(2)
  return (
    <>
      <div className="flex flex-wrap gap-3 mb-6">
        {['Complete Independence', 'Client hosted', 'Fully managed'].map((n, i) => (
          <button
            key={n}
            className={'btn ' + (choice === i ? 'primary' : 'outlineBtn')}
            aria-pressed={choice === i}
            onClick={() => set(i)}
          >
            {n}
          </button>
        ))}
      </div>
      <h3>
        {
          [
            'You own it. You manage it.',
            'You own it. You host it. We maintain it.',
            'You own it. We host it. We maintain it.',
          ][choice]
        }
      </h3>
      <table className="ownershipChoice">
        <thead>
          <tr>
            <th>Responsibility</th>
            <th>Independent</th>
            <th>Client hosted</th>
            <th>Fully managed</th>
          </tr>
        </thead>
        <tbody>
          {[
            ['Application and data', 'You', 'You'],
            ['Hosting, database and server management', 'You', 'OAH'],
            ['Monitoring, backups and recovery', 'You', 'OAH'],
            ['Infrastructure scaling, security and deployment', 'You', 'OAH'],
            [
              'Application maintenance, security updates and technical support',
              'Within limits',
              'Within limits',
            ],
          ].map(([n, a, b]) => (
            <tr key={n}>
              <td>{n}</td>
              <td data-label="Independent" className={choice === 0 ? 'selected' : ''}>
                You
              </td>
              <td data-label="Client hosted" className={choice === 1 ? 'selected' : ''}>
                {a}
              </td>
              <td data-label="Fully managed" className={choice === 2 ? 'selected' : ''}>
                {b}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}
