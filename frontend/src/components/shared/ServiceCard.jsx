import { Link } from 'react-router-dom';

export default function ServiceCard({ service }) {
  const avgRating = service.avgRating || (
    service.reviews?.length
      ? (service.reviews.reduce((a, r) => a + r.rating, 0) / service.reviews.length).toFixed(1)
      : null
  );

  return (
    <Link to={`/services/${service.id}`} className="card hover:shadow-md transition-shadow block group">
      <div className="aspect-[4/3] bg-gray-100 rounded-lg overflow-hidden mb-4">
        {service.images?.[0] ? (
          <img
            src={service.images[0]}
            alt={service.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">No image</div>
        )}
      </div>
      <div className="flex items-start justify-between gap-2 mb-1">
        <h3 className="font-medium text-gray-900 text-sm leading-snug">{service.name}</h3>
        {avgRating && (
          <span className="text-xs text-gray-500 shrink-0">⭐ {avgRating}</span>
        )}
      </div>
      <p className="text-xs text-gray-400 mb-3">
        {service.category?.name} · {service.duration} min
      </p>
      <div className="flex items-center justify-between">
        <span className="text-primary-600 font-semibold">₹{service.price}</span>
        <span className="text-xs text-gray-400">
          by {service.provider?.user?.name || 'Provider'}
        </span>
      </div>
    </Link>
  );
}
