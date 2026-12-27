'use client';
import { useState } from 'react';
import { site, pick } from '@/lib/site';
import { useStore, t } from '@/components/Store';
import { IDownload, IGift } from '@/components/Icons';

export default function Donate() {
  const { lang } = useStore();
  const d = site.donate;
  const [missing, setMissing] = useState(false);
  return (
    <div className="donate">
      <div className="donate-card">
        <div className="donate-text">
          <div className="kicker"><IGift size={16} /> {t('donate.kicker')}</div>
          <h1>{pick(d.title, lang)}</h1>
          <p className="muted">{pick(d.message, lang)}</p>
          {(d.accountName || d.accountNote) && (
            <div className="acct">
              {d.accountName && <div><span className="muted small">{t('donate.account')}</span><div className="t-title">{d.accountName}</div></div>}
              {d.accountNote && <div className="muted small">{d.accountNote}</div>}
            </div>
          )}
          <ol className="steps small">
            <li>{t('donate.step1')}</li>
            <li>{t('donate.step2')}</li>
            <li>{t('donate.step3')}</li>
          </ol>
          <img src="/dudu-bubu-thanks.gif" alt="" width={328} height={200} className="thanks-gif" />
          <p className="muted small">{t('donate.thanks')}</p>
        </div>
        <div className="qr-wrap">
          {!missing ? (
            <img src={d.qrImage} alt={t('donate.qrAlt')} className="qr" onError={() => setMissing(true)} />
          ) : (
            <div className="qr qr-missing">{t('donate.missing')} <code>public{d.qrImage}</code></div>
          )}
          {!missing && <a className="btn ghost" href={d.qrImage} download="sunoplay-donate-qr"><IDownload size={16} /> {t('donate.save')}</a>}
        </div>
      </div>
    </div>
  );
}
