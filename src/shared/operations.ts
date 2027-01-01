import { z } from 'zod'
export const modules: Record<string, Record<string, string>> = {
  Opportunities: { amount: 'USD', stage: 'Open|Won|Lost', close: 'Date' },
  Projects: {
    status: 'Active|Planned|On hold|Completed',
    progress: 'Percent',
    price: 'USD',
    start: 'Date',
    finish: 'Date',
    satisfaction: 'Rating',
    scenario: 'Scenario',
  },
  Milestones: {
    project: 'Projects',
    due: 'Date',
    status: 'Pending|In progress|Complete',
    amount: 'USD',
  },
  Deliverables: { project: 'Projects', status: 'Pending|Approved|Delivered', due: 'Date' },
  Contracts: { status: 'Draft|Active|Closed', value: 'USD', start: 'Date', end: 'Date' },
  'Maintenance Agreements': {
    status: 'Active|Paused|Closed',
    monthly: 'USD',
    included: 'Hours',
    used: 'Hours',
    period: 'Date',
    response: 'Text',
  },
  'Hosting Accounts': {
    status: 'Active|Pending|Closed',
    monthly: 'USD',
    infrastructure: 'USD',
    allowance: 'Text',
    backup: 'Text',
  },
  Invoices: { amount: 'USD', due: 'Date', project: 'Projects' },
  Payments: { invoice: 'Invoices', amount: 'USD', received: 'Date' },
  'Time Entries': { project: 'Projects', hours: 'Hours', cost: 'USD', date: 'Date' },
  Expenses: { project: 'Projects', cost: 'USD', date: 'Date' },
  'Support Tickets': {
    type: 'Support|Enhancement|Data export',
    status: 'Open|In progress|Resolved',
    reply: 'Text',
  },
}
export const visible: Record<string, string[]> = {
  Projects: [
    'status',
    'progress',
    'start',
    'finish',
    'steps',
    'refinement',
    'billing',
    'acceptance',
    'warranty',
    'ownership',
    'updates',
    'meeting',
    'delay',
    'repository',
  ],
  Milestones: ['status', 'amount', 'due', 'project'],
  Deliverables: ['status', 'due'],
  Contracts: ['status', 'value', 'start', 'end'],
  'Maintenance Agreements': ['status', 'monthly', 'included', 'used', 'period', 'response'],
  'Hosting Accounts': ['status', 'monthly', 'allowance', 'backup'],
  Invoices: [
    'amount',
    'due',
    'paid',
    'balance',
    'items',
    'discount',
    'credit',
    'note',
    'taxAmount',
    'projectName',
    'agreement',
  ],
  Payments: ['invoice', 'received', 'gross', 'amount', 'refund', 'reversed', 'disputed'],
  'Support Tickets': [
    'type',
    'status',
    'reply',
    'unreadClient',
    'messages',
    'owner',
    'priority',
    'responded',
    'resolved',
    'workaround',
    'restored',
    'change',
    'project',
    'acknowledged',
  ],
}
export function recordSchema(type: string) {
  const shape: Record<string, z.ZodType> = {
    name: z.string().trim().min(1).max(200),
    description: z.string().max(5000),
    internal: z.string().max(5000),
    shared: z.boolean(),
  }
  for (const [k, v] of Object.entries(modules[type])) {
    const num = z.number().min(0).multipleOf(0.01)
    shape[k] = v.includes('|')
      ? z.enum(v.split('|'))
      : v === 'USD' || v === 'Hours'
        ? num.max(1e9)
        : v === 'Rating'
          ? z.number().int().min(0).max(5)
          : v === 'Percent'
            ? num.max(100)
            : v === 'Date'
              ? z.union([z.iso.date(), z.literal('')])
              : v === 'Text'
                ? z.string().max(2500)
                : z.string().regex(/^[0-9a-f]{24}$/)
    if (v === 'Scenario') shape[k] = shape[k].or(z.literal(''))
  }
  return z.object(shape)
}
