import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import ServiceCard from '../../components/shared/ServiceCard';
import { ServiceCardSkeleton } from '../../components/shared/Skeletons';

export default function Services() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    minPrice: '',
    maxPrice: '',
    page: 1,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['services-list', filters],
    queryFn: () => api.get('/services', { params: filters }).then(r => r.data),
    keepPreviousData: true,
  });

  const setFilter = (key, val) => setFilters(f => ({ ...f, [key]: val, page: 1 }));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">All services</h1>
      <div className="flex flex-col md:flex-row gap-6">

        {/* Sidebar filters */}
        <aside className="w-full md:w-56 shrink-0">
          <div className="card space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
              <input className="input" placeholder="e.g. haircut..." value={filters.search}
                onChange={(e) => setFilter('search', e.target.value)} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Price range</label>
              <div className="flex gap-2">
                <input className="input" type="number" placeholder="Min" value={filters.minPrice}
                  onChange={(e) => setFilter('minPrice', e.target.value)} />
                <input className="input" type="number" placeholder="Max" value={filters.maxPrice}
                  onChange={(e) => setFilter('maxPrice', e.target.value)} />
              </div>
            </div>
            <button onClick={() => setFilters({ search: '', minPrice: '', maxPrice: '', page: 1 })}
              className="text-sm text-gray-500 hover:text-gray-700">
              Clear filters
            </button>
          </div>
        </aside>

        {/* Grid */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">
              {data ? `${data.total} services found` : '...'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => <ServiceCardSkeleton key={i} />)
              : data?.services?.length
                ? data.services.map((s) => <ServiceCard key={s.id} service={s} />)
                : (
                  <div className="col-span-full text-center py-16 text-gray-400">
                    <p className="text-4xl mb-3">🔍</p>
                    <p>No services match your filters.</p>
                  </div>
                )
            }
          </div>

          {/* Pagination */}
          {data?.pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: data.pages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setFilters(f => ({ ...f, page: i + 1 }))}
                  className={`w-8 h-8 rounded-lg text-sm ${
                    filters.page === i + 1
                      ? 'bg-primary-400 text-white'
                      : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
