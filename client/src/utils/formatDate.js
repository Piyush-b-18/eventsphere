const pad = (n) => String(n).padStart(2, '0');

// 12 Nov 2026
export const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// 0 means free
export const formatFee = (fee) => (fee > 0 ? `₹${fee}` : 'Free');

// Any date -> "2026-11-12", the format <input type="date"> needs
export const toInputDate = (value) => {
  if (!value) return '';
  const d = new Date(value);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// "14:30" (from <input type="time">) -> "02:30 PM" (how we store it)
export const to12h = (time) => {
  if (!time) return '';
  const [h, m] = time.split(':').map(Number);
  return `${pad(h % 12 || 12)}:${pad(m)} ${h >= 12 ? 'PM' : 'AM'}`;
};

// "02:30 PM" -> "14:30" (to fill the time input when editing)
export const to24h = (time) => {
  const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec((time || '').trim());
  if (!match) return '';
  let h = Number(match[1]);
  const isPM = match[3].toUpperCase() === 'PM';
  if (isPM && h < 12) h += 12;
  if (!isPM && h === 12) h = 0;
  return `${pad(h)}:${match[2]}`;
};