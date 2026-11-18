import { useMemo } from 'react';
import { Armchair, DoorOpen, Lightbulb, Volume2 } from 'lucide-react';
import {
  getSeatCategory,
  getSeatStatus,
  SEAT_CATEGORY_COLORS,
  type SeatCategory,
  type SeatRecord,
} from '../../types/seating';

interface VolleyballSeatMapProps {
  seats: SeatRecord[];
  selectedSeatIds: Set<number>;
  onSeatToggle: (seat: SeatRecord) => void;
}

type Side = 'north' | 'south' | 'west' | 'east';

interface PositionedSeat {
  seat: SeatRecord;
  category: SeatCategory;
  side: Side;
  point: [number, number];
}

const sideNames: Record<Side, string> = {
  north: 'North stand',
  south: 'South stand',
  west: 'West stand',
  east: 'East stand',
};

const tierSettings: Record<SeatCategory, { inner: number; rowGap: number }> = {
  VIP: { inner: 332, rowGap: 12 },
  Premium: { inner: 274, rowGap: 12 },
  Standard: { inner: 210, rowGap: 13 },
};

const columnsPerRow = 32;

function getSeatPosition(index: number, side: Side, category: SeatCategory): [number, number] {
  const { inner, rowGap } = tierSettings[category];
  const row = Math.floor(index / columnsPerRow);
  const column = index % columnsPerRow;
  const aisleGaps = (column >= 11 ? 11 : 0) + (column >= 22 ? 11 : 0);
  const along = 207 + column * 14.5 + aisleGaps;
  const across = inner - row * rowGap;

  switch (side) {
    case 'north': return [along, across];
    case 'south': return [along, 900 - across];
    case 'west': return [across, along];
    case 'east': return [900 - across, along];
  }
}

function positionSeats(seats: SeatRecord[]): PositionedSeat[] {
  const sideOrder: Side[] = ['north', 'east', 'south', 'west'];
  const localIndexes: Record<string, number> = {};

  return [...seats]
    .sort((left, right) => left.id - right.id)
    .map((seat, index) => {
      const category = getSeatCategory(seat);
      const side = sideOrder[index % sideOrder.length];
      const key = `${category}-${side}`;
      const seatIndex = localIndexes[key] ?? 0;
      localIndexes[key] = seatIndex + 1;

      return {
        seat,
        category,
        side,
        point: getSeatPosition(seatIndex, side, category),
      };
    });
}

export default function VolleyballSeatMap({
  seats,
  selectedSeatIds,
  onSeatToggle,
}: VolleyballSeatMapProps) {
  const positionedSeats = useMemo(() => positionSeats(seats), [seats]);
  const availableCount = seats.filter((seat) => getSeatStatus(seat) === 'Available').length;

  return (
    <section className="overflow-hidden rounded-[1.75rem] border border-slate-800 bg-[#08111f] text-white shadow-2xl shadow-slate-950/20">
      <header className="flex flex-col gap-5 border-b border-white/10 bg-gradient-to-r from-[#101e31] via-[#13243a] to-[#101d30] p-5 sm:p-7 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.24em] text-cyan-300">
            <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_12px_#67e8f9]" />
            Olympic-style indoor arena
          </div>
          <h2 className="mt-2 text-xl font-extrabold tracking-tight sm:text-2xl">Volleyball stadium seating plan</h2>
          <p className="mt-1.5 max-w-xl text-sm leading-6 text-slate-400">
            Elevated architectural view · {availableCount.toLocaleString()} available of {seats.length.toLocaleString()} seats
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-5 gap-y-3 text-xs font-semibold sm:grid-cols-3 xl:flex xl:flex-wrap xl:justify-end">
          <span className="flex items-center gap-2"><Armchair size={16} className="text-red-400" /> VIP · Courtside</span>
          <span className="flex items-center gap-2"><Armchair size={16} className="text-yellow-300" /> Premium</span>
          <span className="flex items-center gap-2"><Armchair size={16} className="text-blue-400" /> Standard</span>
          <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full border-2 border-white bg-emerald-500" /> Selected</span>
          <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-slate-500" /> Unavailable</span>
        </div>
      </header>

      <div className="border-y border-white/10 bg-[radial-gradient(ellipse_at_center,_#1b2a3c_0%,_#0c1726_72%)] p-2 sm:p-5">
        <div className="mx-auto max-w-[1000px] overflow-x-auto rounded-2xl border border-white/10 bg-[#0b1624]/70 p-2 shadow-inner sm:p-4">
          <svg
            viewBox="0 0 900 900"
            role="group"
            aria-label="Interactive four-sided volleyball stadium seating map"
            className="mx-auto block h-auto w-full min-w-[600px] max-w-[880px]"
          >
            <defs>
              <linearGradient id="bowl-shell" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#26384a" />
                <stop offset=".55" stopColor="#172637" />
                <stop offset="1" stopColor="#101c2b" />
              </linearGradient>
              <linearGradient id="court-apron" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#38c6c0" />
                <stop offset="1" stopColor="#167c87" />
              </linearGradient>
              <linearGradient id="court-surface" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#ffa34f" />
                <stop offset="1" stopColor="#e76b32" />
              </linearGradient>
              <linearGradient id="roof-glow" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#a5f3fc" stopOpacity=".05" />
                <stop offset=".5" stopColor="#a5f3fc" stopOpacity=".38" />
                <stop offset="1" stopColor="#a5f3fc" stopOpacity=".05" />
              </linearGradient>
              <filter id="stadium-shadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#020617" floodOpacity=".45" />
              </filter>
            </defs>

            <rect x="25" y="25" width="850" height="850" rx="46" fill="url(#bowl-shell)" stroke="#64788b" strokeOpacity=".55" strokeWidth="3" filter="url(#stadium-shadow)" />
            <rect x="47" y="47" width="806" height="806" rx="38" fill="none" stroke="#dbeafe" strokeOpacity=".13" strokeWidth="2" />
            <path d="M 104 111 Q 450 24 796 111 M 104 789 Q 450 876 796 789 M 111 104 Q 24 450 111 796 M 789 104 Q 876 450 789 796" fill="none" stroke="#b7c8d6" strokeOpacity=".16" strokeWidth="3" />

            <g aria-hidden="true">
              <path d="M 164 105 L 736 105 M 164 795 L 736 795 M 105 164 L 105 736 M 795 164 L 795 736" stroke="#90a4b8" strokeOpacity=".22" strokeWidth="3" />
              <path d="M 180 115 L 450 170 L 720 115 M 180 785 L 450 730 L 720 785 M 115 180 L 170 450 L 115 720 M 785 180 L 730 450 L 785 720" fill="none" stroke="#8aa2b8" strokeOpacity=".17" strokeWidth="2" />
              <path d="M 300 84 L 450 133 L 600 84 M 300 816 L 450 767 L 600 816 M 84 300 L 133 450 L 84 600 M 816 300 L 767 450 L 816 600" fill="none" stroke="#8aa2b8" strokeOpacity=".14" strokeWidth="2" />
              <path d="M 156 150 L 744 150 M 156 750 L 744 750 M 150 156 L 150 744 M 750 156 L 750 744" stroke="url(#roof-glow)" strokeWidth="2" />
            </g>

            <g fill="#e0f2fe">
              <circle cx="170" cy="133" r="4" /><circle cx="730" cy="133" r="4" />
              <circle cx="170" cy="767" r="4" /><circle cx="730" cy="767" r="4" />
              <circle cx="133" cy="170" r="4" /><circle cx="767" cy="170" r="4" />
              <circle cx="133" cy="730" r="4" /><circle cx="767" cy="730" r="4" />
            </g>
            <g fill="#cbd5e1" fontSize="10" fontWeight="800" letterSpacing="2">
              <text x="450" y="93" textAnchor="middle">ROOF TRUSSES</text>
              <text x="450" y="821" textAnchor="middle">ROOF TRUSSES</text>
            </g>
            <g fill="#fef3c7">
              <path d="M 117 202 l 7 -12 l 7 12 z" /><path d="M 769 202 l 7 -12 l 7 12 z" />
              <path d="M 117 698 l 7 12 l 7 -12 z" /><path d="M 769 698 l 7 12 l 7 -12 z" />
            </g>

            <g fill="#dbeafe" fillOpacity=".72" fontSize="13" fontWeight="800" letterSpacing="2">
              <text x="450" y="176" textAnchor="middle">NORTH STAND</text>
              <text x="450" y="736" textAnchor="middle">SOUTH STAND</text>
              <text x="173" y="457" textAnchor="middle" transform="rotate(-90 173 457)">WEST STAND</text>
              <text x="727" y="457" textAnchor="middle" transform="rotate(90 727 457)">EAST STAND</text>
            </g>

            <g aria-hidden="true" fill="none" stroke="#cbd5e1" strokeOpacity=".6" strokeWidth="2" strokeDasharray="5 7">
              <path d="M 160 240 V 660 M 740 240 V 660 M 240 160 H 660 M 240 740 H 660" />
              <path d="M 240 225 V 295 M 660 225 V 295 M 225 240 H 295 M 675 240 H 745" strokeOpacity=".25" />
            </g>
            <g fill="#94a3b8" fontSize="9" fontWeight="800" letterSpacing="1.5">
              <text x="450" y="192" textAnchor="middle">CENTRAL AISLE</text>
              <text x="450" y="713" textAnchor="middle">CENTRAL AISLE</text>
              <text x="191" y="456" textAnchor="middle" transform="rotate(-90 191 456)">AISLE</text>
              <text x="709" y="456" textAnchor="middle" transform="rotate(90 709 456)">AISLE</text>
            </g>

            <rect x="266" y="326" width="368" height="248" rx="34" fill="#07111e" fillOpacity=".72" stroke="#b9d1dc" strokeOpacity=".32" strokeWidth="2" />
            <rect x="280" y="340" width="340" height="220" rx="25" fill="url(#court-apron)" stroke="#a5f3fc" strokeOpacity=".82" strokeWidth="2" />
            <rect x="300" y="375" width="300" height="150" fill="url(#court-surface)" stroke="#fff7ed" strokeWidth="3" />
            <path d="M 300 450 H 600 M 330 375 V 525 M 570 375 V 525" fill="none" stroke="#fff7ed" strokeWidth="2" />
            <path d="M 450 375 V 525" stroke="#f8fafc" strokeWidth="5" />
            <g stroke="#0f3444" strokeWidth="2">
              <path d="M 450 367 V 533" />
              <path d="M 444 367 H 456 M 444 533 H 456" />
            </g>
            <rect x="328" y="400" width="5" height="100" rx="2" fill="#f8fafc" fillOpacity=".45" />
            <rect x="567" y="400" width="5" height="100" rx="2" fill="#f8fafc" fillOpacity=".45" />
            <text x="450" y="359" textAnchor="middle" fill="#e6fffb" fontSize="11" fontWeight="900" letterSpacing="2">VOLLEYBALL COURT</text>
            <text x="450" y="549" textAnchor="middle" fill="#e6fffb" fontSize="9" fontWeight="800" letterSpacing="1">TURQUOISE SAFETY APRON</text>

            <g aria-hidden="true">
              <rect x="613" y="431" width="15" height="38" rx="3" fill="#e2e8f0" />
              <path d="M 610 434 H 630 M 614 427 V 435 M 626 427 V 435" stroke="#f8fafc" strokeWidth="3" />
              <text x="638" y="454" fill="#dbeafe" fontSize="8" fontWeight="700">REFEREE</text>
              <rect x="270" y="431" width="10" height="38" rx="3" fill="#dbeafe" fillOpacity=".6" />
            </g>

            {positionedSeats.map(({ seat, category, side, point: [x, y] }) => {
              const status = getSeatStatus(seat);
              const selected = selectedSeatIds.has(seat.id) && status === 'Available';
              const unavailable = status !== 'Available';
              return (
                <circle
                  key={seat.id}
                  cx={x}
                  cy={y}
                  r={selected ? 5 : 4}
                  fill={selected ? '#10b981' : unavailable ? '#64748b' : SEAT_CATEGORY_COLORS[category]}
                  stroke={selected ? '#ecfdf5' : '#07111e'}
                  strokeWidth={selected ? 2 : 1}
                  opacity={unavailable ? '.72' : '1'}
                  role="button"
                  tabIndex={unavailable ? -1 : 0}
                  aria-label={`${sideNames[side]}, section ${seat.section}, seat ${seat.seat_number}, ${selected ? 'selected' : status.toLowerCase()}`}
                  aria-pressed={selected}
                  className={unavailable ? 'cursor-not-allowed' : 'cursor-pointer transition-[r,filter] hover:[r:6] hover:brightness-125 focus:outline-none focus:[r:6]'}
                  onClick={() => { if (!unavailable) onSeatToggle(seat); }}
                  onKeyDown={(event) => {
                    if (!unavailable && (event.key === 'Enter' || event.key === ' ')) {
                      event.preventDefault();
                      onSeatToggle(seat);
                    }
                  }}
                >
                  <title>{`${sideNames[side]} · ${category} · ${seat.section}-${seat.seat_number} · ${selected ? 'Selected' : status}`}</title>
                </circle>
              );
            })}

            <g>
              <rect x="354" y="845" width="192" height="30" rx="15" fill="#ecfeff" />
              <path d="M 378 853 V 867 M 385 853 V 867 M 392 853 V 867" stroke="#0f172a" strokeWidth="2" />
              <text x="463" y="865" textAnchor="middle" fill="#0f172a" fontSize="10" fontWeight="900" letterSpacing="1">MAIN ENTRANCE</text>
              <rect x="26" y="415" width="63" height="32" rx="10" fill="#e2e8f0" />
              <text x="57" y="435" textAnchor="middle" fill="#0f172a" fontSize="9" fontWeight="900">GATE B</text>
              <rect x="811" y="415" width="63" height="32" rx="10" fill="#e2e8f0" />
              <text x="842" y="435" textAnchor="middle" fill="#0f172a" fontSize="9" fontWeight="900">GATE C</text>
            </g>
          </svg>
        </div>
      </div>

      <footer className="flex flex-col gap-3 px-5 py-4 text-xs font-semibold text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-7">
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <span className="inline-flex items-center gap-1.5"><DoorOpen size={14} className="text-cyan-300" /> Main entrance and side gates</span>
          <span className="inline-flex items-center gap-1.5"><Lightbulb size={14} className="text-amber-300" /> Arena floodlights</span>
          <span className="inline-flex items-center gap-1.5"><Volume2 size={14} className="text-slate-300" /> Spectator bowl</span>
        </div>
        <span className="text-slate-500">Select colored seats to update your booking</span>
      </footer>
    </section>
  );
}
