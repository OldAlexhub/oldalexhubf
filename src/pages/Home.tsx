import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { Process } from '../components/sections'
import { Challenges, Project, Connect } from '../components/Showcase'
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
      <div className="mast">
        <div className="wrap">
          <div className="mastCopy">
            <span className="eyebrow">Operations &amp; Technology Consulting</span>
            <h1>
              We solve operational
              <br />
              problems with
              <br />
              <em>technology you own.</em>
            </h1>
            <p>
              We help small and midsize companies cut costs and simplify daily work with custom
              software they own and control.
            </p>
            <div className="mastActions">
              <Link className="btn primary" to="/start">
                Tell Us Your Problem <ArrowRight size={18} />
              </Link>
              <Link className="link" to="/work">
                Explore Our Work <ArrowUpRight />
              </Link>
            </div>
          </div>
          <div className="beacon">
            <img src="/beacon.webp" width="1402" height="1122" fetchPriority="high" alt="" />
          </div>
        </div>
      </div>
      <div className="solutionsBand">
        <section className="wrap">
          <span className="eyebrow">Solutions</span>
          <div className="headingPair">
            <h2>What’s slowing you down?</h2>
            <Link className="link" to="/solutions">
              All solutions <ArrowRight />
            </Link>
          </div>
          <Challenges preview />
        </section>
      </div>
      <Project />
      <section className="wrap">
        <span className="eyebrow">How we work</span>
        <div className="headingPair">
          <h2>From first call to handover</h2>
          <Link className="link" to="/process">
            Our process <ArrowRight />
          </Link>
        </div>
        <Process />
      </section>
      <section className="wrap split story">
        <div>
          <span className="eyebrow">What we believe</span>
          <h2>Software ownership should be within reach for every business.</h2>
        </div>
        <div>
          <p>
            We believe in democratizing technology. Small and midsize companies should be able
            to change providers without losing their data or rebuilding the software they rely on.
          </p>
          <Link className="link" to="/about">
            About Old Alex Hub <ArrowRight />
          </Link>
          <Link className="link mt-4" to="/pricing">Explore pricing <ArrowRight/></Link>
        </div>
      </section>
      <Connect />
    </>
  )
}
