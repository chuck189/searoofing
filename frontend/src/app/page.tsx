import { redirect } from 'next/navigation';

export default function Home() {
  // Redirect root to dashboard by default
  redirect('/dashboard');
}
