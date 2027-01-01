import { z } from 'zod'
export const pipeline = [
  'New',
  'Contacted',
  'Discovery Scheduled',
  'Discovery Completed',
  'Qualified',
  'Research Proposed',
  'Research Approved',
  'Research In Progress',
  'Proposal Prepared',
  'Proposal Sent',
  'Negotiation',
  'Won',
  'Lost',
  'On Hold',
  'Disqualified',
]
export const steps = [
  'Business information',
  'Operational challenges',
  'Desired outcome',
  'Project readiness',
  'Contact',
]
export const ranges = [
  'Under $1M',
  '$1M to under $5M',
  '$5M to under $20M',
  '$20M to under $100M',
  '$100M to under $500M',
  '$500M or more',
]
export const formFields = [
  {
    company: 'Company name',
    industry: 'Industry',
    employees: 'Number of employees',
    revenue: 'Annual revenue range',
    locations: 'Number of locations',
    website: 'Company website',
    country: 'Country',
    state: 'State or region',
  },
  {
    problem: 'What is going wrong?',
    category: 'Problem category',
    workflow: 'How does it work today?',
    duration: 'How long has this been happening?',
    systems: 'Current systems',
    spend: 'Monthly software expense ($)',
    manual: 'Manual hours per week',
    impact: 'Financial impact',
  },
  {
    outcome: 'What would a better day look like?',
    users: 'Expected users',
    integrations: 'Required integrations',
    automation: 'Automation needs',
    reporting: 'Reporting needs',
    hosting: 'Hosting preference',
    timeline: 'Expected timeline',
  },
  {
    budget: 'Budget range',
    decision: 'Who makes the decision?',
    urgency: 'Project urgency',
    documents: 'Existing documentation',
    additional: 'Anything else?',
  },
  {
    name: 'Full name',
    title: 'Job title',
    email: 'Business email',
    phone: 'Phone',
    method: 'Preferred contact method',
    availability: 'Consultation availability',
  },
] as Record<string, string>[]
export const required = [
  'company',
  'industry',
  'employees',
  'country',
  'locations',
  'problem',
  'outcome',
  'name',
  'email',
  'method',
]
export const numeric = ['employees', 'locations', 'users', 'spend', 'manual']
export const intake = z
  .object({
    ...Object.fromEntries(
      formFields.flatMap((f) =>
        Object.keys(f).map((k) => [
          k,
          z
            .string()
            .trim()
            .min(required.includes(k) ? 1 : 0)
            .max(2500)
            .default(''),
        ]),
      ),
    ),
    email: z.email().max(254).toLowerCase(),
    consent: z.literal(true),
    fax: z.literal('').optional(),
  })
  .superRefine((input: any, ctx) => {
    for (const k of required)
      if (!input[k]) ctx.addIssue({ code: 'custom', message: k + ' is required' })
    for (const k of numeric)
      if (
        (input[k] && !/^\d{1,9}$/.test(input[k])) ||
        (['employees', 'users', 'locations'].includes(k) && input[k] && Number(input[k]) < 1)
      )
        ctx.addIssue({ code: 'custom', message: 'Check ' + k })
    if (input.method === 'Phone' && !input.phone)
      ctx.addIssue({ code: 'custom', message: 'Phone required' })
    if (input.revenue && !ranges.includes(input.revenue))
      ctx.addIssue({ code: 'custom', message: 'Invalid revenue range' })
  })
export const revenueLower = [0, 1e6, 5e6, 20e6, 100e6, 500e6]
export const roles = ['admin', 'staff', 'client'] as const

export const ethics = [
  'Alcohol-related business or services',
  'Gambling or wagering',
  'Adult entertainment',
  'None of the above',
] as const
export const inquiry = z.object({
  eligibility: z.literal('None of the above'),
  name: z.string().trim().min(1).max(100),
  company: z.string().trim().min(1).max(160),
  email: z.email().max(254).toLowerCase(),
  industry: z.string().trim().min(1).max(120),
  employees: z
    .string()
    .trim()
    .regex(/^[1-9]\d{0,8}$/, 'Enter a positive employee count.'),
  problem: z.string().trim().min(1).max(2500),
  phone: z.string().trim().max(45).optional(),
  consent: z.literal(true),
  fax: z.literal('').optional(),
})
