import { type Catalog, type Estimate, cost, term } from '../lib/estimate'
import { Link } from 'react-router-dom'
export function Phases({ p, r }: { p: Catalog; r: Estimate }) {
  return (
    <div className="phaseSteps">
      <details>
        <summary>
          01 · Introduction &amp; discovery <b>$0</b>
        </summary>
        <p>
          In {p.consultation} minutes we review your business, the problem and current tools, check
          feasibility, and recommend next steps. No payment, obligation or development commitment.
        </p>
      </details>
      <details open>
        <summary>
          02 · Research &amp; analysis <b>From {cost(r.research)}</b>
        </summary>
        <p>
          Interviews, workflow and data analysis uncover root causes and financial impact. We assess
          technical feasibility and compare existing products with a custom build. More teams,
          complex requirements or hard-to-access records may increase the fee.
        </p>
        <p>
          Payment timing · {term(p, 'researchDue')} You retain the paid findings even if you stop.
          See the credit calculation below.
        </p>
      </details>
      <details>
        <summary>
          03 · Findings &amp; proposal <b>$0 extra</b>
        </summary>
        <p>
          Paid research includes an executive summary, findings, recommendations, alternatives,
          preliminary architecture, implementation timeline and development estimate. We compare
          hosting and maintenance, expected financial impact, and ownership over three and five
          years.
        </p>
      </details>
    </div>
  )
}
export function ServiceDetails({ r, p }: { r: Estimate; p: Catalog }) {
  return (
    <>
      <details className="priceDisclosure">
        <summary>Compare services and responsibilities</summary>
        <table className="priceTable serviceTable">
          <thead>
            <tr>
              <th>Service</th>
              {r.options.map((o) => (
                <th key={o.name}>{o.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(r.services).map(([name, values]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {values.map((v, i) => (
                  <td key={i} data-label={r.options[i].name}>
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <details className="priceDisclosure">
        <summary>What Else Could Cost Extra?</summary>
        <p>
          Additional work requires your authorization. Direct expenses go to the provider.
          Pass-through expenses are billed through OAH. Any management fee is listed separately.{' '}
          {term(p, 'vendors')}
        </p>
        {r.extras.map((row) => (
          <details key={row.name}>
            <summary>
              {row.name}
              <b>{row.method || 'Price pending'}</b>
            </summary>
            <p>
              Included allowance · {row.allowance || 'Pending review'}
              <br />
              Billing unit · {row.unit || 'Pending review'}
              <br />
              Applies · {row.trigger || 'Scope to confirm'}
              <br />
              Billing · {row.handling === 'Review' ? 'To be confirmed' : row.handling}
              <br />
              Approval · {row.approval}
            </p>
          </details>
        ))}
      </details>
    </>
  )
}
export function Faq({ p, r }: { p: Catalog; r: Estimate }) {
  const rule = (k: string) => term(p, k)
  const groups: Record<string, string[][]> = {
    'Starting a project': [
      [
        'Is the initial consultation free?',
        'Yes. The first ' + p.consultation + ' minutes cost $0 and carry no obligation.',
      ],
      [
        'How does company size affect my price?',
        'We look at employees, expected users, locations and optional revenue. Development prices change gradually between sizes. Research and service rates follow the nearest size.',
      ],
      [
        'What if I do not know my revenue?',
        'Leave it blank. We distribute its weight proportionally among the measures you provide. Two measures are enough.',
      ],
      [
        'How is development estimated?',
        'Shared features count once. We adjust the baseline for company size and check that the first release fits its budget. We verify the scope before quoting.',
      ],
      [
        'What does research cover?',
        'Interviews, process and data analysis, financial impact, technical feasibility, alternatives and a build-versus-buy comparison.',
      ],
      [
        'Is there a separate proposal charge?',
        'No. The proposal and recommendations are included in paid research.',
      ],
      [
        'What if I decline development?',
        'Keep the paid research and proposal. You can use them with another provider.',
      ],
      [
        'Can I credit research toward implementation?',
        'Up to ' +
          p.creditPercent +
          '% of verified payment, once per eligible engagement. ' +
          rule('credit'),
      ],
      [
        'When does the credit expire?',
        p.creditDays + ' days from research payment, subject to your agreement.',
      ],
      ['When is my first payment due?', rule('researchDue')],
      [
        'When are later payments due?',
        'Project initiation, prototype approval, functional completion and final acceptance trigger the installments. ' +
          rule('milestoneDue'),
      ],
    ],
    'Hosting and support': [
      ['When do monthly charges begin?', rule('billing')],
      [
        'Is monthly maintenance mandatory?',
        'No. Complete Independence leaves maintenance with you.',
      ],
      [
        'Can I host the application myself?',
        'Yes. Choose We maintain for OAH application support or Complete Independence to manage everything yourself.',
      ],
      [
        'Can I decline all recurring OAH services?',
        'Yes. You pay your own operating costs under Complete Independence.',
      ],
      ['Can I switch hosting options later?', rule('switching')],
      [
        'What if my company grows?',
        'Growth does not automatically amend signed agreements. New capacity or scope may require an agreed change.',
      ],
      [
        'Do you charge per user?',
        'No mandatory OAH per-user license applies. More users may require additional capacity.',
      ],
      [
        'What happens above the resource limits?',
        r.services['Usage overages'][2] + '. See What Else Could Cost Extra for usage rates.',
      ],
      [
        'What if I need more engineering hours?',
        'Additional work needs authorization. Hourly rates by option are ' +
          r.services['Additional engineering per hour'].join(' / ') +
          '.',
      ],
      [
        'Do unused hours roll over?',
        r.options
          .slice(1)
          .map((o, i) => o.name + ' · ' + r.services['Unused hours'][i + 1])
          .join('. '),
      ],
      [
        'What does the warranty cover?',
        p.warranty +
          ' days, independent of maintenance. Covered defects are not billed again. ' +
          rule('warranty'),
      ],
      [
        'What counts as a new feature?',
        'Functionality outside the agreed scope, such as a new integration, requires separate approval.',
      ],
      [
        'Are software updates included?',
        'Both supported plans include agreed maintenance, dependency and security updates within their limits. Independent customers manage updates.',
      ],
    ],
    'Ownership and billing': [
      ['Are third-party expenses included?', rule('vendors')],
      ['Are taxes included?', 'These projections exclude taxes. ' + rule('tax')],
      ['What happens if I cancel?', rule('cancellation')],
      ['Are there cancellation fees?', rule('cancellation')],
      ['How much does migration cost?', rule('migration')],
      [
        'Will I lose access after cancellation?',
        'Cancellation does not revoke agreed ownership after payment. Arrange replacement hosting and data export before managed service ends. ' +
          rule('export'),
      ],
      [
        'Who owns the source code?',
        'You own agreed custom deliverables after payment. Pre-existing frameworks and third-party licenses remain subject to their terms.',
      ],
      [
        'Can another developer maintain the application?',
        'Yes. Use the agreed repository, documentation and deployment instructions for handover.',
      ],
      ['Can recurring prices increase?', rule('renewal') + ' ' + rule('adjustments')],
      [
        'Will I receive unexpected invoices?',
        'Additional work needs your approval. Review agreed usage rates, external charges, and taxes before signing.',
      ],
    ],
  }
  return (
    <section className="priceFaq">
      <h2>Financial questions</h2>
      {Object.entries(groups).map(([title, pairs]) => (
        <div key={title}>
          <h3>{title}</h3>
          {pairs.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      ))}
      <Link to="/ownership" className="link">
        Read about software ownership →
      </Link>
    </section>
  )
}
