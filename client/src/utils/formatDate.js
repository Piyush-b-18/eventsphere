// 12 Nov 2026
export const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

// 0 means free
export const formatFee = (fee) => (fee > 0 ? `₹${fee}` : 'Free');