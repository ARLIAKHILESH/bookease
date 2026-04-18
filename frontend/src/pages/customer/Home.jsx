import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import ServiceCard from '../../components/shared/ServiceCard';
import { ServiceCardSkeleton } from '../../components/shared/Skeletons';

const CATEGORIES = [
  { label: 'All', slug: '' },
  { label: '💇 Salon', slug: 'salon' },
  { label: '🧹 Cleaning', slug: 'cleaning' },
  { label: '🔧 Repair', slug: 'repair' },
  { label: '💪 Fitness', slug: 'fitness' },
  { label: '📚 Tutoring', slug: 'tutoring' },
  { label: '🐾 Pet care', slug: 'pet-care' },
];

export default function Home() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['services', activeCategory],
    queryFn: () => api.get('/services', {
      params: { categoryId: activeCategory, limit: 12 },
    }).then(r => r.data),
  });

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/services?search=${search}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-800 to-primary-600 text-white py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl font-semibold mb-4 leading-tight">
            Book any service,<br />anytime
          </h1>
          <p className="text-primary-100 mb-8 text-lg">
            Salon, cleaning, repairs and more — right at your doorstep
          </p>
          <form onSubmit={handleSearch} className="flex gap-2 max-w-xl mx-auto">
            <input
              className="flex-1 rounded-lg px-4 py-3 text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-white"
              placeholder="Search services, e.g. haircut, cleaning..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" className="bg-white text-primary-700 font-medium px-6 py-3 rounded-lg hover:bg-primary-50 transition-colors text-sm">
              Search
            </button>
          </form>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Category pills */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-8 scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => setActiveCategory(cat.slug)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                activeCategory === cat.slug
                  ? 'bg-primary-400 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Services grid */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-gray-900">
            {activeCategory ? `${CATEGORIES.find(c => c.slug === activeCategory)?.label} services` : 'All services'}
          </h2>
          {data?.total > 12 && (
            <button onClick={() => navigate('/services')} className="text-sm text-primary-600 hover:underline">
              View all →
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => <ServiceCardSkeleton key={i} />)
            : data?.services?.length
              ? data.services.map((s) => <ServiceCard key={s.id} service={s} />)
              : (
                <div className="col-span-full text-center py-16 text-gray-400">
                  <p className="text-4xl mb-3">🔍</p>
                  <p>No services found in this category yet.</p>
                </div>
              )
          }
        </div>
      </div>

      {/* How it works */}
      <section className="bg-white border-t border-gray-100 py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-10">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: '🔍', title: 'Browse services', desc: 'Explore hundreds of verified services across categories' },
              { icon: '📅', title: 'Pick a slot', desc: 'Choose a date and time that works for you' },
              { icon: '✅', title: 'Relax & enjoy', desc: 'Pay securely and get the service done at your doorstep' },
            ].map((step) => (
              <div key={step.title} className="flex flex-col items-center">
                <div className="text-4xl mb-4">{step.icon}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-sm text-gray-500">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
