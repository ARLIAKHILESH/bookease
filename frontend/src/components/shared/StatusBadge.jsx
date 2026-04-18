const config = {
  PENDING:   { label: 'Pending',   cls: 'bg-yellow-50 text-yellow-700' },
  CONFIRMED: { label: 'Confirmed', cls: 'bg-primary-50 text-primary-800' },
  COMPLETED: { label: 'Completed', cls: 'bg-gray-100 text-gray-600' },
  CANCELLED: { label: 'Cancelled', cls: 'bg-red-50 text-red-600' },
  REFUNDED:  { label: 'Refunded',  cls: 'bg-purple-50 text-purple-700' },
};

export default function StatusBadge({ status }) {
  const { label, cls } = config[status] || { label: status, cls: 'bg-gray-100 text-gray-600' };
  return (
    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${cls}`}>{label}</span>
  );
}
