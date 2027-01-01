import Intake from './intake'
export const metadata = {
  title: 'Start a conversation',
  description: 'Share an operational challenge with Old Alex Hub for a free initial conversation.',
  alternates: { canonical: '/start' },
}
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ problem?: string }>
}) {
  return <Intake problem={(await searchParams).problem || ''} />
}
