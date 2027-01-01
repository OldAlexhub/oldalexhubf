
import { Link, useNavigate } from 'react-router-dom'
import { ArrowUpRight, GitBranch, CircleCheck, ScanLine, ChartNoAxesCombined } from 'lucide-react'
import { industries, services, slug } from '../lib/content'
import { examples, pilots } from '../lib/pilots'
import './guide.css'

const notes: Record<string, [string, string, string]> = {
  contact: [
    'Sample inquiry',
    'What does a useful first message look like?',
    '“Every Friday, two supervisors spend the morning matching time sheets to invoices. We want to see only the entries that need a decision.”',
  ],
  insights: [
    'Try this today',
    'Where did the day go?',
    'An order arrives at 9 AM. Work starts at 2 PM and ends at 2:15 PM. Cutting the task in half saves under eight minutes. Moving it out of the queue an hour earlier saves sixty.',
  ],
  'case-studies': [
    'Illustrative pilot',
    'What would make us stop?',
    'A faster matching tool that approves more incorrect invoices can cost more than it saves. Agree on the error limit before running the pilot.',
  ],
  ownership: [
    'Handover test',
    'Could another team run it?',
    'Ask a second engineer to deploy a clean copy from the repository, restore a sample backup and export a record using the handover guide.',
  ],
  process: [
    'Example engagement',
    'Why is payroll always late?',
    'Follow a late time sheet through each phase below. See what you would receive and when you can decide to stop.',
  ],
  industries: [
    'Explore by industry',
    'Find a pilot for your team',
    'Each example starts with a real-world task, a way to test a change and a measure to protect while you improve it.',
  ],
  solutions: [
    'Choosing a service',
    'Where does the problem start?',
    'If two reports disagree, trace the data. If both agree but work still sits in a queue, trace the decision. Pick the service closest to that first point of failure.',
  ],
}
export function Guide({
  path,
  heading,
  group,
  description,
}: {
  path: string
  heading: string
  group: string
  description: string
}) {
  const navigate = useNavigate()
  const [kind, id] = path.split('/')
  const industry = industries.find(([name]) => kind === 'industries' && slug(name) === id)
  const service = kind === 'solutions' && services.find(([key]) => key === id)
  const note = industry
    ? [
        'Pilot metric',
        pilots[industry[0]][2],
        'Compare a trial with the current process under similar conditions.',
      ]
    : service
      ? examples[id]
      : notes[path]
  const hasVisual = !!note
  return (
    <div className={'intro ' + (hasVisual ? 'guide' : '')}>
      <section className="wrap">
        <div>
          {industry || service ? (
            <Link className="eyebrow" to={'/' + kind}>
              ← All {group}
            </Link>
          ) : (
            <span className="eyebrow">{group}</span>
          )}
          <h1>{heading}</h1>
          <p>{description}</p>
          {hasVisual && (
            <Link className="link mt-6" to="/start">
              Tell Us Your Problem{' '}
              <ArrowUpRight />
            </Link>
          )}
        </div>
        {(
          note && (
            <div className="brief">
              <small>
                {industry ? <ChartNoAxesCombined /> : service ? <ScanLine /> : <GitBranch />}
                {service ? 'Example · ' : ''}
                {note[0]}
              </small>
              <h2>{note[1]}</h2>
              <p>{note[2]}</p>
              {path === 'industries' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    navigate('/industries/' + new FormData(e.currentTarget).get('sector'))
                  }}
                >
                  <select name="sector" required aria-label="Industry" defaultValue="">
                    <option value="" disabled>
                      Choose an industry
                    </option>
                    {industries.map(([name]) => (
                      <option value={slug(name)} key={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                  <button className="btn primary">View</button>
                </form>
              )}
            </div>
          )
        )}
      </section>
    </div>
  )
}

const questions: Record<string, string[][]> = {
  ownership: [
    [
      'Who handles a failed backup?',
      'With client hosting, your infrastructure team owns recovery. With managed hosting, agree on backup frequency, retention and recovery targets with us before launch.',
    ],
    [
      'How would we switch providers?',
      'Plan a final export, transfer repository access and test the replacement environment before switching traffic. Agree on any migration work and costs in advance.',
    ],
  ],
  about: [
    [
      'When would you change the process?',
      'If every routine request waits for a manager who always approves it, test a clear delegation rule before commissioning software.',
    ],
    [
      'When would you buy an existing product?',
      'If a product handles your hardest exception, exports the records you need and costs less to operate, we would recommend a trial.',
    ],
    [
      'When would you build?',
      'If the team still needs a parallel spreadsheet to run its core workflow, prototype that specific gap and compare the full cost with your alternatives.',
    ],
  ],
  contact: [
    [
      'Who should join the call?',
      'Invite someone who does the work and someone who can explain the business impact. A single recent example is enough to get started.',
    ],
    [
      'Do we need a budget or a specification?',
      'You can start with a rough volume, the time spent on each case and the outcome you want. We discuss the cost of any research before you authorize it.',
    ],
  ],
}
export function Reading({ path, body }: { path: string; body: string[] }) {
  const related = services.find(
    ([id]) =>
      id ===
      pilots[industries.find(([name]) => path === 'industries/' + slug(name))?.[0] || '']?.[0],
  )
  const matches = industries.filter(([name]) => path === 'solutions/' + pilots[name][0])
  const links = related
    ? [[related[1], '/solutions/' + related[0]]]
    : matches.map(([name]) => [name, '/industries/' + slug(name)])
  const items = questions[path]
  return (
    <>
      {body.length > 0 && (
        <div
          className={
            'reading ' +
            (path.startsWith('insights/') || path.startsWith('case-studies/') ? 'longform' : '')
          }
        >
          {body.map((title, i) =>
            i % 2 ? null : (
              <div key={i}>
                <h2>{title}</h2>
                <p className="whitespace-pre-line">{body[i + 1]}</p>
              </div>
            ),
          )}
        </div>
      )}
      {links.length > 0 && (
        <div className="related">
          <span className="eyebrow">{related ? 'Related solution' : 'Industry examples'}</span>
          {links.map(([name, url]) => (
            <Link key={url} to={url}>
              {name} <ArrowUpRight size={18} />
            </Link>
          ))}
        </div>
      )}
      {items && (
        <div className="answers">
          <h2>{path === 'about' ? 'Change the process, buy or build?' : 'Common questions'}</h2>
          <div>
            {items.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      )}
      {path === 'insights' && (
        <div className="related">
          <CircleCheck />
          <Link to="/case-studies">
            See how to evaluate a pilot <ArrowUpRight />
          </Link>
        </div>
      )}
    </>
  )
}
