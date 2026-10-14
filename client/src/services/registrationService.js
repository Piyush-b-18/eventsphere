import api from './api';

export const registerForEvent = (eventId, payload = {}) =>
  api.post(`/events/${eventId}/register`, payload).then((res) => res.data);

export const getMyRegistrations = () =>
  api.get('/registrations/me').then((res) => res.data.registrations);

export const cancelRegistration = (id) => api.delete(`/registrations/${id}`);

export const getParticipants = (eventId) =>
  api.get(`/events/${eventId}/participants`).then((res) => res.data);

export const markAttendance = (id, attended) =>
  api.patch(`/registrations/${id}/attendance`, { attended }).then((res) => res.data.registration);

export const checkInByCode = (eventId, ticketCode) =>
  api.post(`/events/${eventId}/checkin`, { ticketCode }).then((res) => res.data.registration);