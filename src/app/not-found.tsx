import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="not-found">
      <h1>That page<br /><em>isn't here.</em></h1>
      <p>The page may have moved, or the address may be incorrect.</p>
      <Link href="/" className="reference-button reference-button-dark"><ArrowLeft size={15} /> Back to the home page</Link>
    </main>
  );
}
