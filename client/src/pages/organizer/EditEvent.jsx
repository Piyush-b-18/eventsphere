import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import EventForm from '../../components/events/EventForm';
import { getEventById, updateEvent } from '../../services/eventService';

export default function EditEvent() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState({ key: null, event: null });

  useEffect(() => {
    let cancelled = false;
    getEventById(id)
      .then((event) => {
        if (!cancelled) setResult({ key: id, event });
      })
      .catch(() => {
        if (!cancelled) setResult({ key: id, event: null });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (result.key !== id) {
    return <p className="py-24 text-center text-gray-500">Loading event...</p>;
  }
  if (!result.event) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Event not found</h1>
        <Link to="/organizer" className="mt-4 inline-block font-medium text-primary">
          Back to dashboard
        </Link>
      </section>
    );
  }

  const event = result.event;

  const handleSubmit = async (formData) => {
    await updateEvent(id, formData);
    navigate('/organizer', {
      state: {
        message:
          event.status === 'rejected'
            ? 'Changes saved. The event was sent for approval again.'
            : 'Event updated.',
      },
    });
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-bold">Edit event</h1>
      {event.status === 'rejected' && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          This event was rejected{event.rejectionReason ? `: ${event.rejectionReason}` : '.'} Saving your changes
          sends it for approval again.
        </p>
      )}
      <div className="mt-8">
        <EventForm initial={event} onSubmit={handleSubmit} submitLabel="Save changes" />
      </div>
    </section>
  );
}