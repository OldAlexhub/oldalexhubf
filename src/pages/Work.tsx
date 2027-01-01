import { useState } from 'react'
import { ArrowUpRight, ChartColumn, CalendarClock, ReceiptText, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Project, Connect } from '../components/Showcase'
import { playStore } from '../lib/challenges'
import { usd } from '../shared/comparison'
import './work.css'

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const depots = [
  {
    name: 'East depot',
    jobs: [157, 154, 190, 164, 186, 128, 101],
    late: [7, 11, 25, 12, 18, 11, 3],
  },
  { name: 'West depot', jobs: [125, 130, 109, 156, 150, 99, 89], late: [9, 8, 5, 27, 19, 10, 7] },
]
function Intelligence() {
  const [site, choose] = useState(0)
  const [day, inspect] = useState(2)
  const { jobs, late } = depots[site]
  const total = jobs.reduce((a, b) => a + b)
  const delayed = late.reduce((a, b) => a + b)
  return (
    <>
      <label>
        Location
        <select value={site} onChange={(e) => choose(+e.target.value)}>
          {depots.map((d, i) => (
            <option value={i} key={d.name}>
              {d.name}
            </option>
          ))}
        </select>
      </label>
      <div className="readout">
        <b>{total.toLocaleString('en-US')} orders</b>
        <span>{((1 - delayed / total) * 100).toFixed(1)}% on time</span>
      </div>
      <small>Late orders by day · Select a bar to inspect</small>
      <div className="bars">
        {late.map((n, i) => (
          <button key={i} aria-pressed={day === i} onClick={() => inspect(i)}>
            {n}
            <i style={{ height: n * 4 }} />
            {days[i]}
          </button>
        ))}
      </div>
      <div className="finding" aria-live="polite">
        {days[day]} · {late[day]} of {jobs[day]} orders were late (
        {((100 * late[day]) / jobs[day]).toFixed(1)}%). Meeting a 95% on-time target that day would
        require {Math.max(0, late[day] - Math.floor(jobs[day] * 0.05))} more on-time orders.
      </div>
    </>
  )
}
const demands = [6, 10, 4, 8]
function Schedule() {
  const [staff, set] = useState(24)
  const [optimized, change] = useState(false)
  // Each available agent covers one of four two-hour blocks, up to demand.
  const baseline = demands.map((_, i) => Math.floor(staff / 4) + Number(i < staff % 4))
  const plan = demands.map(() => 0)
  for (let n = 0; n < staff; n++) {
    const gaps = demands.map((d, i) => d - plan[i])
    plan[gaps.indexOf(Math.max(...gaps))]++
  }
  const allocation = optimized ? plan : baseline
  const missing = (v: number[]) => demands.reduce((acc, d, i) => acc + Math.max(0, d - v[i]), 0)
  return (
    <>
      <label>
        Agents available · {staff}
        <input type="range" min={4} max={28} value={staff} onChange={(e) => set(+e.target.value)} />
      </label>
      <div className="planSwitch">
        <button aria-pressed={!optimized} onClick={() => change(false)}>
          Even split
        </button>
        <button aria-pressed={optimized} onClick={() => change(true)}>
          Match demand
        </button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Shift</th>
            <th>Needed</th>
            <th>Assigned</th>
            <th>Short</th>
          </tr>
        </thead>
        <tbody>
          {demands.map((d, i) => (
            <tr key={i}>
              <td>{['8–10 AM', '10 AM–noon', '12–2 PM', '2–4 PM'][i]}</td>
              <td>{d}</td>
              <td>{allocation[i]}</td>
              <td>{Math.max(0, d - allocation[i])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="finding" aria-live="polite">
        {missing(allocation) * 2} uncovered hours. Matching demand saves{' '}
        {(missing(baseline) - missing(plan)) * 2} uncovered hours compared with an even split, with
        the same {staff} agents.
      </div>
    </>
  )
}
const invoices = [
  { id: 421, vendor: 'Aster', billed: 842, order: 842 },
  { id: 422, vendor: 'Coast', billed: 1360, order: 1260 },
  { id: 423, vendor: 'Atlas', billed: 516, order: 516 },
  { id: 424, vendor: 'North', billed: 208, order: null },
  { id: 425, vendor: 'Field', billed: 975, order: 975 },
]
function Reconcile() {
  const [processed, match] = useState(false)
  const [exceptions, filter] = useState(false)
  const flagged = invoices.filter((r) => r.billed !== r.order)
  const saved = invoices.length - flagged.length
  return (
    <>
      <div className="headingPair">
        <button
          className="btn primary"
          onClick={() => {
            match(!processed)
            filter(false)
          }}
        >
          {processed ? 'Reset batch' : 'Match invoices'}
        </button>
        {processed && (
          <label>
            <input
              type="checkbox"
              checked={exceptions}
              onChange={(e) => filter(e.target.checked)}
            />
            Exceptions only
          </label>
        )}
      </div>
      <table>
        <thead>
          <tr>
            <th>Invoice</th>
            <th>Billed</th>
            <th>Order</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          {(exceptions ? flagged : invoices).map((r) => (
            <tr key={r.id}>
              <td>
                {r.vendor} #{r.id}
              </td>
              <td>{usd(r.billed)}</td>
              <td>{r.order ? usd(r.order) : 'Missing'}</td>
              <td>
                {!processed
                  ? 'Queued'
                  : r.order === r.billed
                    ? 'Matched'
                    : r.order
                      ? 'Mismatch'
                      : 'Review'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="finding" aria-live="polite">
        {processed
          ? saved +
            ' exact matches. Review the missing order and the $100 difference. At four minutes per manual check, this batch saves ' +
            saved * 4 +
            ' minutes.'
          : 'Compare each invoice with its purchase order. Only exact matches pass automatically.'}
      </div>
    </>
  )
}
const demos = [
  {
    title: 'Business intelligence',
    icon: ChartColumn,
    question: 'Which days need attention?',
    desc: 'A weekly average can hide a bad day. Compare two depots, then check where late orders put service targets at risk.',
    view: Intelligence,
  },
  {
    title: 'Resource scheduling',
    icon: CalendarClock,
    question: 'Can we cover the rush?',
    desc: 'Each agent can work one two-hour shift. Try different team sizes and assign the next available person to the biggest staffing gap.',
    view: Schedule,
  },
  {
    title: 'Invoice reconciliation',
    icon: ReceiptText,
    question: 'Which invoices need a person?',
    desc: 'Run a batch against purchase orders. See what the system matches and what the accounts team still needs to investigate.',
    view: Reconcile,
  },
]
const apps = [
  ['PaperRescue', 'PDF scanner and text recognition', 'paperrescue'],
  ['Things to Do', 'Day planner', 'thingstodo'],
  ['Innerfolio', 'Journaling and planning', 'innerfolio'],
]
const media = [
  ['After Hours Audio · YouTube', 'https://www.youtube.com/@AfterHoursAudio-c4z'],
  ['The Missing Because · YouTube', 'https://www.youtube.com/@TheMissingBecause-n9u'],
  ['The Missing Because · Facebook', 'https://www.facebook.com/themissingbecause/'],
]
export default function Work() {
  const [active, set] = useState(0)
  const { view: View, desc, question } = demos[active]
  return (
    <div className="workPage">
      <div className="wrap workTitle">
        <span className="eyebrow">Our work</span>
        <h1>Software built around the job.</h1>
        <a className="link mt-5" href="#demos">
          Try the interactive demos ↓
        </a>
      </div>
      <Project full />
      <div className="wrap workNotes">
        {[
          [
            'Before a shift',
            'EnrollMe collects driver documents and signatures. Dispatchers can see the same compliance status before assigning a trip.',
          ],
          [
            'On the road',
            'Drivers accept trips in the mobile app, use digital metering and sync offline trip records when service returns.',
          ],
          [
            'At the dispatch desk',
            'Dispatchers can spot unassigned trips, see hours-of-service warnings and check which pickup areas are busiest.',
          ],
        ].map(([t, d]) => (
          <div key={t}>
            <h3>{t}</h3>
            <p>{d}</p>
          </div>
        ))}
      </div>
      <div className="solutionsBand">
        <section className="wrap" id="demos">
          <span className="eyebrow">Interactive demonstrations</span>
          <h2>Try a business problem</h2>
          <div className="demoGrid">
            <div>
              <div className="demoPick">
                {demos.map(({ title, icon: Icon }, i) => (
                  <button key={title} aria-pressed={active === i} onClick={() => set(i)}>
                    <Icon size={21} />
                    {title}
                    <ArrowRight size={17} />
                  </button>
                ))}
              </div>
              <h3>{question}</h3>
              <p>{desc}</p>
              <Link
                className="link"
                to={'/start?problem=' + encodeURIComponent(demos[active].title)}
              >
                Discuss a similar problem <ArrowRight />
              </Link>
            </div>
            <div className="demoSheet">
              <small>Illustrative project · Synthetic data</small>
              <View />
            </div>
          </div>
        </section>
      </div>
      <section className="wrap split portfolio">
        <div>
          <span className="eyebrow">Mobile apps</span>
          <h2>Published on Google Play</h2>
          {apps.map(([name, desc, id]) => (
            <a
              className="row"
              key={id}
              href={'https://play.google.com/store/apps/details?id=com.oldalexhub.' + id}
            >
              <div>
                {name}
                <small className="block font-normal">{desc}</small>
              </div>
              <ArrowUpRight />
            </a>
          ))}
          <a className="link mt-6" href={playStore}>
            All apps by Old Alex Hub <ArrowUpRight />
          </a>
        </div>
        <div>
          <span className="eyebrow">Elsewhere</span>
          <h2>Media and code</h2>
          {media.map(([n, url]) => (
            <a className="row" key={url} href={url}>
              {n}
              <ArrowUpRight />
            </a>
          ))}
          <a className="link mt-6" href="https://github.com/OldAlexhub">
            Old Alex Hub on GitHub <ArrowUpRight />
          </a>
        </div>
      </section>
      <Connect />
    </div>
  )
}
