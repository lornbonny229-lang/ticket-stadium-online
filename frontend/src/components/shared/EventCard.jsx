import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { FiCalendar, FiMapPin, FiDollarSign, FiClock } from 'react-icons/fi';

/* ── Sport-specific fallback images from Unsplash ─────────────────────────── */
const SPORT_IMAGES = {
  football:   'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&q=80',
  soccer:     'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&q=80',
  athletics:  'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=800&q=80',
  sprint:     'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=80',
  marathon:   'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&q=80',
  jump:       'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=800&q=80',
  track:      'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&q=80',
  basketball: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&q=80',
  volleyball: 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=800&q=80',
  boxing:     'https://images.unsplash.com/photo-1547153760-18fc86324498?w=800&q=80',
  concert:    'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&q=80',
  kpop:       'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&q=80',
  ceremony:   'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=800&q=80',
  sea_games:  'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=800&q=80',
  stadium:    'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=800&q=80',
};

/**
 * Pick the best fallback image based on event name / sport_type
 */
const pickFallback = (event) => {
  const name  = (event.event_name  || '').toLowerCase();
  const sport = (event.sport_type  || '').toLowerCase();
  const combined = name + ' ' + sport;

  if (combined.includes('athletics') || combined.includes('track') || combined.includes('sprint') || combined.includes('100m')) return SPORT_IMAGES.athletics;
  if (combined.includes('marathon') || combined.includes('road'))   return SPORT_IMAGES.marathon;
  if (combined.includes('jump') || combined.includes('field'))      return SPORT_IMAGES.jump;
  if (combined.includes('football') || combined.includes('soccer') || combined.includes('aff')) return SPORT_IMAGES.football;
  if (combined.includes('basketball'))                              return SPORT_IMAGES.basketball;
  if (combined.includes('volleyball'))                              return SPORT_IMAGES.volleyball;
  if (combined.includes('boxing'))                                  return SPORT_IMAGES.boxing;
  if (combined.includes('k-pop') || combined.includes('kpop') || combined.includes('concert') || combined.includes('music')) return SPORT_IMAGES.concert;
  if (combined.includes('sea games') || combined.includes('sea_games')) return SPORT_IMAGES.sea_games;
  if (combined.includes('opening') || combined.includes('ceremony')) return SPORT_IMAGES.ceremony;
  return SPORT_IMAGES.stadium;
};

/** Sport label shown on card */
const sportLabel = (event) => {
  const n = (event.event_name || '').toLowerCase();
  const s = (event.sport_type || '').toLowerCase();
  if (s) return s.charAt(0).toUpperCase() + s.slice(1);
  if (n.includes('football') || n.includes('aff') || n.includes('premier')) return 'Football';
  if (n.includes('athletics') || n.includes('track') || n.includes('sprint')) return 'Athletics';
  if (n.includes('marathon')) return 'Marathon';
  if (n.includes('volleyball')) return 'Volleyball';
  if (n.includes('basketball')) return 'Basketball';
  if (n.includes('boxing')) return 'Boxing';
  if (n.includes('k-pop') || n.includes('concert')) return 'Concert';
  if (n.includes('sea games')) return 'SEA Games';
  return 'Event';
};

/* ── EventCard ─────────────────────────────────────────────────────────────── */
const EventCard = ({ event }) => {
  const navigate = useNavigate();

  const go     = ()  => navigate(`/events/${event.id}`);
  const book   = (e) => { e.stopPropagation(); navigate(`/events/${event.id}/seats`); };

  const fmtDate = (d) => { try { return format(new Date(d), 'MMM dd, yyyy'); } catch { return d; } };
  const fmtTime = (t) => { try { return format(new Date(`2000-01-01T${t}`), 'h:mm a'); } catch { return t; } };

  /* Choose image: use event_image if it's a real URL, else pick sport fallback */
  const hasRealImg = event.event_image &&
    !event.event_image.includes('placeholder') &&
    !event.event_image.includes('via.placeholder');

  const imgSrc = hasRealImg ? event.event_image : pickFallback(event);
  const isUpcoming = event.status === 'upcoming';
  const label = sportLabel(event);

  return (
    <div
      className="group overflow-hidden rounded-3xl bg-white dark:bg-gray-900 shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 cursor-pointer"
      style={{ border: '1px solid rgba(0,0,0,0.07)' }}
    >
      {/* ── Image ─────────────────────────────────────────────────────── */}
      <div className="relative h-52 overflow-hidden" onClick={go}>
        <img
          src={imgSrc}
          alt={event.event_name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={(e) => { e.target.src = SPORT_IMAGES.stadium; }}
        />

        {/* Dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"/>

        {/* Top badges */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          {isUpcoming && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold"
              style={{ background: '#4ade80', color: '#052e16' }}>
              Upcoming
            </span>
          )}
          <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide"
            style={{ background: 'rgba(0,0,0,0.55)', color: '#fff', backdropFilter: 'blur(6px)' }}>
            {label}
          </span>
        </div>

        {/* Price badge top-right */}
        <div className="absolute top-3 right-3 px-3 py-1.5 rounded-full text-sm font-black"
          style={{ background: 'linear-gradient(135deg,#fbbf24,#d97706)', color: '#1a0500' }}>
          ${parseFloat(event.ticket_price).toFixed(2)}
        </div>

        {/* Bottom overlay — date */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-white text-xs font-semibold">
          <FiCalendar size={13}/>
          {fmtDate(event.event_date)}
          {event.start_time && (
            <span className="opacity-70 ml-1">· {fmtTime(event.start_time)}</span>
          )}
        </div>
      </div>

      {/* ── Body ──────────────────────────────────────────────────────── */}
      <div className="p-4">
        <h3
          className="font-black text-gray-900 dark:text-white text-lg leading-snug mb-2 line-clamp-2 hover:text-green-700 dark:hover:text-green-400 transition-colors"
          onClick={go}
        >
          {event.event_name}
        </h3>

        {event.stadium && (
          <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400 text-sm mb-3">
            <FiMapPin size={14} className="flex-shrink-0"/>
            <span className="line-clamp-1">
              {typeof event.stadium === 'object' ? event.stadium.stadium_name : event.stadium}
            </span>
          </div>
        )}

        {/* Divider */}
        <div className="h-px bg-gray-100 dark:bg-gray-700 mb-3"/>

        {/* Actions */}
        {isUpcoming ? (
          <div className="flex gap-2">
            <button onClick={go}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold transition-all hover:scale-105"
              style={{ background: '#f0fdf4', color: '#166534', border: '1.5px solid #bbf7d0' }}>
              👁️ View
            </button>
            <button onClick={book}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-black transition-all hover:scale-105"
              style={{ background: 'linear-gradient(135deg,#0d7a55,#12b87e)', color: '#fff', boxShadow: '0 4px 14px #0d7a5530' }}>
              🎫 Book
            </button>
          </div>
        ) : (
          <button onClick={go}
            className="w-full py-2.5 rounded-xl text-sm font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 transition-all">
            View Details
          </button>
        )}
      </div>
    </div>
  );
};

export default EventCard;
