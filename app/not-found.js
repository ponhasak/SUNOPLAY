import Link from 'next/link';
export default function NotFound() {
  return <div className="empty"><h2>Page not found</h2><p className="muted">This page wandered off.</p><Link href="/" className="btn primary">Back to Feed</Link></div>;
}
