'use client';
import { useState } from 'react';
import { site } from '@/lib/site';
import { IDownload, IGift } from '@/components/Icons';

export default function Donate() {
  const d = site.donate;
  const [missing, setMissing] = useState(false);
  return (
    <div className="donate">
      <div className="donate-card">
        <div className="donate-text">
          <div className="kicker"><IGift size={16} /> Donate</div>
          <h1>{d.title}</h1>
          <p className="muted">{d.message}</p>
          {(d.accountName || d.accountNote) && (
            <div className="acct">
              {d.accountName && <div><span className="muted small">Account name</span><div className="t-title">{d.accountName}</div></div>}
              {d.accountNote && <div className="muted small">{d.accountNote}</div>}
            </div>
          )}
          <ol className="steps small">
            <li>Open your banking or payment app.</li>
            <li>Choose “Scan QR” and point it at the code.</li>
            <li>Enter any amount you like and confirm.</li>
          </ol>
          <p className="muted small">Thank you for supporting independent software. 🧡</p>
        </div>
        <div className="qr-wrap">
          {!missing ? (
            <img src={d.qrImage} alt="Donation QR code" className="qr" onError={() => setMissing(true)} />
          ) : (
            <div className="qr qr-missing">Add your QR image at <code>public{d.qrImage}</code></div>
          )}
          {!missing && <a className="btn ghost" href={d.qrImage} download="sunoplay-donate-qr"><IDownload size={16} /> Save QR image</a>}
        </div>
      </div>
    </div>
  );
}
