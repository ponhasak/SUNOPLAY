'use client';
import Link from 'next/link';
import { useStore, t } from '@/components/Store';
export default function NotFound() {
  useStore();
  return <div className="empty"><h2>{t('notFound.title')}</h2><p className="muted">{t('notFound.text')}</p><Link href="/" className="btn primary">{t('notFound.back')}</Link></div>;
}
