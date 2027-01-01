import '@fontsource-variable/inter'
import '@fontsource-variable/manrope'
import '@fontsource-variable/jetbrains-mono'
import './style.css'
import { Frame } from '../components/frame'
export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || 'http://localhost:3000'),
  title: {
    default: 'Old Alex Hub | Operational Consulting & Technology',
    template: '%s | Old Alex Hub',
  },
  description:
    'Operational consulting and custom technology in Orlando, Florida. Diagnose costly bottlenecks and compare process improvements, existing software and building your own.',
}
import { published } from '../lib/publishing'
export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <Frame settings={(await published()).settings.site}>{children}</Frame>
      </body>
    </html>
  )
}
