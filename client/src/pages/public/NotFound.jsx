import { Link } from 'react-router-dom';
import { SearchX } from 'lucide-react';

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <SearchX size={48} className="text-gray-400" />
      <h1 className="mt-4 text-3xl font-bold">Page not found</h1>
      <p className="mt-2 text-gray-600">The page you are looking for does not exist or was moved.</p>
      <div className="mt-6 flex gap-3">
        <Link to="/" className="rounded-full bg-primary px-5 py-2 font-medium text-white">
          Go home
        </Link>
        <Link to="/events" className="rounded-full border border-gray-300 px-5 py-2 font-medium text-gray-700">
          Browse events
        </Link>
      </div>
    </section>
  );
}