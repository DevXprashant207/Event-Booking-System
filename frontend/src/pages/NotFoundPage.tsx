import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
      <p className="text-sm font-semibold text-accent">404</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-slate-900">Page not found</h1>
      <p className="mt-3 text-slate-600">The page you’re looking for doesn’t exist yet.</p>
      <Link to="/" className="mt-6 inline-flex rounded-xl bg-ink px-4 py-2 text-sm font-semibold text-white">Go home</Link>
    </div>
  );
}
