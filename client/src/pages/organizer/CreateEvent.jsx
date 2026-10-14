import { useNavigate } from 'react-router-dom';
import EventForm from '../../components/events/EventForm';
import useAuth from '../../hooks/useAuth';
import { createEvent } from '../../services/eventService';

export default function CreateEvent() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleSubmit = async (formData) => {
    await createEvent(formData);
    navigate('/organizer', {
      state: {
        message:
          user.role === 'admin'
            ? 'Event published.'
            : 'Event submitted. It will appear publicly after admin approval.',
      },
    });
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold">Create an event</h1>
      <p className="mb-8 mt-1 text-gray-600">Fill in the details. Events from organizers are reviewed by an admin first.</p>
      <EventForm onSubmit={handleSubmit} submitLabel="Submit event" />
    </section>
  );
}