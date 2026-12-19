'use client';
import Link from 'next/link';
import { site, pick } from '@/lib/site';
import { useStore, t } from '@/components/Store';

export default function About() {
  const { lang } = useStore();
  return (
    <div className="about">
      <div className="about-hero card-grad">
        <div className="kicker">{t('about.kicker')}</div>
        <h1>{site.name}</h1>
        <p className="lead">{pick(site.tagline, lang)}</p>
      </div>
      <div className="about-body">
        {pick(site.about, lang).map((p, i) => <p key={i}>{p}</p>)}
      </div>
      <h3>{t('about.what')}</h3>
      <div className="feature-grid">
        {pick(site.features, lang).map(([title, d]) => <div key={title} className="card"><h4>{title}</h4><p className="muted small">{d}</p></div>)}
      </div>
      <h3>{t('about.who')}</h3>
      <div className="card maker">
        <div className="maker-av">{site.creator.split(' ').map((w) => w[0]).slice(0, 2).join('')}</div>
        <div>
          <div className="t-title">{site.creator}</div>
          <div className="muted small">{pick(site.creatorRole, lang)}</div>
          <div className="row gap wrap small mt-s">
            {site.contactEmail && <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>}
            {site.website && <a href={site.website} target="_blank" rel="noreferrer">{site.website.replace(/^https?:\/\//, '')}</a>}
          </div>
        </div>
      </div>
      <div className="about-cta card">
        <div><h4>{t('about.enjoy')}</h4><p className="muted small">{t('about.enjoySub')}</p></div>
        <Link href="/donate" className="btn primary">{t('nav.donate')}</Link>
      </div>
    </div>
  );
}
