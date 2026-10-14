import api from './api';

export const getMyEvents = () => api.get('/events/mine').then((res) => res.data.events);
export const getEventById = (id) => api.get(`/events/${id}`).then((res) => res.data.event);

// Events with a poster are sent as FormData (multipart)
export const createEvent = (formData) => api.post('/events', formData);
export const updateEvent = (id, formData) => api.put(`/events/${id}`, formData);
export const deleteEvent = (id) => api.delete(`/events/${id}`);