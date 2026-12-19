'use client';
import { useStore, t } from './Store';
export default function Welcome() {
  useStore(); // re-render when the language changes
  return (
    <div className="welcome card">
      <h2>{t('welcome.title')}</h2>
      <p className="muted">{t('welcome.text')}</p>
    </div>
  );
}
