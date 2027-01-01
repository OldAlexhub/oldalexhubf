import Link from 'next/link'
import { ArrowRight, Calculator } from 'lucide-react'
import { Calculator as Comparison } from '../components/calculator'
import { Flow } from '../components/flow'
import { Problems, Process, Industries, Services } from '../components/sections'
import { Button } from '../components/ui/button'
export const metadata = { alternates: { canonical: '/' } }
export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'Old Alex Hub, LLC',
            address: {
              '@type': 'PostalAddress',
              addressLocality: 'Orlando',
              addressRegion: 'FL',
              addressCountry: 'US',
            },
          }),
        }}
      />
      <div className="hero">
        <div className="wrap heroInner">
          <div className="pitch">
            <span className="eyebrow">Operations &amp; Technology Consulting</span>
            <h1>
              Stop Renting
              <br />
              Your Solutions.
              <br />
              <em>Start Owning Them.</em>
            </h1>
            <p>
              We help businesses uncover operational inefficiencies, reduce unnecessary costs, and
              build custom technology they can own.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/start">
                  Tell Us Your Problem <ArrowRight size={19} />
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/calculator">
                  <Calculator size={18} />
                  Calculate Your Potential Savings
                </Link>
              </Button>
            </div>
          </div>
          <Flow />
        </div>
      </div>
      <Problems />
      <div className="dark">
        <section className="wrap">
          <span className="eyebrow">Our process</span>
          <h2>From first conversation to handover</h2>
          <Process />
        </section>
      </div>
      <section className="wrap">
        <span className="eyebrow">Our solutions</span>
        <h2>Where we can help</h2>
        <Services />
      </section>
      <div className="tint">
        <section className="wrap split">
          <div>
            <span className="eyebrow">Ownership</span>
            <h2>Built for You. Owned by You.</h2>
          </div>
          <div>
            <p>
              Run the application on your infrastructure or have us manage it. Your agreed source
              code, documentation and data travel with you.
            </p>
            <Link className="link" href="/ownership">
              Compare hosting options <ArrowRight />
            </Link>
          </div>
        </section>
      </div>
      <section className="wrap">
        <h2>Build or buy?</h2>
        <Comparison compact />
      </section>
      <section className="wrap">
        <span className="eyebrow">Industries</span>
        <h2>Different industries, shared challenges</h2>
        <Industries />
      </section>
      <div className="dark">
        <section className="wrap centered">
          <h2>
            You Know the Problem.
            <br />
            Let&apos;s Find the Solution.
          </h2>
          <Link className="btn primary" href="/start">
            Start a Conversation <ArrowRight />
          </Link>
        </section>
      </div>
    </>
  )
}
