import React, { useMemo, useState } from 'react';
import toast from 'react-hot-toast';

/* ─── Constants ─────────────────────────────────────────────────────────────── */
const MAX_SEATS = 10;

const SECTION_COLORS = {
  A: { bg: '#f59e0b', text: '#78350f', label: 'VIP Gold' },
  B: { bg: '#f97316', text: '#7c2d12', label: 'VIP Orange' },
  C: { bg: '#3b82f6', text: '#1e3a8a', label: 'Blue Stand' },
  D: { bg: '#10b981', text: '#064e3b', label: 'Green Stand' },
  E: { bg: '#8b5cf6', text: '#3b0764', label: 'Purple Stand' },
  F: { bg: '#ef4444', text: '#7f1d1d', label: 'Red Stand' },
};
const DEFAULT_SECTION = { bg: '#64748b', text: '#fff', label: 'General' };

const getSection = (sec) => SECTION_COLORS[String(sec || '').toUpperCase()] || DEFAULT_SECTION;
const isVip = (sec) => ['A', 'B'].includes(String(sec || '').toUpperCase());

/* Parse "A3-07" → { row: 3, num: 7 } */
const parseSeat = (sn = '') => {
  const m = String(sn).match(/[A-Za-z](\d+)-(\d+)/);
  if (m) return { row: parseInt(m[1]) || 1, num: parseInt(m[2]) || 1 };
  const digits = String(sn).match(/\d+/g) || [];
  return { row: parseInt(digits[0]) || 1, num: parseInt(digits[1]) || 1 };
};

const calcPrice = (seat, event) => {
  const p = Number(seat?.price);
  if (p > 0) return p;
  const ep = Number(event?.ticket_price) || 0;
  if (ep > 0) return seat?.seat_type === 'VIP' ? ep * 2 : ep;
  return seat?.seat_type === 'VIP' ? 50 : 20;
};

/* ─── Component ─────────────────────────────────────────────────────────────── */
const StadiumSeatMap = ({ seats, event, selectedSeats, onSeatToggle }) => {
  const [activeSection, setActiveSection] = useState(null);

  const seatList = Array.isArray(seats) ? seats : [];
  const selectedIds = useMemo(() => new Set((selectedSeats || []).map(s => s.id)), [selectedSeats]);

  /* Group by section → rows → seats */
  const sections = useMemo(() => {
    const map = {};
    for (const seat of seatList) {
      const sec = String(seat?.section || '').toUpperCase() || 'A';
      const { row, num } = parseSeat(seat.seat_number);
      if (!map[sec]) map[sec] = { rows: {} };
      if (!map[sec].rows[row]) map[sec].rows[row] = [];
      map[sec].rows[row].push({ seat, num });
    }
    for (const sec of Object.keys(map)) {
      const allSeats = Object.values(map[sec].rows).flat().map(e => e.seat);
      map[sec].allSeats = allSeats;
      map[sec].available = allSeats.filter(s => s.is_available).length;
      map[sec].rows = Object.entries(map[sec].rows)
        .sort(([a], [b]) => Number(a) - Number(b))
        .map(([rowNum, entries]) => ({
          row: Number(rowNum),
          seats: entries.sort((a, b) => a.num - b.num).map(e => e.seat),
        }));
    }
    return map;
  }, [seatList]);

  const sectionList = useMemo(() => Object.keys(sections).sort(), [sections]);
  const totalAvailable = seatList.filter(s => s.is_available).length;
  const activeData = activeSection ? sections[activeSection] : null;

  const handleSeat = (seat) => {
    if (!seat.is_available) return;
    if (!selectedIds.has(seat.id) && (selectedSeats || []).length >= MAX_SEATS) {
      toast.error(`Maximum ${MAX_SEATS} seats per booking`);
      return;
    }
    onSeatToggle?.(seat);
  };

  /* ── SECTION SELECTOR VIEW ── */
  if (!activeSection) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Stats */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <div>
            <p style={{ fontWeight: 900, fontSize: 16, color: 'inherit' }}>Choose Your Section</p>
            <p style={{ fontSize: 13, color: '#6b7280' }}>
              {totalAvailable.toLocaleString()} seats available · {(selectedSeats || []).length} selected
            </p>
          </div>
        </div>

        {/* 2×3 section buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {sectionList.map(sec => {
            const col = getSection(sec);
            const data = sections[sec];
            const price = calcPrice(data.allSeats[0], event);
            return (
              <button
                key={sec}
                onClick={() => setActiveSection(sec)}
                style={{
                  borderRadius: 16,
                  padding: '16px 8px',
                  textAlign: 'center',
                  background: col.bg + '22',
                  border: `2px solid ${col.bg}66`,
                  cursor: 'pointer',
                }}
              >
                <div style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  margin: '0 auto 8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: 20,
                  background: col.bg,
                  color: col.text,
                }}>
                  {sec}
                </div>
                <p style={{ fontSize: 11, fontWeight: 900, color: 'inherit', margin: 0 }}>{col.label}</p>
                {isVip(sec) && <p style={{ fontSize: 10, fontWeight: 700, color: '#f59e0b', margin: '2px 0 0' }}>VIP</p>}
                <p style={{ fontSize: 11, color: '#6b7280', margin: '4px 0 0' }}>${price} · {data.available} left</p>
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
          {[
            { color: '#f59e0b', label: 'VIP' },
            { color: '#3b82f6', label: 'Regular' },
            { color: '#00f5ff', label: 'Selected' },
            { color: '#374151', label: 'Taken' },
          ].map(({ color, label }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#6b7280' }}>
              <span style={{ width: 14, height: 14, borderRadius: 3, display: 'inline-block', background: color }} />
              {label}
            </div>
          ))}
        </div>
      </div>
    );
  }

  /* ── SECTION DETAIL: seat grid ── */
  const col = getSection(activeSection);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Back button */}
      <button
        onClick={() => setActiveSection(null)}
        style={{
          alignSelf: 'flex-start',
          padding: '6px 14px',
          borderRadius: 10,
          border: '1px solid #e5e7eb',
          background: '#f9fafb',
          fontSize: 13,
          fontWeight: 700,
          cursor: 'pointer',
          color: '#374151',
        }}
      >
        ← Back
      </button>

      {/* Section header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontWeight: 900,
          fontSize: 20,
          background: col.bg,
          color: col.text,
          flexShrink: 0,
        }}>
          {activeSection}
        </div>
        <div>
          <p style={{ fontWeight: 900, fontSize: 16, margin: 0, color: 'inherit' }}>Section {activeSection} — {col.label}</p>
          <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>
            {isVip(activeSection) ? '⭐ VIP · ' : ''}{activeData.available} available · ${calcPrice(activeData.allSeats[0], event)} per seat
          </p>
        </div>
      </div>

      {/* Pitch indicator */}
      <div style={{ textAlign: 'center' }}>
        <span style={{
          display: 'inline-block',
          padding: '4px 24px',
          borderRadius: '12px 12px 0 0',
          background: '#166534',
          color: 'white',
          fontSize: 11,
          fontWeight: 900,
          letterSpacing: '0.1em',
        }}>
          ⚽ PITCH — FRONT
        </span>
      </div>

      {/* Seat grid */}
      <div style={{
        background: '#0f172a',
        borderRadius: 16,
        padding: 16,
        overflowX: 'auto',
        border: '1px solid #1e293b',
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 'max-content', margin: '0 auto' }}>
          {activeData.rows.map(({ row, seats: rowSeats }) => (
            <div key={row} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 28, textAlign: 'right', fontSize: 11, fontWeight: 700, color: '#64748b', flexShrink: 0 }}>
                R{row}
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                {rowSeats.map(seat => {
                  const isSel = selectedIds.has(seat.id);
                  const avail = seat.is_available;
                  return (
                    <button
                      key={seat.id}
                      onClick={() => handleSeat(seat)}
                      disabled={!avail}
                      title={`${seat.seat_number} · ${avail ? 'Available' : 'Taken'}`}
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 5,
                        fontSize: 9,
                        fontWeight: 900,
                        border: 'none',
                        position: 'relative',
                        background: isSel ? '#00f5ff' : avail ? col.bg : '#374151',
                        color: isSel ? '#0f172a' : avail ? col.text : '#6b7280',
                        cursor: avail ? 'pointer' : 'not-allowed',
                        outline: isSel ? '2px solid #ffffff' : 'none',
                        outlineOffset: 1,
                        opacity: avail ? 1 : 0.5,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {isSel ? (
                        <span style={{ fontSize: 11, color: '#0f172a', fontWeight: 900 }}>✓</span>
                      ) : (
                        parseSeat(seat.seat_number).num
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Selection count */}
      {(selectedSeats || []).length > 0 && (
        <div style={{ textAlign: 'center', fontSize: 13, color: '#059669', fontWeight: 700 }}>
          {(selectedSeats || []).length} seat{(selectedSeats || []).length !== 1 ? 's' : ''} selected
        </div>
      )}
    </div>
  );
};

export default StadiumSeatMap;
