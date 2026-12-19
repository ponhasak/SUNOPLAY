import { redirect } from 'next/navigation';

// Top Charts was replaced by New Releases.
export default function Charts() {
  redirect('/new');
}
