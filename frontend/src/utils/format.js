export const formatPrice = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatDate = (isoString) => {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const FALLBACK_IMAGE = '/images/placeholder.svg';

export const handleImageError = (event) => {
  if (event.currentTarget.dataset.fallbackApplied) return;
  event.currentTarget.dataset.fallbackApplied = 'true';
  event.currentTarget.src = FALLBACK_IMAGE;
};

export const CATEGORIES = ['Men', 'Women', 'Accessories', 'Footwear'];

export const ORDER_STATUSES = [
  'Pending',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

export const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'Pending':
      return 'badge badge-pending';
    case 'Processing':
      return 'badge badge-processing';
    case 'Shipped':
      return 'badge badge-shipped';
    case 'Delivered':
      return 'badge badge-delivered';
    case 'Cancelled':
      return 'badge badge-cancelled';
    default:
      return 'badge';
  }
};
