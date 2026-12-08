import React, { useMemo, useState } from 'react';
import { FiZoomIn, FiZoomOut } from 'react-icons/fi';

/* ─── Zone colours ──────────────────────────────────────────────────────────── */
const ZONE_COLORS = {
  A: { bg: '#f2be2f', label: 'VIP Gold',   text: '#78350f' },
  B: { bg: '#a855f7', label: 'VIP Purple', text: '#3b0764' },
  C: { bg: '#3b82f6', label: 'Regular',    text: '#1e3a8a' },
  D: { bg: '#10b981', label: 'Regular',    text: '#064e3b' },
  E: { bg: '#ef4444', label: 'Regular',    text: '#7f1d1d' },
  F: { bg: '#f97316', label: 'Regular',    text: '#7c2d12' },
};
const DEFAULT_COLOR = { bg: '#94a3b8', label: 'General', text: '#1e293b' };

/* ─── Parse seat number e.g. "A3-07" → { row: 3, num: 7 } ─────────────────── */
const parseSeat = (seatNumber = '') => {
  const m = String(seatNumber).match(/([A-Z])(\d+)-(\d+)/i);
  if (m) return { section: m[1].toUpperCase(), row: parseInt(m[2]), num: parseInt(m[3]) };
  const m2 = String(seatNumber).match(/(\d+)/g);
  return { section: 'A', row: parseInt(m2?.[0] ?? 1), num: parseInt(m2?.[1] ?? 1) };
};

const StadiumSeatMap = ({ seats, event, selectedSeats, onSeatToggle }) => {
  const [zoom, setZoom]           = useState(1);
  const [activeSection, setActiveSection] = useState(null);
  const [hoveredSeat, setHoveredSeat]     = useState(null);

  const selectedIds = useMemo(() => new Set((selectedSeats || []).map(s => s.id)), [selectedSeats]);

  /* Group seats by section */
  const sections = useMemo(() => {
    const map = {};
    for (const seat of seats) {
      const sec = seat.section?.toUpperCase() || parseSeat(seat.seat_number).section;
      if (!map[sec]) map[sec] = [];
      map[sec].push(seat);
    }
    return map;
  }, [seats]);

  const sectionNames = useMemo(() => Object.keys(sections).sort(), [sections]);

  /* When a section is active, show its rows/seats */
  const activeSeats = activeSection ? sections[activeSection] || [] : [];

  /* Group active seats into rows */
  const rows = useMemo(() => {
    if (!activeSection) return [];
    const rowMap = {};
    for (const seat of activeSeats) {
      const { row } = parseSeat(seat.seat_number);
      if (!rowMap[row]) rowMap[row] = [];
      rowMap[row].push(seat);
    }
    return Object.entries(rowMap)
      .sort(([a], [b]) => Number(a) - Number(b))
      .map(([rowNum, rowSeats]) => ({
        row: Number(rowNum),
        seats: rowSeats.sort((a, b) => parseSeat(a.seat_number).num - parseSeat(b.seat_number).num),
      }));
  }, [activeSection, activeSeats]);

  const isVolleyball = event?.sport_type === 'volleyball';

  const getSeatColor = (seat) => {
    if (selectedIds.has(seat.id)) return '#38bdf8';
    if (!seat.is_available) return '#374151';
    return (ZONE_COLORS[seat.section?.toUpperCase()] || DEFAULT_COLOR).bg;
  };

  const totalAvailable = seats.filter(s => s.is_available).length;

  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Stadium Seating</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {totalAvailable.toLocaleString()} available of {seats.length.toLocaleString()} seats
            {activeSection && ` · Section ${activeSection} selected`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {activeSection && (
            <button onClick={() => setActiveSection(null)}
              className="px-3 py-1.5 text-xs font-bold rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600">
              ← All Sections
            </button>
          )}
          <div className="flex overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <button onClick={() => setZoom(z => Math.min(z + 0.15, 2))}
              className="p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700">
              <FiZoomIn size={17}/>
            </button>
            <span className="w-px bg-gray-200 dark:bg-gray-700"/>
            <button onClick={() => setZoom(z => Math.max(z - 0.15, 0.6))}
              className="p-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700">
              <FiZoomOut size={17}/>
            </button>
          </div>
        </div>
      </div>

      {/* Main view */}
      <div className="overflow-auto rounded-2xl border border-slate-700 bg-[#0f172a] shadow-inner"
        style={{ minHeight: 420 }}>
        <div style={{ transform: `scale(${zoom})`, transformOrigin: 'top center', transition: 'transform 0.2s ease' }}>

          {/* ── OVERVIEW: circular stadium with sections ── */}
          {!activeSection && (
            <svg viewBox="0 0 700 700" className="mx-auto block w-full max-w-[680px] h-auto">
              <defs>
                <radialGradient id="bg-grad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#1e293b"/>
                  <stop offset="100%" stopColor="#0f172a"/>
                </radialGradient>
                <linearGradient id="pitch" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#16a34a"/>
                  <stop offset="100%" stopColor="#15803d"/>
                </linearGradient>
              </defs>

              {/* Background */}
              <circle cx="350" cy="350" r="340" fill="url(#bg-grad)"/>
              <circle cx="350" cy="350" r="325" fill="none" stroke="#334155" strokeWidth="2"/>

              {/* Field */}
              {isVolleyball ? (
                <g>
                  <rect x="230" y="275" width="240" height="150" rx="8" fill="#0ea5e9" stroke="#7dd3fc" strokeWidth="2"/>
                  <line x1="350" y1="275" x2="350" y2="425" stroke="white" strokeWidth="2"/>
                  <line x1="230" y1="350" x2="470" y2="350" stroke="white" strokeWidth="1.5" strokeDasharray="4"/>
                  <text x="350" y="460" fill="#7dd3fc" textAnchor="middle" fontSize="10" fontWeight="800" letterSpacing="1">VOLLEYBALL COURT</text>
                </g>
              ) : (
                <g>
                  <rect x="215" y="275" width="270" height="150" rx="8" fill="url(#pitch)" stroke="#86efac" strokeWidth="2"/>
                  <line x1="350" y1="275" x2="350" y2="425" stroke="white" strokeWidth="1.5" strokeOpacity="0.6"/>
                  <circle cx="350" cy="350" r="28" fill="none" stroke="white" strokeWidth="1.5" strokeOpacity="0.6"/>
                  <circle cx="350" cy="350" r="3" fill="white" fillOpacity="0.8"/>
                  <rect x="215" y="315" width="30" height="70" fill="none" stroke="white" strokeWidth="1.5" strokeOpacity="0.6"/>
                  <rect x="455" y="315" width="30" height="70" fill="none" stroke="white" strokeWidth="1.5" strokeOpacity="0.6"/>
                  <text x="350" y="456" fill="#86efac" textAnchor="middle" fontSize="10" fontWeight="800" letterSpacing="1.5">FIELD OF PLAY</text>
                </g>
              )}

              {/* Section arcs */}
              {sectionNames.map((sec, i) => {
                const total = sectionNames.length;
                const segAngle = 360 / total;
                const startDeg = -90 + i * segAngle;
                const endDeg   = startDeg + segAngle - 2;
                const midDeg   = (startDeg + endDeg) / 2;
                const toRad = d => d * Math.PI / 180;
                const pt = (r, d) => ({ x: 350 + r * Math.cos(toRad(d)), y: 350 + r * Math.sin(toRad(d)) });
                const inner = 155, outer = 310;
                const p1 = pt(outer, startDeg), p2 = pt(outer, endDeg);
                const p3 = pt(inner, endDeg),   p4 = pt(inner, startDeg);
                const large = segAngle > 180 ? 1 : 0;
                const path = `M${p1.x},${p1.y} A${outer},${outer} 0 ${large} 1 ${p2.x},${p2.y} L${p3.x},${p3.y} A${inner},${inner} 0 ${large} 0 ${p4.x},${p4.y} Z`;

                const col = ZONE_COLORS[sec] || DEFAULT_COLOR;
                const secSeats = sections[sec] || [];
                const avail = secSeats.filter(s => s.is_available).length;
                const isVip = ['A','B'].includes(sec);
                const labelPt = pt((inner + outer) / 2, midDeg);

                return (
                  <g key={sec} onClick={() => setActiveSection(sec)} className="cursor-pointer">
                    <path d={path} fill={col.bg} fillOpacity="0.25" stroke={col.bg} strokeWidth="2" strokeOpacity="0.8"
                      className="transition-all duration-150 hover:fill-opacity-50"/>
                    {/* Seat dots preview */}
                    {secSeats.slice(0, 40).map((seat, si) => {
                      const r = inner + 15 + (si % 4) * 20;
                      const a = startDeg + 2 + (si / Math.max(secSeats.length - 1, 1)) * (segAngle - 4);
                      const p = pt(r, a);
                      return (
                        <circle key={seat.id} cx={p.x} cy={p.y} r="3.5"
                          fill={selectedIds.has(seat.id) ? '#38bdf8' : seat.is_available ? col.bg : '#374151'}
                          fillOpacity={seat.is_available ? 0.9 : 0.4}
                        />
                      );
                    })}
                    {/* Label */}
                    <circle cx={labelPt.x} cy={labelPt.y} r="18" fill="#0f172a" fillOpacity="0.9" stroke={col.bg} strokeWidth="2"/>
                    <text x={labelPt.x} y={labelPt.y + 5} fill="white" textAnchor="middle" fontSize="14" fontWeight="900">{sec}</text>
                    <text x={labelPt.x} y={labelPt.y + 24} fill={col.bg} textAnchor="middle" fontSize="9" fontWeight="700">{avail}</text>
                    {isVip && (
                      <text x={labelPt.x} y={labelPt.y - 18} fill="#fbbf24" textAnchor="middle" fontSize="8" fontWeight="800">VIP</text>
                    )}
                  </g>
                );
              })}

              {/* Compass */}
              {[['NORTH',350,24],['SOUTH',350,685],['WEST',20,354],['EAST',680,354]].map(([label,x,y]) => (
                <text key={label} x={x} y={y} fill="#64748b" textAnchor="middle" fontSize="13" fontWeight="700" letterSpacing="2"
                  transform={label==='WEST'?`rotate(-90,${x},${y})`:label==='EAST'?`rotate(90,${x},${y})`:''}>{label}</text>
              ))}

              {/* Click hint */}
              <text x="350" y="690" fill="#475569" textAnchor="middle" fontSize="11" fontWeight="600">
                Click a section to select seats
              </text>
            </svg>
          )}

          {/* ── SECTION DETAIL: rows of seats ── */}
          {activeSection && (
            <div className="p-4 md:p-6">
              {/* Section header */}
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-lg"
                  style={{ background: (ZONE_COLORS[activeSection] || DEFAULT_COLOR).bg, color: (ZONE_COLORS[activeSection] || DEFAULT_COLOR).text }}>
                  {activeSection}
                </div>
                <div>
                  <p className="font-black text-white text-lg">Section {activeSection}</p>
                  <p className="text-sm text-slate-400">
                    {activeSeats.filter(s => s.is_available).length} available · {['A','B'].includes(activeSection) ? 'VIP' : 'Regular'} ·
                    ${['A','B'].includes(activeSection) ? '50' : '20'} per seat
                  </p>
                </div>
              </div>

              {/* Stage/pitch indicator */}
              <div className="text-center mb-4">
                <div className="inline-block px-6 py-2 rounded-t-2xl text-xs font-black tracking-widest text-slate-300"
                  style={{ background: '#1e293b', border: '1px solid #334155', borderBottom: 'none' }}>
                  {isVolleyball ? '🏐 COURT' : '⚽ PITCH'} — STAGE SIDE
                </div>
              </div>

              {/* Seat grid */}
              <div className="space-y-2 overflow-x-auto pb-2">
                {rows.map(({ row, seats: rowSeats }) => (
                  <div key={row} className="flex items-center gap-2 justify-center">
                    {/* Row label */}
                    <span className="w-8 text-right text-xs font-bold text-slate-500 flex-shrink-0">R{row}</span>
                    {/* Seats */}
                    <div className="flex gap-1.5 flex-wrap justify-center">
                      {rowSeats.map(seat => {
                        const isSelected = selectedIds.has(seat.id);
                        const col = ZONE_COLORS[seat.section?.toUpperCase()] || DEFAULT_COLOR;
                        const isAvail = seat.is_available;
                        return (
                          <button
                            key={seat.id}
                            onClick={() => isAvail && onSeatToggle(seat)}
                            onMouseEnter={() => setHoveredSeat(seat)}
                            onMouseLeave={() => setHoveredSeat(null)}
                            disabled={!isAvail}
                            title={`${seat.seat_number} · ${seat.seat_type} · ${isAvail ? 'Available' : 'Taken'}`}
                            className={`w-7 h-7 rounded-md text-[9px] font-black transition-transform ${
                              isAvail ? 'hover:scale-110 cursor-pointer' : 'cursor-not-allowed opacity-40'
                            } ${isSelected ? 'ring-2 ring-white scale-110' : ''}`}
                            style={{
                              background: isSelected ? '#38bdf8' : isAvail ? col.bg : '#374151',
                              color: isSelected ? '#0f172a' : isAvail ? col.text : '#6b7280',
                            }}
                          >
                            {parseSeat(seat.seat_number).num}
                          </button>
                        );
                      })}
                    </div>
                    <span className="w-8 text-left text-xs font-bold text-slate-500 flex-shrink-0">R{row}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-5 gap-y-2 justify-center">
        {[
          { color: '#f2be2f', label: 'VIP (A,B) · $50' },
          { color: '#3b82f6', label: 'Regular (C-F) · $20' },
          { color: '#38bdf8', label: 'Selected' },
          { color: '#374151', label: 'Taken' },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
            <span className="w-3.5 h-3.5 rounded-sm inline-block border border-white/20" style={{ background: color }}/>
            {label}
          </div>
        ))}
      </div>

      {/* Hover tooltip */}
      {hoveredSeat && (
        <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800 p-3 text-center text-sm shadow">
          <span className="font-bold">Section {hoveredSeat.section} · {hoveredSeat.seat_number}</span>
          <span className="mx-2 text-gray-400">|</span>
          <span className={hoveredSeat.seat_type === 'VIP' ? 'text-amber-500 font-bold' : 'text-emerald-500 font-bold'}>
            {hoveredSeat.seat_type}
          </span>
          <span className="mx-2 text-gray-400">|</span>
          <span className="font-bold">${hoveredSeat.seat_type === 'VIP' ? '50.00' : '20.00'}</span>
          <span className="mx-2 text-gray-400">|</span>
          <span className={hoveredSeat.is_available ? 'text-green-500' : 'text-red-500'}>
            {hoveredSeat.is_available ? '✓ Available' : '✗ Taken'}
          </span>
        </div>
      )}
    </div>
  );
};

export default StadiumSeatMap;
