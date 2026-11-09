import { CtaBand, PageHero } from '../components/Blocks.jsx'
import { FAQ } from '../data/content.js'
import './Faq.css'

export default function Faq() {
  return (
    <div className="faq-page">
      <PageHero eyebrow="FAQ" title="Frequently asked questions">
        Have questions about job opportunities or our workforce solutions? Here are some answers to help you get started.
      </PageHero>

      <section className="sec">
        <div className="wrap">
          <div className="faq-wrap">
            {FAQ.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CtaBand title="Still have a question?" text="Our team is happy to help. Send us a message or give us a call." label="Contact Us" />
    </div>
  )
}
