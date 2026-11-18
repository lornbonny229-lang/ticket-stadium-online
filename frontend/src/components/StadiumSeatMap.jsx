import React, { useMemo, useState } from 'react';
import { FiZoomIn, FiZoomOut } from 'react-icons/fi';

const seatNumber = (seat) => {
  const match = String(seat.seat_number).match(/S(\d+)$/i);
  return match ? match[1] : seat.seat_number;
};

const rowNumber = (seat) => {
  const match = String(seat.seat_number).match(/R(\d+)/i);
  return match ? Number(match[1]) : 1;
};

const StadiumSeatMap = ({ seats, event, selectedSeats, onSeatToggle }) => {
  const [zoom, setZoom] = useState(1);
  const [hoveredSeat, setHoveredSeat] = useState(null);

  const sections = useMemo(() => {
    const grouped = seats.reduce((groups, seat) => {
      const section = seat.section || 'General';
      if (!groups[section]) groups[section] = [];
      groups[section].push(seat);
      return groups;
    }, {});

    return Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
      .map(([name, sectionSeats]) => ({
        name,
        seats: sectionSeats.sort((a, b) => rowNumber(a) - rowNumber(b) || seatNumber(a).localeCompare(seatNumber(b), undefined, { numeric: true })),
      }));
  }, [seats]);

  const availableCount = seats.filter((seat) => seat.is_available).length;
  const selectedIds = new Set(selectedSeats.map((seat) => seat.id));
  const eventPrice = Number(event?.ticket_price) || 0;

  const getSeatPrice = (seat) => seat.seat_type === 'VIP' ? eventPrice * 2 : eventPrice;

  const renderSection = (section) => {
    const rows = section.seats.reduce((grouped, seat) => {
      const row = rowNumber(seat);
      if (!grouped[row]) grouped[row] = [];
      grouped[row].push(seat);
      return grouped;
    }, {});

    const sectionAvailable = section.seats.filter((seat) => seat.is_available).length;
    const isVip = section.seats.some((seat) => seat.seat_type === 'VIP');

    return (
      <section
        key={section.name}
        className={`min-w-0 overflow-hidden rounded-2xl border ${
          isVip
            ? 'border-amber-300/40 bg-gradient-to-b from-amber-950 to-slate-950'
            : 'border-slate-600/50 bg-gradient-to-b from-slate-700 to-slate-900'
        }`}
        aria-label={`Section ${section.name}`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black ${
              isVip ? 'bg-amber-400 text-amber-950' : 'bg-emerald-400 text-emerald-950'
            }`}>{section.name}</span>
            <div className="min-w-0">
              <h3 className="truncate text-xs font-bold uppercase tracking-widest text-white">
                {isVip ? 'Premium stand' : 'Grandstand'}
              </h3>
              <p className="text-[10px] text-slate-400">Section {section.name}</p>
            </div>
          </div>
          <span className="shrink-0 text-[10px] font-medium text-slate-300">{sectionAvailable} seats</span>
        </div>

        <div className="space-y-1.5 p-2.5">
          {Object.entries(rows).map(([row, rowSeats]) => (
            <div key={row} className="flex items-center gap-1.5">
              <span className="w-5 shrink-0 text-right text-[9px] font-semibold text-slate-500">{row}</span>
              <div className="flex min-w-0 flex-1 flex-wrap justify-center gap-[3px]">
                {rowSeats.map((seat) => {
                  const isSelected = selectedIds.has(seat.id);
                  const isAvailable = Boolean(seat.is_available);
                  const color = !isAvailable
                    ? 'bg-slate-600 text-slate-400 cursor-not-allowed'
                    : isSelected
                      ? 'bg-sky-400 text-sky-950 ring-2 ring-white shadow-lg shadow-sky-400/30'
                      : seat.seat_type === 'VIP'
                        ? 'bg-amber-400 text-amber-950 hover:bg-amber-300'
                        : 'bg-emerald-400 text-emerald-950 hover:bg-emerald-300';

                  return (
                    <button
                      key={seat.id}
                      type="button"
                      onClick={() => onSeatToggle(seat)}
                      onMouseEnter={() => setHoveredSeat(seat)}
                      onMouseLeave={() => setHoveredSeat(null)}
                      onFocus={() => setHoveredSeat(seat)}
                      onBlur={() => setHoveredSeat(null)}
                      disabled={!isAvailable}
                      aria-label={`Section ${section.name}, row ${row}, seat ${seatNumber(seat)}, ${isAvailable ? isSelected ? 'selected' : 'available' : 'unavailable'}, ${seat.seat_type}`}
                      aria-pressed={isSelected}
                      title={`Section ${section.name} · Row ${row} · Seat ${seatNumber(seat)} · ${seat.seat_type} · $${getSeatPrice(seat).toFixed(2)}`}
                      className={`flex h-5 min-w-5 items-center justify-center rounded-t-md px-1 text-[8px] font-bold transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white ${color}`}
                    >
                      {seatNumber(seat)}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  };

  const topSections = sections.filter((_, index) => index === 0 || index > 3);
  const leftSection = sections[3];
  const rightSection = sections[1];
  const bottomSection = sections[2];
  const extraSections = sections.slice(4);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">Interactive seating plan</p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {availableCount.toLocaleString()} available of {seats.length.toLocaleString()} seats · Choose your section and seat
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-gray-600 shadow-sm dark:bg-gray-800 dark:text-gray-300">
            {selectedSeats.length} selected
          </span>
          <div className="flex overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <button
              type="button"
              onClick={() => setZoom((current) => Math.min(current + 0.1, 1.4))}
              className="p-2 text-gray-600 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
              aria-label="Zoom in"
            ><FiZoomIn size={17} /></button>
            <span className="w-px bg-gray-200 dark:bg-gray-700" />
            <button
              type="button"
              onClick={() => setZoom((current) => Math.max(current - 0.1, 0.8))}
              className="p-2 text-gray-600 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
              aria-label="Zoom out"
            ><FiZoomOut size={17} /></button>
          </div>
        </div>
      </div>

      <div className="overflow-auto rounded-[1.75rem] border border-slate-700 bg-[#101a24] p-3 shadow-inner sm:p-5">
        <div className="mx-auto min-w-[720px] max-w-6xl" style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}>
          <div className="rounded-[3rem] border-[10px] border-slate-700/70 bg-gradient-to-b from-slate-800 to-slate-950 p-3 shadow-[inset_0_12px_25px_rgba(0,0,0,0.35)] sm:border-[18px] sm:p-5">
            {topSections.length > 0 && (
              <div className="mb-3 grid grid-cols-2 gap-2">
                {topSections.map(renderSection)}
              </div>
            )}

            <div className="grid grid-cols-[minmax(125px,1fr)_minmax(330px,2.8fr)_minmax(125px,1fr)] items-stretch gap-2">
              <div className="flex min-w-0 items-center">{leftSection && renderSection(leftSection)}</div>

              <div className="relative flex min-h-[230px] items-center justify-center overflow-hidden rounded-[48%] border-[10px] border-slate-600 bg-gradient-to-b from-slate-700 to-slate-800 p-4 shadow-[inset_0_12px_25px_rgba(0,0,0,0.35)] sm:min-h-[280px] sm:border-[16px]">
                <div className="relative aspect-[1.75/1] w-full overflow-hidden rounded-[10%] border-2 border-white/80 bg-[#237a48] shadow-[0_0_40px_rgba(25,125,70,0.25)]">
                  <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,rgba(255,255,255,0.045)_0px,rgba(255,255,255,0.045)_34px,transparent_34px,transparent_68px)]" />
                  <svg className="absolute inset-0 h-full w-full" viewBox="0 0 700 400" fill="none" aria-label="Football pitch">
                    <g stroke="rgba(255,255,255,0.8)" strokeWidth="3">
                      <rect x="18" y="18" width="664" height="364" />
                      <path d="M350 18v364" />
                      <circle cx="350" cy="200" r="63" />
                      <circle cx="350" cy="200" r="3" fill="white" />
                      <rect x="18" y="105" width="92" height="190" />
                      <rect x="18" y="150" width="38" height="100" />
                      <rect x="590" y="105" width="92" height="190" />
                      <rect x="644" y="150" width="38" height="100" />
                      <path d="M110 160a55 55 0 0 1 0 80M590 160a55 55 0 0 0 0 80" />
                      <path d="M16 175h-10v50h10M684 175h10v50h-10" />
                    </g>
                    <g fill="rgba(255,255,255,0.9)">
                      <circle cx="76" cy="200" r="3" />
                      <circle cx="624" cy="200" r="3" />
                    </g>
                  </svg>
                  <div className="absolute inset-x-0 bottom-2 flex justify-center">
                    <span className="rounded-full bg-black/35 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.25em] text-white/90 backdrop-blur-sm">
                      Pitch · Field of play
                    </span>
                  </div>
                  <span className="absolute left-1/2 top-2 -translate-x-1/2 rounded-full bg-white/15 px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.2em] text-white/90">
                    North
                  </span>
                </div>
              </div>

              <div className="flex min-w-0 items-center">{rightSection && renderSection(rightSection)}</div>
            </div>

            {bottomSection && <div className="mt-3">{renderSection(bottomSection)}</div>}
            {extraSections.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-2">
                {extraSections.map((section) => section.name === topSections[0]?.name ? null : renderSection(section))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        {[
          ['bg-emerald-400', 'Regular available'],
          ['bg-amber-400', 'VIP available'],
          ['bg-sky-400 ring-2 ring-sky-200', 'Selected'],
          ['bg-slate-600', 'Unavailable'],
        ].map(([color, label]) => (
          <div key={label} className="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-300">
            <span className={`h-4 w-4 rounded-t-md ${color}`} />
            {label}
          </div>
        ))}
      </div>

      {hoveredSeat && (
        <div className="rounded-xl border border-gray-200 bg-white p-3 text-center text-sm shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <span className="font-semibold">Section {hoveredSeat.section} · Row {rowNumber(hoveredSeat)} · Seat {seatNumber(hoveredSeat)}</span>
          <span className="mx-2 text-gray-400">|</span>
          <span className={hoveredSeat.seat_type === 'VIP' ? 'font-semibold text-amber-600 dark:text-amber-400' : 'font-semibold text-emerald-700 dark:text-emerald-400'}>
            {hoveredSeat.seat_type}
          </span>
          <span className="mx-2 text-gray-400">|</span>
          <span className="font-semibold">${getSeatPrice(hoveredSeat).toFixed(2)}</span>
        </div>
      )}
    </div>
  );
};

export default StadiumSeatMap;
