import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="container-px py-32 text-center">
      <p className="font-display text-6xl text-rose-300 mb-4">404</p>
      <h1 className="font-display text-2xl text-ink mb-3">Page not found</h1>
      <p className="text-ink-muted mb-8">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <Button asChild variant="primary" size="lg">
        <Link href="/">Back to Home</Link>
      </Button>
    </div>
  );
}
