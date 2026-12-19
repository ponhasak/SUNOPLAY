import Link from 'next/link';
import { site } from '@/lib/site';

export const metadata = { title: 'About us · SUNOPLAY' };

const FEATURES = site.features;

export default function About() {
  return (
    <div className="about">
      <div className="about-hero card-grad">
        <div className="kicker">About us</div>
        <h1>{site.name}</h1>
        <p className="lead">{site.tagline}</p>
      </div>
      <div className="about-body">
        {site.about.map((p, i) => <p key={i}>{p}</p>)}
      </div>
      <h3>What it does</h3>
      <div className="feature-grid">
        {FEATURES.map(([t, d]) => <div key={t} className="card"><h4>{t}</h4><p className="muted small">{d}</p></div>)}
      </div>
      <h3>Who made it</h3>
      <div className="card maker">
        <div className="maker-av">{site.creator.split(' ').map((w) => w[0]).slice(0, 2).join('')}</div>
        <div>
          <div className="t-title">{site.creator}</div>
          <div className="muted small">{site.creatorRole}</div>
          <div className="row gap wrap small mt-s">
            {site.contactEmail && <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>}
            {site.website && <a href={site.website} target="_blank" rel="noreferrer">{site.website.replace(/^https?:\/\//, '')}</a>}
          </div>
        </div>
      </div>
      <div className="about-cta card">
        <div><h4>Enjoying the music?</h4><p className="muted small">A small donation helps keep new songs coming.</p></div>
        <Link href="/donate" className="btn primary">Donate</Link>
      </div>
    </div>
  );
}
