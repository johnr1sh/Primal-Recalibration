import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
export default function NotFound(){
 return <main className="not-found"><span className="eyebrow">404 / PAGE NOT FOUND</span><h1>This path doesn’t<br/><em>lead anywhere.</em></h1><p>The page may have moved, or the address may be incorrect.</p><Link href="/" className="button button-dark"><ArrowLeft size={15}/> Back to the home page</Link></main>;
}
