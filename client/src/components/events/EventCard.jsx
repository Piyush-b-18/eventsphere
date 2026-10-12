import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users } from 'lucide-react';
import { CATEGORY_STYLES } from '../../utils/constants';
import { formatDate, formatFee } from '../../utils/formatDate';

export default function EventCard({ event }) {
  const style = CATEGORY_STYLES[event.category] || CATEGORY_STYLES.Technical;
  const Icon = style.icon;
  const soldOut = event.seatsLeft === 0;

  return (
    <Link
      to={`/events/${event._id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
    >
      {/* Poster, or a coloured block with the category icon if there is no poster */}
      {event.posterUrl ? (
        <img src={event.posterUrl} alt={event.title} className="h-40 w-full object-cover" />
      ) : (
        <div className={`flex h-40 items-center justify-center ${style.soft}`}>
          <Icon size={40} />
        </div>
      )}

      <div className="flex flex-1 flex-col p-4">
        <span className={`w-fit rounded-md px-2 py-0.5 text-xs font-medium ${style.badge}`}>
          {event.category}
        </span>
        <h3 className="mt-2 font-semibold group-hover:text-primary">{event.title}</h3>

        <div className="mt-2 space-y-1 text-sm text-gray-600">
          <p className="flex items-center gap-1.5">
            <Calendar size={14} /> {formatDate(event.date)}, {event.time}
          </p>
          <p className="flex items-center gap-1.5">
            <MapPin size={14} /> {event.venue}
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between pt-4 text-sm">
          <span className={event.fee > 0 ? 'font-medium text-amber-700' : 'font-medium text-green-700'}>
            {formatFee(event.fee)}
          </span>
          <span className="flex items-center gap-1 text-gray-500">
            <Users size={14} /> {soldOut ? 'Sold out' : `${event.seatsLeft} seats left`}
          </span>
        </div>
      </div>
    </Link>
  );
}