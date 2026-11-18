import React, { useMemo, useState } from 'react';
import { FiZoomIn, FiZoomOut } from 'react-icons/fi';

const zoneColors = [
  { fill: '#78b834', selected: '#38bdf8' },
  { fill: '#e2483d', selected: '#38bdf8' },
  { fill: '#4097d6', selected: '#38bdf8' },
  { fill: '#f2be2f', selected: '#38bdf8' },
  { fill: '#a14bd6', selected: '#38bdf8' },
];

const rowNumber = (seat) => {
  const match = String(seat.seat_number).match(/R(\d+)/i);
  return match ? Number(match[1]) : 1;
};

const getPoint = (radius, angle) => {
  const radians = (angle * Math.PI) / 180;
  return {
    x: 400 + radius * Math.cos(radians),
    y: 400 + radius * Math.sin(radians),
  };
};

const getZonePath = (innerRadius, outerRadius, startAngle, endAngle) => {
  const startOuter = getPoint(outerRadius, startAngle);
  const endOuter = getPoint(outerRadius, endAngle);
  const startInner = getPoint(innerRadius, startAngle);
  const endInner = getPoint(innerRadius, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;

  return [
    `M ${startOuter.x} ${startOuter.y}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${endOuter.x} ${endOuter.y}`,
    `L ${endInner.x} ${endInner.y}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${startInner.x} ${startInner.y}`,
    'Z',
  ].join(' ');
};

const groupSeatsByRow = (seats) => {
  const rows = seats.reduce((result, seat) => {
    const row = rowNumber(seat);
    if (!result[row]) result[row] = [];
    result[row].push(seat);
    return result;
  }, {});

  return Object.entries(rows)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([row, rowSeats]) => ({
      row,
      seats: rowSeats.sort((a, b) => (
        String(a.seat_number).localeCompare(String(b.seat_number), undefined, { numeric: true })
      )),
    }));
};

const StadiumSeatMap = ({ seats, event, selectedSeats, onSeatToggle }) => {
  const [zoom, setZoom] = useState(1);
  const [hoveredSeat, setHoveredSeat] = useState(null);
  const isVolleyball = event?.sport_type === 'volleyball';

  const zones = useMemo(() => {
    const grouped = seats.reduce((result, seat) => {
      const name = seat.section || 'General';
      if (!result[name]) result[name] = [];
      result[name].push(seat);
      return result;
    }, {});

    return Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
      .map(([name, zoneSeats], colorIndex) => ({
        name,
        color: zoneColors[colorIndex % zoneColors.length].fill,
        seats: zoneSeats,
      }));
  }, [seats]);

  const seatingTiers = useMemo(() => ['VIP', 'Regular'].map((type) => {
    const tierZones = zones
      .map((zone) => ({
        ...zone,
        seats: zone.seats.filter((seat) => (
          type === 'VIP' ? seat.seat_type === 'VIP' : seat.seat_type !== 'VIP'
        )),
      }))
      .filter((zone) => zone.seats.length > 0);
    const totalSeats = tierZones.reduce((total, zone) => total + zone.seats.length, 0);
    let nextAngle = -90;

    const positionedZones = tierZones.map((zone) => {
      const startAngle = nextAngle;
      const endAngle = startAngle + (zone.seats.length / totalSeats) * 360;
      nextAngle = endAngle;

      return {
        ...zone,
        rows: groupSeatsByRow(zone.seats),
        startAngle,
        endAngle,
        middleAngle: (startAngle + endAngle) / 2,
      };
    });

    return type === 'VIP'
      ? { type, innerRadius: 202, outerRadius: 252, positionedZones }
      : { type, innerRadius: 276, outerRadius: 365, positionedZones };
  }).filter((tier) => tier.positionedZones.length > 0), [zones]);

  const availableCount = seats.filter((seat) => seat.is_available).length;
  const selectedIds = new Set(selectedSeats.map((seat) => seat.id));
  const price = Number(event?.ticket_price) || 0;
  const getSeatPrice = (seat) => seat.seat_type === 'VIP' ? price * 2 : price;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700 dark:text-emerald-400">Circular stadium seating plan</p>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {availableCount.toLocaleString()} available of {seats.length.toLocaleString()} seats · Choose a zone and seat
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

      <div className="overflow-auto rounded-[1.75rem] border border-slate-700 bg-[#101a24] p-2 shadow-inner sm:p-4">
        <svg
          viewBox="0 0 800 800"
          role="group"
          aria-label="Circular interactive stadium seating map with VIP seats in the front inner ring"
          className="mx-auto block h-auto w-full min-w-[520px] max-w-[820px]"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
        >
          <defs>
            <radialGradient id="stadium-bowl" cx="50%" cy="42%" r="65%">
              <stop offset="0%" stopColor="#263844" />
              <stop offset="100%" stopColor="#111923" />
            </radialGradient>
            <linearGradient id="pitch-grass" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#309e55" />
              <stop offset="100%" stopColor="#176b39" />
            </linearGradient>
            <linearGradient id="volleyball-court-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#25b8bb" />
              <stop offset="100%" stopColor="#128a96" />
            </linearGradient>
            <linearGradient id="volleyball-court-surface" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff9842" />
              <stop offset="100%" stopColor="#e66b2d" />
            </linearGradient>
            <pattern id="pitch-stripes" width="32" height="300" patternUnits="userSpaceOnUse">
              <rect width="16" height="300" fill="rgba(255,255,255,0.07)" />
            </pattern>
            <filter id="seat-shadow" x="-100%" y="-100%" width="300%" height="300%">
              <feDropShadow dx="0" dy="1" stdDeviation="1.2" floodOpacity="0.45" />
            </filter>
          </defs>

          <circle cx="400" cy="400" r="385" fill="url(#stadium-bowl)" />
          <circle cx="400" cy="400" r="370" fill="none" stroke="#a5b4bf" strokeOpacity="0.16" strokeWidth="2" />
          <circle cx="400" cy="400" r="264" fill="none" stroke="#e2e8f0" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="4 5" />
          <circle cx="400" cy="400" r="195" fill="none" stroke="#dce7ed" strokeOpacity="0.3" strokeWidth="2" />

          {seatingTiers.map((tier) => tier.positionedZones.map((zone) => {
            const availableInZone = zone.seats.filter((seat) => seat.is_available).length;
            const middle = getPoint((tier.innerRadius + tier.outerRadius) / 2, zone.middleAngle);
            const isFullCircle = zone.endAngle - zone.startAngle >= 359.5;
            const zoneColor = zoneColors[zones.findIndex((item) => item.name === zone.name)];
            const labelOffset = tier.type === 'VIP' ? -5 : 10;

            return (
              <g key={`${tier.type}-${zone.name}`}>
                {isFullCircle ? (
                  <circle
                    cx="400"
                    cy="400"
                    r={(tier.innerRadius + tier.outerRadius) / 2}
                    fill="none"
                    stroke={zone.color}
                    strokeOpacity="0.18"
                    strokeWidth={tier.outerRadius - tier.innerRadius}
                  />
                ) : (
                  <path
                    d={getZonePath(tier.innerRadius, tier.outerRadius, zone.startAngle + 0.45, zone.endAngle - 0.45)}
                    fill={zone.color}
                    fillOpacity="0.16"
                    stroke={zone.color}
                    strokeOpacity="0.55"
                    strokeWidth="2"
                  />
                )}
                {zone.rows.map((row, rowIndex) => {
                  const rowRadius = tier.innerRadius + ((rowIndex + 0.5) / zone.rows.length) * (tier.outerRadius - tier.innerRadius);
                  const start = zone.startAngle + 1.1;
                  const span = Math.max(zone.endAngle - zone.startAngle - 2.2, 0);

                  return row.seats.map((seat, seatIndex) => {
                    const seatAngle = row.seats.length === 1
                      ? start + span / 2
                      : start + (seatIndex / (row.seats.length - 1)) * span;
                    const point = getPoint(rowRadius, seatAngle);
                    const isSelected = selectedIds.has(seat.id);
                    const fill = !seat.is_available
                      ? '#57616b'
                      : isSelected
                        ? zoneColor.selected
                        : seat.seat_type === 'VIP'
                          ? '#f2be2f'
                          : zone.color;

                    return (
                      <circle
                        key={seat.id}
                        cx={point.x}
                        cy={point.y}
                        r={isSelected ? 5.4 : 4.1}
                        fill={fill}
                        stroke={isSelected ? '#ffffff' : seat.is_available ? '#ffffff' : '#3c454e'}
                        strokeWidth={isSelected ? 2 : 0.85}
                        opacity={seat.is_available ? 1 : 0.75}
                        filter="url(#seat-shadow)"
                        role="button"
                        tabIndex={seat.is_available ? 0 : -1}
                        aria-label={`${tier.type} zone ${zone.name}, row ${row.row}, seat ${seat.seat_number}, ${isSelected ? 'selected' : seat.is_available ? 'available' : 'unavailable'}`}
                        aria-pressed={isSelected}
                        className={seat.is_available ? 'cursor-pointer transition-[r,fill] hover:stroke-white focus:outline-none focus:[r:6]' : 'cursor-not-allowed'}
                        onClick={() => onSeatToggle(seat)}
                        onKeyDown={(keyboardEvent) => {
                          if (seat.is_available && (keyboardEvent.key === 'Enter' || keyboardEvent.key === ' ')) {
                            keyboardEvent.preventDefault();
                            onSeatToggle(seat);
                          }
                        }}
                        onMouseEnter={() => setHoveredSeat(seat)}
                        onMouseLeave={() => setHoveredSeat(null)}
                        onFocus={() => setHoveredSeat(seat)}
                        onBlur={() => setHoveredSeat(null)}
                      />
                    );
                  });
                })}
                <g className="pointer-events-none">
                  <circle cx={middle.x} cy={middle.y + labelOffset} r="15" fill="#111923" fillOpacity="0.95" stroke={zone.color} strokeWidth="2" />
                  <text x={middle.x} y={middle.y + labelOffset + 5} fill="#fff" textAnchor="middle" fontSize="13" fontWeight="800">
                    {zone.name}
                  </text>
                  <text x={middle.x} y={middle.y + labelOffset + 28} fill="#e2e8f0" textAnchor="middle" fontSize="10" fontWeight="600">
                    {availableInZone.toLocaleString()} open
                  </text>
                </g>
              </g>
            );
          }))}

          {isVolleyball ? (
            <g aria-label="Volleyball court">
              <rect x="252" y="306" width="296" height="188" rx="12" fill="url(#volleyball-court-area)" stroke="#a5f3fc" strokeWidth="3" />
              <rect x="284" y="340" width="232" height="120" rx="3" fill="url(#volleyball-court-surface)" stroke="#fff7ed" strokeWidth="3" />
              <g fill="none" stroke="rgba(255,255,255,0.94)" strokeWidth="2">
                <rect x="291" y="347" width="218" height="106" />
                <path d="M400 347v106M345 347v106M455 347v106" />
              </g>
              <path d="M400 336v128" stroke="#111827" strokeWidth="8" opacity="0.45" />
              <path d="M400 336v128" stroke="#f8fafc" strokeWidth="4" strokeDasharray="3 3" />
              <path d="M386 337v-12M414 337v-12" stroke="#e5e7eb" strokeWidth="4" />
              <circle cx="392" cy="330" r="4" fill="#f8fafc" />
              <circle cx="408" cy="330" r="4" fill="#f8fafc" />
              <rect x="388" y="324" width="24" height="4" rx="2" fill="#ef4444" />
              <text x="400" y="510" fill="#a5f3fc" textAnchor="middle" fontSize="9" fontWeight="800" letterSpacing="1.5">
                INDOOR VOLLEYBALL COURT
              </text>
            </g>
          ) : (
            <g aria-label="Football pitch">
              <rect x="270" y="322" width="260" height="156" rx="10" fill="url(#pitch-grass)" stroke="#ecfdf5" strokeWidth="3" />
              <rect x="270" y="322" width="260" height="156" rx="10" fill="url(#pitch-stripes)" />
              <g fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="2.2">
                <rect x="282" y="334" width="236" height="132" rx="4" />
                <path d="M400 334v132" />
                <circle cx="400" cy="400" r="24" />
                <circle cx="400" cy="400" r="2.5" fill="white" />
                <rect x="282" y="367" width="34" height="66" />
                <rect x="484" y="367" width="34" height="66" />
                <path d="M316 384a16 16 0 0 1 0 32M484 384a16 16 0 0 0 0 32" />
              </g>
              <text x="400" y="505" fill="#fff" textAnchor="middle" fontSize="10" fontWeight="800" letterSpacing="2">
                FIELD OF PLAY
              </text>
            </g>
          )}

          <g className="pointer-events-none">
            <rect x="310" y="202" width="180" height="21" rx="10.5" fill="#111923" stroke="#f2be2f" strokeOpacity="0.8" />
            <text x="400" y="216" fill="#f9d66b" textAnchor="middle" fontSize="9" fontWeight="800" letterSpacing="1">
              {isVolleyball ? 'VIP · CLOSEST TO COURT' : 'VIP · CLOSEST TO PITCH'}
            </text>
          </g>

          <g fill="#aeb9c1" fontSize="16" fontWeight="700" letterSpacing="2">
            <text x="400" y="27" textAnchor="middle">NORTH</text>
            <text x="400" y="790" textAnchor="middle">SOUTH</text>
            <text x="22" y="405" textAnchor="middle" transform="rotate(-90 22 405)">WEST</text>
            <text x="778" y="405" textAnchor="middle" transform="rotate(90 778 405)">EAST</text>
          </g>
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        {[
          ...zones.map((zone) => [zone.color, `Zone ${zone.name}`]),
          ['#f2be2f', 'VIP · Front section'],
          ['#38bdf8', 'Selected'],
          ['#57616b', 'Unavailable'],
        ].map(([color, label]) => (
          <div key={label} className="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-300">
            <span className="h-3.5 w-3.5 rounded-full border border-white shadow-sm" style={{ backgroundColor: color }} />
            {label}
          </div>
        ))}
      </div>

      {hoveredSeat && (
        <div className="rounded-xl border border-gray-200 bg-white p-3 text-center text-sm shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <span className="font-semibold">Zone {hoveredSeat.section} · Row {rowNumber(hoveredSeat)} · Seat {hoveredSeat.seat_number}</span>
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
