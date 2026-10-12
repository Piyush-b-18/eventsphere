import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, SearchX, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../../services/api';
import useDebounce from '../../hooks/useDebounce';
import EventCard from '../../components/events/EventCard';
import EventCardSkeleton from '../../components/events/EventCardSkeleton';
import EventFilters from '../../components/events/EventFilters';

export default function Events() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryString = searchParams.toString();

  const [searchText, setSearchText] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(searchText, 400);
  const [showFilters, setShowFilters] = useState(false);
  const [result, setResult] = useState({ key: null, events: [], pages: 1, total: 0, error: '' });

  // Read the current filters from the web address
  const selectedCategories = searchParams.get('category') ? searchParams.get('category').split(',') : [];
  const date = searchParams.get('date') || '';
  const fee = searchParams.get('fee') || '';
  const department = searchParams.get('department') || '';
  const sort = searchParams.get('sort') || 'upcoming';
  const page = Number(searchParams.get('page')) || 1;

  // 1. When the user stops typing, put the search text into the web address
  useEffect(() => {
    setSearchParams((prev) => {
      if ((prev.get('search') || '') === debouncedSearch) return prev;
      const next = new URLSearchParams(prev);
      if (debouncedSearch) next.set('search', debouncedSearch);
      else next.delete('search');
      next.delete('page');
      return next;
    });
  }, [debouncedSearch, setSearchParams]);

  // 2. Whenever the web address changes, ask the backend for matching events
  useEffect(() => {
    let cancelled = false;
    api
      .get(`/events?${queryString}`, { params: { limit: 9 } })
      .then((res) => {
        if (!cancelled) setResult({ key: queryString, error: '', ...res.data });
      })
      .catch(() => {
        if (!cancelled) {
          setResult({
            key: queryString, events: [], pages: 1, total: 0,
            error: 'Could not load events. Is the server running?',
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [queryString]);

  const loading = result.key !== queryString;

  // Change one filter (and go back to page 1)
  const setParam = (name, value) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(name, value);
      else next.delete(name);
      next.delete('page');
      return next;
    });
  };

  const toggleCategory = (cat) => {
    const updated = selectedCategories.includes(cat)
      ? selectedCategories.filter((c) => c !== cat)
      : [...selectedCategories, cat];
    setParam('category', updated.join(','));
  };

  const goToPage = (n) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set('page', n);
      return next;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearAll = () => {
    setSearchText('');
    setSearchParams({});
  };

  const activeFilters =
    selectedCategories.length + (date ? 1 : 0) + (fee ? 1 : 0) + (department ? 1 : 0);

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">All events</h1>
          <p className="text-gray-600">{loading ? 'Loading...' : `${result.total} events found`}</p>
        </div>
        <select
          value={sort}
          onChange={(e) => setParam('sort', e.target.value === 'upcoming' ? '' : e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primary"
        >
          <option value="upcoming">Sort: Upcoming first</option>
          <option value="newest">Sort: Newest added</option>
        </select>
      </div>

      {/* Search bar */}
      <div className="relative mt-5">
        <Search size={18} className="absolute left-4 top-3 text-gray-400" />
        <input
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder="Search events, clubs, workshops..."
          className="w-full rounded-full border border-gray-300 py-2.5 pl-11 pr-4 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {/* Filters button (phones only) */}
      <button
        onClick={() => setShowFilters(!showFilters)}
        className="mt-4 flex items-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-sm lg:hidden"
      >
        <SlidersHorizontal size={16} />
        Filters {activeFilters > 0 && `(${activeFilters})`}
      </button>

      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className={`${showFilters ? 'block' : 'hidden'} self-start lg:block`}>
          <EventFilters
            selectedCategories={selectedCategories}
            date={date}
            fee={fee}
            department={department}
            onToggleCategory={toggleCategory}
            onChange={setParam}
            onClear={clearAll}
          />
        </aside>

        <div>
          {result.error && (
            <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{result.error}</p>
          )}

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <EventCardSkeleton key={n} />
              ))}
            </div>
          ) : result.events.length === 0 && !result.error ? (
            <div className="flex flex-col items-center rounded-xl border border-dashed border-gray-300 py-16 text-center">
              <SearchX size={40} className="text-gray-400" />
              <h2 className="mt-3 text-lg font-semibold">No events found</h2>
              <p className="text-sm text-gray-600">Try a different search or clear the filters.</p>
              <button
                onClick={clearAll}
                className="mt-4 rounded-full bg-primary px-5 py-2 text-sm font-medium text-white"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {result.events.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && result.pages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <button
                onClick={() => goToPage(page - 1)}
                disabled={page <= 1}
                aria-label="Previous page"
                className="rounded-lg border border-gray-300 p-2 disabled:opacity-40"
              >
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: result.pages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  onClick={() => goToPage(n)}
                  className={`h-9 w-9 rounded-lg border text-sm ${
                    n === page ? 'border-primary bg-primary text-white' : 'border-gray-300'
                  }`}
                >
                  {n}
                </button>
              ))}
              <button
                onClick={() => goToPage(page + 1)}
                disabled={page >= result.pages}
                aria-label="Next page"
                className="rounded-lg border border-gray-300 p-2 disabled:opacity-40"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}