import React, { useMemo, useState } from 'react';
import { FiZoomIn, FiZoomOut } from 'react-icons/fi';

/* ─── Stadium geometry (aerial view) ────────────────────────────────────────── */
const CX = 450;   // stadium center X
const CY = 330;   // stadium center Y

/* Section → colour (A/B VIP gold, C/D blue, E/F purple) */
const SECTION_COLORS = {
  A: '#f59e0b', B: '#f59e0b',
  C: '#3b82f6', D: '#3b82f6',
  E: '#8b5cf6', F: '#8b5cf6',
};
const DEFAULT_COLOR = '#94a3b8';
const sectionColor = (sec) => SECTION_COLORS[String(sec || '').toUpperCase()] || DEFAULT_COLOR;
const isVipSection = (sec) => ['A', 'B'].includes(String(sec || '').toUpperCase());

/* Ring tiers: 0 = innermost (VIP, closest to pitch), 1 = middle, 2 = outer */
const TIER_OF_SECTION = { A: 0, B: 0, C: 1, D: 1, E: 2, F: 2 };
const TIER_BANDS = [
  { rx: [222, 268], ry: [164, 198] },
  { rx: [276, 324], ry: [204, 239] },
  { rx: [332, 372], ry: [245, 274] },
];

/* Pitch rectangle */
const PITCH = { x: 300, y: 245, w: 300, h: 170 };

/* ─── Helpers ───────────────────────────────────────────────────────────────── */
const toRad = (deg) => (deg * Math.PI) / 180;
const pt = (rx, ry, deg) => ({
  x: CX + rx * Math.cos(toRad(deg)),
  y: CY + ry * Math.sin(toRad(deg)),
});
const lerp = (a, b, t) => a + (b - a) * t;

/* Parse seat number e.g. "A3-07" → { section, row: 3, num: 7 } */
const parseSeat = (seatNumber = '') => {
  const m = String(seatNumber).match(/([A-Za-z])(\d+)-(\d+)/);
  if (m) return { section: m[1].toUpperCase(), row: parseInt(m[2], 10) || 1, num: parseInt(m[3], 10) || 1 };
  const digits = String(seatNumber).match(/(\d+)/g) || [];
  return { section: 'A', row: parseInt(digits[0] ?? 1, 10) || 1, num: parseInt(digits[1] ?? 1, 10) || 1 };
};

const seatSection = (seat) =>
  String(seat?.section || parseSeat(seat?.seat_number).section || '').toUpperCase();

const seatPrice = (seat, event) => {
  const configured = Number(seat?.price);
  if (Number.isFinite(configured) && seat?.price !== null && seat?.price !== '' && configured !== 0) {
    return configured;
  }
  const eventPrice = Number(event?.ticket_price) || 0;
  if (eventPrice > 0) return seat?.seat_type === 'VIP' ? eventPrice * 2 : eventPrice;
  return seat?.seat_type === 'VIP' ? 50 : 20;
};

/* Annular sector path between two elliptical bands over an angle range */
const sectorPath = (band, startDeg, endDeg) => {
  const [rxMin, rxMax] = band.rx;
  const [ryMin, ryMax] = band.ry;
  const p1 = pt(rxMax, ryMax, startDeg);
  const p2 = pt(rxMax, ryMax, endDeg);
  const p3 = pt(rxMin, ryMin, endDeg);
  const p4 = pt(rxMin, ryMin, startDeg);
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return [
    `M${p1.x},${p1.y}`,
    `A${rxMax},${ryMax} 0 ${large} 1 ${p2.x},${p2.y}`,
    `L${p3.x},${p3.y}`,
    `A${rxMin},${ryMin} 0 ${large} 0 ${p4.x},${p4.y}`,
    'Z',
  ].join(' ');
};

/* ─── Component ─────────────────────────────────────────────────────────────── */
const StadiumSeatMap = ({ seats, event, selectedSeats, onSeatToggle }) => {
  const [zoom, setZoom] = useState(1);
  const [activeSection, setActiveSection] = useState(null);
  const [hoveredSeat, setHoveredSeat] = useState(null);
  const [burstSeatId, setBurstSeatId] = useState(null);

  const seatList = Array.isArray(seats) ? seats : [];
  const selectedIds = useMemo(
    () => new Set((selectedSeats || []).map((s) => s.id)),
    [selectedSeats],
  );

  /* Group seats by section → rows → sorted seats */
  const sections = useMemo(() => {
    const map = {};
    for (const seat of seatList) {
      const sec = seatSection(seat);
      const parsed = parseSeat(seat.seat_number);
      if (!map[sec]) map[sec] = { rows: {} };
      if (!map[sec].rows[parsed.row]) map[sec].rows[parsed.row] = [];
      map[sec].rows[parsed.row].push({ seat, parsed });
    }
    for (const sec of Object.keys(map)) {
      map[sec].list = Object.values(map[sec].rows).flat();
      map[sec].rows = Object.entries(map[sec].rows)
        .sort(([a], [b]) => Number(a) - Number(b))
        .map(([rowNum, entries]) => ({
          row: Number(rowNum),
          seats: entries
            .sort((a, b) => a.parsed.num - b.parsed.num)
            .map((e) => e.seat),
        }));
    }
    return map;
  }, [seatList]);

  const sectionList = useMemo(
    () => Object.keys(sections).sort(),
    [sections],
  );

  const activeData = activeSection ? sections[activeSection] : null;

  const totalAvailable = seatList.filter((s) => s.is_available).length;
  const selectedTotal = (selectedSeats || []).reduce((sum, s) => sum + seatPrice(s, event), 0);

  const handleSeatClick = (seat) => {
    if (!seat.is_available) return;
    setBurstSeatId(seat.id);
    window.setTimeout(() => setBurstSeatId((id) => (id === seat.id ? null : id)), 320);
    onSeatToggle?.(seat);
  };

  /* Seat dot position inside a section arc: row → radial, seat num → angular */
  const dotPosition = (band, startDeg, spanDeg, rowIndex, rowCount, seatIndex, seatCount) => {
    const rx = lerp(band.rx[0], band.rx[1], (rowIndex + 0.5) / Math.max(rowCount, 1));
    const ry = lerp(band.ry[0], band.ry[1], (rowIndex + 0.5) / Math.max(rowCount, 1));
    const deg = startDeg + ((seatIndex + 0.5) / Math.max(seatCount, 1)) * spanDeg;
    return pt(rx, ry, deg);
  };

  const roofLights = Array.from({ length: 40 }, (_, i) => i);

  return (
    <div className="space-y-4">
      <style>{`
        @keyframes seatPulse { 0%, 100% { opacity: 0.7; } 50% { opacity: 1; } }
        @keyframes seatSelect {
          0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(0,245,255,0.9); }
          50% { transform: scale(1.4); box-shadow: 0 0 18px 6px rgba(0,245,255,0.8); }
          100% { transform: scale(1); box-shadow: 0 0 10px 2px rgba(0,245,255,0); }
        }
        @keyframes sectionZoomIn {
          from { transform: scale(0.8); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes stadiumGlow { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; } }
        @keyframes pitchShimmer {
          0% { transform: translateX(-340px); opacity: 0; }
          15% { opacity: 0.5; }
          85% { opacity: 0.5; }
          100% { transform: translateX(340px); opacity: 0; }
        }
        @keyframes hoverGlow {
          from { box-shadow: 0 0 0 0 rgba(255,255,255,0.85); }
          to { box-shadow: 0 0 0 8px rgba(255,255,255,0); }
        }
        @keyframes ringPulse {
          0%, 100% { box-shadow: 0 0 0 2px rgba(0,245,255,0.9), 0 0 10px rgba(0,245,255,0.7); }
          50% { box-shadow: 0 0 0 4px rgba(0,245,255,0.5), 0 0 18px rgba(0,245,255,0.9); }
        }
        .ssm-avail { animation: seatPulse 2s ease-in-out infinite; }
        .ssm-burst { animation: seatSelect 0.3s ease-out; }
        .ssm-zoom { animation: sectionZoomIn 0.25s ease-out; }
        .ssm-light { animation: stadiumGlow 3s ease-in-out infinite; }
        .ssm-shimmer { animation: pitchShimmer 4s ease-in-out infinite; }
        .ssm-seat:hover:not(:disabled) { animation: hoverGlow 0.15s ease-out; transform: scale(1.12); }
        .ssm-selected { animation: ringPulse 1.2s ease-in-out infinite; }
        .ssm-dot { transition: opacity 0.15s ease; }
        .ssm-dot:hover { stroke: #ffffff; stroke-width: 2; }
      `}</style>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Stadium Seating · 3D View</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {totalAvailable.toLocaleString()} available of {seatList.length.toLocaleString()} seats
            {activeSection && ` · Section ${activeSection}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {activeSection && (
            <button
              onClick={() => setActiveSection(null)}
              className="px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-800 text-cyan-300 border border-cyan-500/40 hover:bg-slate-700 transition"
            >
              ← Back to Stadium
            </button>
          )}
          <div className="flex overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-sm">
            <button onClick={() => setZoom((z) => Math.min(z + 0.15, 2))} aria-label="Zoom in"
              className="p-2 text-gray-300 hover:bg-slate-800 transition">
              <FiZoomIn size={17} />
            </button>
            <span className="w-px bg-slate-700" />
            <button onClick={() => setZoom((z) => Math.max(z - 0.15, 0.6))} aria-label="Zoom out"
              className="p-2 text-gray-300 hover:bg-slate-800 transition">
              <FiZoomOut size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* Stage */}
      <div
        className="overflow-auto rounded-2xl border border-slate-700"
        style={{ minHeight: 420, background: '#0a0e1a' }}
      >
        <div
          style={{ transform: `scale(${zoom})`, transformOrigin: 'top center', transition: 'transform 0.25s ease' }}
        >
          {/* ── MODE 1: aerial stadium overview ── */}
          {!activeSection && (
            <svg viewBox="0 0 900 660" className="mx-auto block w-full max-w-[880px] h-auto">
              <defs>
                <radialGradient id="ssm-night" cx="50%" cy="50%" r="70%">
                  <stop offset="0%" stopColor="#101828" />
                  <stop offset="100%" stopColor="#0a0e1a" />
                </radialGradient>
                <linearGradient id="ssm-shell" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3a4560" />
                  <stop offset="55%" stopColor="#27324a" />
                  <stop offset="100%" stopColor="#1a2338" />
                </linearGradient>
                <linearGradient id="ssm-pitch" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1eb85c" />
                  <stop offset="100%" stopColor="#116637" />
                </linearGradient>
                <linearGradient id="ssm-shine" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                  <stop offset="50%" stopColor="#ffffff" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>
                <radialGradient id="ssm-flood" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#fef9c3" stopOpacity="0" />
                </radialGradient>
                <filter id="ssm-rim-glow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="6" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
                <clipPath id="ssm-pitch-clip">
                  <rect x={PITCH.x} y={PITCH.y} width={PITCH.w} height={PITCH.h} rx="10" />
                </clipPath>
              </defs>

              {/* Night sky */}
              <rect x="0" y="0" width="900" height="660" fill="url(#ssm-night)" />

              {/* Corner floodlight glows */}
              {[[80, 70], [820, 70], [80, 590], [820, 590]].map(([x, y]) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="120" fill="url(#ssm-flood)" />
              ))}

              {/* Outer concrete shell */}
              <ellipse cx={CX} cy={CY} rx="380" ry="280" fill="url(#ssm-shell)" />
              <ellipse cx={CX} cy={CY} rx="380" ry="280" fill="none" stroke="#0f172a" strokeWidth="6" />

              {/* Roof rim with glow */}
              <ellipse
                cx={CX} cy={CY} rx="374" ry="274"
                fill="none" stroke="#e2e8f0" strokeWidth="3"
                filter="url(#ssm-rim-glow)"
              />

              {/* Roof lights around the rim */}
              {roofLights.map((i) => {
                const p = pt(374, 274, (i * 360) / 40);
                return (
                  <circle
                    key={`light-${i}`}
                    className="ssm-light"
                    cx={p.x} cy={p.y} r="3.2"
                    fill="#fde68a"
                    style={{ animationDelay: `${(i % 8) * 0.35}s` }}
                  />
                );
              })}

              {/* Section arcs + seat dots */}
              {sectionList.map((sec, i) => {
                const span = 360 / Math.max(sectionList.length, 1);
                const start = -90 + i * span;
                const color = sectionColor(sec);
                const tier = TIER_OF_SECTION[sec] ?? 2;
                const band = TIER_BANDS[tier];
                const data = sections[sec];
                const avail = data.list.filter((s) => s.is_available).length;
                const labelPt = pt(lerp(band.rx[0], band.rx[1], 0.5), lerp(band.ry[0], band.ry[1], 0.5), start + span / 2);

                return (
                  <g key={sec} onClick={() => setActiveSection(sec)} className="cursor-pointer">
                    <path
                      d={sectorPath(band, start + 1.5, start + span - 1.5)}
                      fill={color}
                      fillOpacity="0.14"
                      stroke={color}
                      strokeWidth="1.5"
                      strokeOpacity="0.7"
                      className="transition-all duration-200 hover:fill-opacity-40"
                    />
                    {/* Individual seat dots */}
                    {data.rows.map((row, rowIndex) =>
                      row.seats.map((seat, seatIndex) => {
                        const p = dotPosition(band, start + 1.5, span - 3, rowIndex, data.rows.length, seatIndex, row.seats.length);
                        const isSelected = selectedIds.has(seat.id);
                        const isAvail = seat.is_available;
                        return (
                          <circle
                            key={seat.id}
                            className={`ssm-dot ${isAvail && !isSelected ? 'ssm-avail' : ''}`}
                            cx={p.x}
                            cy={p.y}
                            r="2"
                            fill={isSelected ? '#00f5ff' : isAvail ? color : '#374151'}
                            fillOpacity={isSelected ? 1 : isAvail ? 0.95 : 0.6}
                            stroke={isSelected ? '#ffffff' : 'none'}
                            strokeWidth={isSelected ? 1 : 0}
                            style={isSelected ? { filter: 'drop-shadow(0 0 4px #00f5ff)' } : undefined}
                            onClick={(e) => { e.stopPropagation(); handleSeatClick(seat); }}
                            onMouseEnter={() => setHoveredSeat(seat)}
                            onMouseLeave={() => setHoveredSeat(null)}
                          />
                        );
                      }),
                    )}
                    {/* Section label */}
                    <circle cx={labelPt.x} cy={labelPt.y} r="17" fill="#0a0e1a" fillOpacity="0.92" stroke={color} strokeWidth="2" />
                    <text x={labelPt.x} y={labelPt.y + 5} fill="#ffffff" textAnchor="middle" fontSize="14" fontWeight="900">{sec}</text>
                    <text x={labelPt.x} y={labelPt.y + 27} fill={color} textAnchor="middle" fontSize="9" fontWeight="700">{avail} free</text>
                    {isVipSection(sec) && (
                      <text x={labelPt.x} y={labelPt.y - 20} fill="#fbbf24" textAnchor="middle" fontSize="8" fontWeight="800" letterSpacing="1">VIP</text>
                    )}
                  </g>
                );
              })}

              {/* Running track between seats and pitch */}
              <ellipse cx={CX} cy={CY} rx="205" ry="150" fill="none" stroke="#d97706" strokeWidth="9" strokeOpacity="0.85" />
              <ellipse cx={CX} cy={CY} rx="198" ry="143" fill="none" stroke="#fbbf24" strokeWidth="1" strokeOpacity="0.5" strokeDasharray="6 6" />
              <ellipse cx={CX} cy={CY} rx="212" ry="157" fill="none" stroke="#92400e" strokeWidth="1" strokeOpacity="0.6" />

              {/* Football pitch */}
              <g>
                <rect x={PITCH.x} y={PITCH.y} width={PITCH.w} height={PITCH.h} rx="10" fill="url(#ssm-pitch)" stroke="#86efac" strokeWidth="2" />
                {/* Shimmer overlay */}
                <g clipPath="url(#ssm-pitch-clip)">
                  <rect className="ssm-shimmer" x={PITCH.x} y={PITCH.y} width="90" height={PITCH.h} fill="url(#ssm-shine)" />
                </g>
                {/* Field markings */}
                <g stroke="#ffffff" strokeWidth="1.6" strokeOpacity="0.75" fill="none">
                  <line x1={CX} y1={PITCH.y + 6} x2={CX} y2={PITCH.y + PITCH.h - 6} />
                  <circle cx={CX} cy={CY} r="27" />
                  <circle cx={CX} cy={CY} r="2.5" fill="#ffffff" stroke="none" />
                  {/* Penalty boxes */}
                  <rect x={PITCH.x + 4} y={CY - 45} width="42" height="90" />
                  <rect x={PITCH.x + PITCH.w - 46} y={CY - 45} width="42" height="90" />
                  {/* Goals */}
                  <rect x={PITCH.x + 4} y={CY - 22} width="14" height="44" />
                  <rect x={PITCH.x + PITCH.w - 18} y={CY - 22} width="14" height="44" />
                  {/* Corner arcs */}
                  <path d={`M${PITCH.x + 10},${PITCH.y + 10} a10,10 0 0 0 10,-10`} />
                  <path d={`M${PITCH.x + PITCH.w - 10},${PITCH.y + 10} a10,10 0 0 1 -10,-10`} />
                  <path d={`M${PITCH.x + 10},${PITCH.y + PITCH.h - 10} a10,10 0 0 1 10,10`} />
                  <path d={`M${PITCH.x + PITCH.w - 10},${PITCH.y + PITCH.h - 10} a10,10 0 0 0 -10,10`} />
                </g>
                {/* Corner flags */}
                {[
                  [PITCH.x + 6, PITCH.y + 6, '#ef4444'],
                  [PITCH.x + PITCH.w - 6, PITCH.y + 6, '#facc15'],
                  [PITCH.x + 6, PITCH.y + PITCH.h - 6, '#facc15'],
                  [PITCH.x + PITCH.w - 6, PITCH.y + PITCH.h - 6, '#ef4444'],
                ].map(([x, y, c], idx) => (
                  <circle key={`flag-${idx}`} cx={x} cy={y} r="3" fill={c} />
                ))}
              </g>

              {/* Compass labels */}
              {[
                ['NORTH', CX, 26, ''],
                ['SOUTH', CX, 646, ''],
                ['WEST', 30, CY + 4, `rotate(-90,30,${CY + 4})`],
                ['EAST', 870, CY + 4, `rotate(90,870,${CY + 4})`],
              ].map(([label, x, y, transform]) => (
                <text key={label} x={x} y={y} fill="#64748b" textAnchor="middle" fontSize="13" fontWeight="700" letterSpacing="3" transform={transform}>
                  {label}
                </text>
              ))}

              <text x={CX} y="656" fill="#475569" textAnchor="middle" fontSize="11" fontWeight="600">
                {sectionList.length > 0 ? 'Click a section to zoom in and choose seats' : 'No seats available for this event'}
              </text>
            </svg>
          )}

          {/* ── MODE 2: section detail grid ── */}
          {activeSection && activeData && (
            <div className="ssm-zoom p-4 md:p-6" style={{ background: '#0a0e1a' }}>
              {/* Section info */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-xl"
                    style={{ background: sectionColor(activeSection), color: '#0a0e1a' }}
                  >
                    {activeSection}
                  </div>
                  <div>
                    <p className="font-black text-white text-lg">Section {activeSection}</p>
                    <p className="text-sm text-slate-400">
                      {isVipSection(activeSection) ? 'VIP' : 'Regular'} tier · ${seatPrice(activeData.list[0], event).toFixed(2)} per seat ·{' '}
                      <span className="text-emerald-400">{activeData.list.filter((s) => s.is_available).length} available</span>
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveSection(null)}
                  className="px-4 py-2 text-xs font-bold rounded-xl bg-slate-800 text-cyan-300 border border-cyan-500/40 hover:bg-slate-700 transition"
                >
                  ← Back to Stadium
                </button>
              </div>

              {/* Pitch indicator */}
              <div className="text-center mb-5">
                <div
                  className="inline-block px-6 py-2 rounded-t-2xl text-xs font-black tracking-widest text-slate-300"
                  style={{ background: '#1e293b', border: '1px solid #334155', borderBottom: 'none' }}
                >
                  ⚽ PITCH — STAGE SIDE
                </div>
              </div>

              {/* Seat grid */}
              <div className="space-y-2 overflow-x-auto pb-3">
                {activeData.rows.map(({ row, seats: rowSeats }) => (
                  <div key={row} className="flex items-center gap-3 justify-center">
                    <span className="w-9 text-right text-xs font-bold text-slate-500 flex-shrink-0">R{row}</span>
                    <div className="flex gap-1.5 flex-wrap justify-center">
                      {rowSeats.map((seat) => {
                        const isSelected = selectedIds.has(seat.id);
                        const isAvail = seat.is_available;
                        return (
                          <button
                            key={seat.id}
                            onClick={() => handleSeatClick(seat)}
                            onMouseEnter={() => setHoveredSeat(seat)}
                            onMouseLeave={() => setHoveredSeat(null)}
                            disabled={!isAvail}
                            title={`${seat.seat_number} · ${seat.seat_type} · ${isAvail ? 'Available' : 'Taken'}`}
                            className={`ssm-seat w-7 h-7 rounded-md text-[9px] font-black transition-all duration-150 ${
                              isSelected ? 'ssm-selected' : isAvail ? 'ssm-avail cursor-pointer' : 'cursor-not-allowed'
                            } ${burstSeatId === seat.id ? 'ssm-burst' : ''}`}
                            style={{
                              background: isSelected ? '#00f5ff' : isAvail ? sectionColor(activeSection) : '#374151',
                              color: isSelected ? '#0a0e1a' : isAvail ? '#0a0e1a' : '#6b7280',
                            }}
                          >
                            {parseSeat(seat.seat_number).num}
                          </button>
                        );
                      })}
                    </div>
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
          { color: '#f59e0b', label: 'VIP (A,B)' },
          { color: '#3b82f6', label: 'Regular (C,D)' },
          { color: '#8b5cf6', label: 'Regular (E,F)' },
          { color: '#00f5ff', label: 'Selected' },
          { color: '#374151', label: 'Taken' },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
            <span className="w-3.5 h-3.5 rounded-sm inline-block border border-white/20" style={{ background: color }} />
            {label}
          </div>
        ))}
      </div>

      {/* Info panel */}
      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-gray-800 p-3 text-center text-sm shadow">
        {hoveredSeat ? (
          <>
            <span className="font-bold">Seat {hoveredSeat.seat_number} · Section {hoveredSeat.section}</span>
            <span className="mx-2 text-gray-400">|</span>
            <span className={hoveredSeat.seat_type === 'VIP' ? 'text-amber-500 font-bold' : 'text-emerald-500 font-bold'}>
              {hoveredSeat.seat_type}
            </span>
            <span className="mx-2 text-gray-400">|</span>
            <span className="font-bold">${seatPrice(hoveredSeat, event).toFixed(2)}</span>
            <span className="mx-2 text-gray-400">|</span>
            <span className={hoveredSeat.is_available ? 'text-green-500' : 'text-red-500'}>
              {hoveredSeat.is_available ? '✓ Available' : '✗ Taken'}
            </span>
          </>
        ) : (
          <span className="text-gray-400 dark:text-gray-500">Hover a seat to see details</span>
        )}
        <span className="mx-2 text-gray-400">|</span>
        <span className="font-bold text-sky-600 dark:text-sky-400">{(selectedSeats || []).length} selected</span>
        <span className="mx-2 text-gray-400">|</span>
        <span className="font-bold text-amber-600 dark:text-amber-400">${selectedTotal.toFixed(2)}</span>
      </div>
    </div>
  );
};

export default StadiumSeatMap;
