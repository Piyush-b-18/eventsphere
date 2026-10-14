import api from './api';

export const getPendingEvents = () => api.get('/admin/events/pending').then((res) => res.data.events);
export const approveEvent = (id) => api.patch(`/admin/events/${id}/approve`);
export const rejectEvent = (id, reason) => api.patch(`/admin/events/${id}/reject`, { reason });