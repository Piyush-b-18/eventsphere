import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function Home() {
  const [status, setStatus] = useState('Checking...');

  // Calls GET /api/health on our Express server
  useEffect(() => {
    api.get('/health')
      .then((res) => setStatus(res.data.message))
      .catch(() => setStatus('Backend not reachable'));
  }, []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-20 text-center">
      <h1 className="text-5xl font-bold tracking-tight">
        Discover every event on campus.
      </h1>

      <p className="mt-4 text-gray-600">
        Hackathons, workshops, fests and sports in one place.
      </p>

      <p className="mt-8 inline-block rounded-full bg-gray-100 px-4 py-2 text-sm">
        API status: {status}
      </p>
    </section>
  );
}