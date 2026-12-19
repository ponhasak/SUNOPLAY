import { redirect } from 'next/navigation';

// Favorites was removed. Old links go to the home page.
export default function Favorites() {
  redirect('/');
}
