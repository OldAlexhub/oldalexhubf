import { pilots } from './pilots.ts'
import { industries, services, slug } from './content.ts'
export const pages: Record<string, string[]> = {
  about: [
    'Old Alex Hub, LLC',
    'Your Operations. Our Technology. Your Ownership.',
    'Based in Orlando, Florida, we help organizations work out why a process costs too much, takes too long or produces unreliable answers.',
    'Bring a real example',
    'An invoice that slipped through, a schedule that keeps changing or two reports that disagree can tell us more than a feature list. We start by following that example through your organization.',
    'Choose a sustainable fix',
    'Sometimes a policy change, staff training or an existing product solves the problem. When a custom system makes sense, we plan for handover from day one.',
  ],
  solutions: [
    'Our solutions',
    'Start with the work that gets stuck.',
    'Explore the operational problems each service addresses, who it helps and what you could measure.',
  ],
  industries: [
    'Industries',
    'How would this work in your industry?',
    'We work across industries. These examples illustrate possible engagements and do not represent client results.',
  ],
  process: [
    'Our process',
    'Four phases. A decision at each step.',
    'Start with a free consultation. Decide whether to commission research and whether to proceed with implementation separately.',
  ],
  ownership: [
    'Ownership',
    'Built for You. Owned by You.',
    'Choose who runs the infrastructure. You can decline ongoing maintenance on a client-hosted installation.',
    'What you receive',
    'After agreed payment, bespoke deliverables transfer as agreed. The handover includes custom source code, repository and administrative access, documentation, database schema, deployment instructions and data export capabilities.',
    'Rights and ongoing services',
    'OAH retains applicable pre-existing frameworks. Third-party licenses still apply. Your agreement sets out the rights you need to operate the system and transition to another provider. Hosting and maintenance are separate services with disclosed infrastructure limits. Additional development is quoted separately.',
  ],
  pricing: [
    'Pricing',
    'Understand the cost before committing.',
    'Start with a free 60-minute conversation. We agree on the scope and price of research before work begins.',
    'Research and implementation',
    'Research pricing reflects the size of the operation, access to data and the questions to answer. The proposal is included. Keep the findings whether you build with us or take another path. An agreed credit may apply to implementation.',
    'Compare the full cost',
    'Consider migration, training, hosting, maintenance and future development alongside licensing. We charge no mandatory OAH per-user license. Recurring prices change under agreed terms, with no automatic increase solely because your organization grows.',
  ],
  'case-studies': [
    'Case studies',
    'What would count as a result?',
    'We publish verified client work only with approval. No verified case studies are currently available.',
    'Illustration · Invoice reconciliation',
    'An accounts team could match invoice lines to approved orders and review exceptions. To test the change, compare handling time, missed discrepancies and duplicate payments across similar invoice batches.',
    'Illustration · Shift planning',
    'A scheduler could test a revised roster on a past week. Compare overtime and coverage gaps with the original plan while respecting the same staffing rules.',
  ],
  insights: [
    'Insights',
    'Notes for operations leaders',
    'Practical ways to evaluate problems before you invest in software.',
    'Measure waiting separately from work',
    'Choose a recent order. Record when each team received it, began work and passed it on. A long queue followed by a short task suggests a change in routing or approval authority may help more than a faster screen.',
    'Test the renewal decision',
    'List the features your teams used last month. Identify dependencies like data exports and audit records. Price only alternatives that meet those needs, and include the cost of running both systems during migration.',
  ],
  contact: [
    'Contact',
    'Tell us what happened last time.',
    'Reach Old Alex Hub, LLC in Orlando, Florida through our discovery form. We use your preferred contact method to arrange a conversation.',
    'What to bring',
    'Describe a frustrating task, who it affects and what a better outcome looks like. No technical requirements are needed. Leave out passwords, private customer records and sensitive personal information.',
  ],
  privacy: [
    'Privacy',
    'How we handle your information',
    'We collect the company, contact and workflow details you provide to assess your request, communicate with you and deliver services.',
    'Forms and sessions',
    'The calculator runs in your browser. PDF generation sends your inputs to our server. Saving a discovery draft stores it in this browser until you clear or submit it. Private workspaces use a session cookie and record security and business events.',
    'Access and questions',
    'Authorized staff and service providers use information to operate these services. Please avoid submitting sensitive records. Use the contact form to request access, correction or deletion. We may need to verify your identity and retain records for contractual or accounting purposes.',
  ],
  terms: [
    'Terms',
    'Using this website',
    'Examples and calculations are illustrative. A submitted inquiry does not establish an engagement or a binding quotation.',
    'Project agreements',
    'Signed project terms govern fees, scope, ownership, licensing, support, warranty and handover. A portal response records a decision. It does not replace any required signature process.',
    'Authorized access',
    'Use only the account and organization records assigned to you. Keep credentials private and report unexpected access through the contact form.',
  ],
}
for (const [id, name, issue, who, how, outputs, outcome] of services)
  pages['solutions/' + id] = [
    'Solutions',
    name,
    issue,
    'Who this affects',
    who + '.',
    'How we approach it',
    how,
    'Potential deliverables',
    outputs + '.',
    'Illustrative example and measures',
    outcome,
  ]
for (const [name, issue, solution] of industries) {
  const [, pilot, , safeguard, inputs] = pilots[name]
  pages['industries/' + slug(name)] = [
    'Industries',
    name,
    issue + '. ' + solution,
    'A pilot to try',
    pilot,
    'Records to use',
    inputs,
    'What to protect',
    safeguard,
  ]
}
