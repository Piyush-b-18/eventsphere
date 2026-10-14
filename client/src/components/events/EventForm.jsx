import { useState } from 'react';
import { ImagePlus } from 'lucide-react';
import EventCard from './EventCard';
import { CATEGORIES, DEPARTMENTS } from '../../utils/constants';
import { toInputDate, to12h, to24h } from '../../utils/formatDate';

const inputClass =
  'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20';

const emptyForm = {
  title: '', description: '', category: 'Technical', date: '', time: '', venue: '',
  organizerClub: '', department: 'All', totalSeats: '', fee: 0, registrationDeadline: '',
  rules: '', prizes: '', teamAllowed: false, minTeamSize: 1, maxTeamSize: 4,
};

// Turns a saved event into form values (used when editing)
const fromEvent = (e) => ({
  title: e.title,
  description: e.description,
  category: e.category,
  date: toInputDate(e.date),
  time: to24h(e.time),
  venue: e.venue,
  organizerClub: e.organizerClub || '',
  department: e.department || 'All',
  totalSeats: e.totalSeats,
  fee: e.fee,
  registrationDeadline: toInputDate(e.registrationDeadline),
  rules: e.rules || '',
  prizes: e.prizes || '',
  teamAllowed: !!e.teamAllowed,
  minTeamSize: e.minTeamSize || 1,
  maxTeamSize: e.maxTeamSize || 1,
});

function Field({ label, children, className = '' }) {
  return (
    <div className={className}>
      <label className="mb-1 block text-sm font-medium">{label}</label>
      {children}
    </div>
  );
}

export default function EventForm({ initial, onSubmit, submitLabel }) {
  const [form, setForm] = useState(initial ? fromEvent(initial) : emptyForm);
  const [posterFile, setPosterFile] = useState(null);
  const [preview, setPreview] = useState(initial?.posterUrl || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handlePoster = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return setError('Please choose an image file');
    if (file.size > 5 * 1024 * 1024) return setError('Poster must be under 5 MB');
    setError('');
    setPosterFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.registrationDeadline && form.date && form.registrationDeadline > form.date) {
      return setError('Registration deadline must be on or before the event date');
    }
    if (form.teamAllowed && Number(form.maxTeamSize) < Number(form.minTeamSize)) {
      return setError('Maximum team size cannot be smaller than the minimum');
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      date: form.date,
      time: to12h(form.time),
      venue: form.venue.trim(),
      organizerClub: form.organizerClub.trim(),
      department: form.department,
      totalSeats: form.totalSeats,
      fee: form.fee || 0,
      rules: form.rules,
      prizes: form.prizes,
      teamAllowed: form.teamAllowed,
      minTeamSize: form.teamAllowed ? form.minTeamSize : 1,
      maxTeamSize: form.teamAllowed ? form.maxTeamSize : 1,
    };
    if (form.registrationDeadline) payload.registrationDeadline = form.registrationDeadline;

    // Files can only travel inside FormData
    const data = new FormData();
    Object.entries(payload).forEach(([key, value]) => data.append(key, value));
    if (posterFile) data.append('poster', posterFile);

    setSubmitting(true);
    try {
      await onSubmit(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not reach the server');
      setSubmitting(false);
    }
  };

  // Fake event used by the live preview card
  const previewEvent = {
    _id: 'preview',
    title: form.title || 'Your event title',
    category: form.category,
    date: form.date || new Date().toISOString(),
    time: form.time ? to12h(form.time) : 'Time',
    venue: form.venue || 'Venue',
    fee: Number(form.fee) || 0,
    seatsLeft: Number(form.totalSeats) || 50,
    posterUrl: preview,
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[1fr_300px]">
      <div className="space-y-5">
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <Field label="Event title">
          <input name="title" value={form.title} onChange={handleChange} required maxLength={120} className={inputClass} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category">
            <select name="category" value={form.category} onChange={handleChange} className={inputClass}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Organizing club or committee">
            <input name="organizerClub" value={form.organizerClub} onChange={handleChange} className={inputClass} placeholder="e.g. Coding Club" />
          </Field>
        </div>

        <Field label="Description">
          <textarea name="description" value={form.description} onChange={handleChange} required rows={4} className={inputClass} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Date">
            <input type="date" name="date" value={form.date} onChange={handleChange} required className={inputClass} />
          </Field>
          <Field label="Time">
            <input type="time" name="time" value={form.time} onChange={handleChange} required className={inputClass} />
          </Field>
          <Field label="Registration deadline">
            <input type="date" name="registrationDeadline" value={form.registrationDeadline} onChange={handleChange} className={inputClass} />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Venue">
            <input name="venue" value={form.venue} onChange={handleChange} required className={inputClass} />
          </Field>
          <Field label="Department">
            <select name="department" value={form.department} onChange={handleChange} className={inputClass}>
              <option value="All">All departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Total seats">
            <input type="number" min="1" name="totalSeats" value={form.totalSeats} onChange={handleChange} required className={inputClass} />
          </Field>
          <Field label="Fee in rupees (0 = free)">
            <input type="number" min="0" name="fee" value={form.fee} onChange={handleChange} className={inputClass} />
          </Field>
        </div>

        <Field label="Rules">
          <textarea name="rules" value={form.rules} onChange={handleChange} rows={3} className={inputClass} />
        </Field>
        <Field label="Prizes">
          <textarea name="prizes" value={form.prizes} onChange={handleChange} rows={2} className={inputClass} />
        </Field>

        <div className="rounded-xl border border-gray-200 p-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
            <input type="checkbox" name="teamAllowed" checked={form.teamAllowed} onChange={handleChange} className="accent-primary" />
            This is a team event
          </label>
          {form.teamAllowed && (
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <Field label="Minimum team size">
                <input type="number" min="1" name="minTeamSize" value={form.minTeamSize} onChange={handleChange} className={inputClass} />
              </Field>
              <Field label="Maximum team size">
                <input type="number" min="1" name="maxTeamSize" value={form.maxTeamSize} onChange={handleChange} className={inputClass} />
              </Field>
            </div>
          )}
        </div>

        <Field label="Poster (image, up to 5 MB)">
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-3 text-sm text-gray-600 hover:border-primary">
            <ImagePlus size={18} />
            {posterFile ? posterFile.name : 'Choose an image'}
            <input type="file" accept="image/*" onChange={handlePoster} className="hidden" />
          </label>
        </Field>

        <button
          type="submit"
          disabled={submitting}
          className="rounded-full bg-accent px-6 py-2.5 font-medium text-white disabled:opacity-60"
        >
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>

      {/* Live preview */}
      <aside className="self-start lg:sticky lg:top-24">
        <p className="mb-2 text-sm font-medium text-gray-600">Live preview</p>
        <div className="pointer-events-none">
          <EventCard event={previewEvent} />
        </div>
      </aside>
    </form>
  );
}