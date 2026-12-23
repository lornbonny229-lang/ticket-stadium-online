import React, { useState, useEffect } from 'react';
import {
  AreaChart, Area, BarChart, Bar, RadialBarChart, RadialBar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell
} from 'recharts';
import AdminLayout from '../../layouts/AdminLayout';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import { getDashboardStats } from '../../services/adminService';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { FiMail } from 'react-icons/fi';

/* ─────────────────────────────────────────────────────────────────
   SVG: Stadium aerial top-down view decoration
───────────────────────────────────────────────────────────────── */
const StadiumSVG = () => (
  <svg viewBox="0 0 400 200" className="w-full h-full opacity-100" fill="none">
    {/* Outer stadium shell */}
    <ellipse cx="200" cy="100" rx="195" ry="95" fill="#1e3a2f" stroke="#4ade80" strokeWidth="3"/>
    {/* Inner seating tier */}
    <ellipse cx="200" cy="100" rx="165" ry="78" fill="#166534" stroke="#86efac" strokeWidth="1.5"/>
    {/* Pitch */}
    <ellipse cx="200" cy="100" rx="130" ry="60" fill="#15803d"/>
    {/* Pitch markings */}
    <ellipse cx="200" cy="100" rx="130" ry="60" fill="none" stroke="#4ade80" strokeWidth="1.5"/>
    {/* Center circle */}
    <circle cx="200" cy="100" r="22" fill="none" stroke="#4ade80" strokeWidth="1.5"/>
    {/* Center spot */}
    <circle cx="200" cy="100" r="2.5" fill="#4ade80"/>
    {/* Halfway line */}
    <line x1="200" y1="40" x2="200" y2="160" stroke="#4ade80" strokeWidth="1.5"/>
    {/* Left penalty box */}
    <rect x="70" y="75" width="40" height="50" fill="none" stroke="#4ade80" strokeWidth="1.5"/>
    {/* Left goal */}
    <rect x="70" y="88" width="12" height="24" fill="none" stroke="#86efac" strokeWidth="1.5"/>
    {/* Left penalty arc */}
    <path d="M110 88 Q130 100 110 112" fill="none" stroke="#4ade80" strokeWidth="1.5"/>
    {/* Right penalty box */}
    <rect x="290" y="75" width="40" height="50" fill="none" stroke="#4ade80" strokeWidth="1.5"/>
    {/* Right goal */}
    <rect x="318" y="88" width="12" height="24" fill="none" stroke="#86efac" strokeWidth="1.5"/>
    {/* Right penalty arc */}
    <path d="M290 88 Q270 100 290 112" fill="none" stroke="#4ade80" strokeWidth="1.5"/>
    {/* Corner arcs */}
    <path d="M70 40 Q78 40 78 48" fill="none" stroke="#4ade80" strokeWidth="1"/>
    <path d="M330 40 Q322 40 322 48" fill="none" stroke="#4ade80" strokeWidth="1"/>
    <path d="M70 160 Q78 160 78 152" fill="none" stroke="#4ade80" strokeWidth="1"/>
    <path d="M330 160 Q322 160 322 152" fill="none" stroke="#4ade80" strokeWidth="1"/>
    {/* Floodlight towers */}
    <circle cx="40"  cy="30"  r="6" fill="#fbbf24" opacity="0.9"/>
    <circle cx="360" cy="30"  r="6" fill="#fbbf24" opacity="0.9"/>
    <circle cx="40"  cy="170" r="6" fill="#fbbf24" opacity="0.9"/>
    <circle cx="360" cy="170" r="6" fill="#fbbf24" opacity="0.9"/>
    {/* Light beams */}
    <line x1="40"  y1="30"  x2="130" y2="90"  stroke="#fbbf24" strokeWidth="0.8" opacity="0.3"/>
    <line x1="360" y1="30"  x2="270" y2="90"  stroke="#fbbf24" strokeWidth="0.8" opacity="0.3"/>
    <line x1="40"  y1="170" x2="130" y2="110" stroke="#fbbf24" strokeWidth="0.8" opacity="0.3"/>
    <line x1="360" y1="170" x2="270" y2="110" stroke="#fbbf24" strokeWidth="0.8" opacity="0.3"/>
  </svg>
);

/* ─────────────────────────────────────────────────────────────────
   Seat tier occupancy — stadium cross-section style
───────────────────────────────────────────────────────────────── */
const SeatTierBar = ({ label, pct, color, total }) => (
  <div className="mb-4">
    <div className="flex justify-between items-center mb-1.5">
      <span className="text-xs font-semibold text-gray-300">{label}</span>
      <div className="flex items-center gap-3">
        <span className="text-xs text-gray-400">{total} seats</span>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: color + '33', color }}>
          {pct}% full
        </span>
      </div>
    </div>
    <div className="h-3 bg-white/10 rounded-full overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-1000 relative overflow-hidden"
        style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}99, ${color})` }}
      >
        <div className="absolute inset-0 bg-white/20 animate-pulse rounded-full" style={{ animationDuration: '2s' }}/>
      </div>
    </div>
  </div>
);

/* ─────────────────────────────────────────────────────────────────
   Status pill
───────────────────────────────────────────────────────────────── */
const StatusPill = ({ status }) => {
  const map = {
    confirmed: { bg: '#052e1633', color: '#4ade80', label: 'Confirmed' },
    pending:   { bg: '#451a0333', color: '#fbbf24', label: 'Pending'   },
    cancelled: { bg: '#450a0a33', color: '#f87171', label: 'Cancelled' },
  };
  const s = map[status] || map.pending;
  return (
    <span className="px-2.5 py-1 rounded-full text-xs font-bold capitalize"
      style={{ background: s.bg, color: s.color, border: `1px solid ${s.color}44` }}>
      {s.label}
    </span>
  );
};

/* ─────────────────────────────────────────────────────────────────
   Custom chart tooltip
───────────────────────────────────────────────────────────────── */
const ChartTip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0a1628] border border-[#4ade80]/30 rounded-xl px-4 py-3 shadow-2xl text-sm">
      <p className="text-[#4ade80] font-bold mb-2">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="font-semibold" style={{ color: p.color }}>
          {p.name}: {p.name.toLowerCase().includes('rev') ? `$${Number(p.value).toLocaleString()}` : p.value}
        </p>
      ))}
    </div>
  );
};

/* ─────────────────────────────────────────────────────────────────
   Main Dashboard
───────────────────────────────────────────────────────────────── */
const AdminDashboard = () => {
  const [stats, setStats]               = useState(null);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const [messages, setMessages]         = useState([]);
  const [unreadCount, setUnreadCount]   = useState(0);
  const [msgLoading, setMsgLoading]     = useState(false);
  const [expandedMsg, setExpandedMsg]   = useState(null);
  const navigate = useNavigate();

  useEffect(() => { fetchStats(); fetchMessages(); }, []);

  const fetchMessages = async () => {
    setMsgLoading(true);
    try {
      const res = await api.get('/admin/contact-messages');
      setMessages(res.data?.data?.messages || []);
      setUnreadCount(res.data?.data?.unread || 0);
    } catch { /* silent */ }
    setMsgLoading(false);
  };

  const handleMarkRead = async (id) => {
    try {
      await api.put(`/admin/contact-messages/${id}/read`);
      setMessages(prev => prev.map(m => m.id === id ? { ...m, is_read: true } : m));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch { /* silent */ }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this message?')) return;
    try {
      await api.delete(`/admin/contact-messages/${id}`);
      const deleted = messages.find(m => m.id === id);
      setMessages(prev => prev.filter(m => m.id !== id));
      if (deleted && !deleted.is_read) setUnreadCount(prev => Math.max(0, prev - 1));
      if (expandedMsg === id) setExpandedMsg(null);
    } catch { /* silent */ }
  };

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: err } = await getDashboardStats();
      if (err) setError(err);
      else setStats(data?.data || data);
    } catch { setError('Failed to load stats'); }
    finally { setLoading(false); }
  };

  /* ── chart data ── */
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  const revenueData = (() => {
    const base = MONTHS.slice(0, 6).map(m => ({ month: m, revenue: 0, bookings: 0 }));
    stats?.monthly_revenue?.forEach(item => {
      const i = base.findIndex(b => b.month === MONTHS[item.month - 1]);
      if (i >= 0) base[i].revenue = parseFloat(item.total || 0);
    });
    stats?.monthly_bookings?.forEach(item => {
      const i = base.findIndex(b => b.month === MONTHS[item.month - 1]);
      if (i >= 0) base[i].bookings = item.count || 0;
    });
    return base;
  })();

  const eventTypeData = [
    { name: 'Football',   value: 45, fill: '#4ade80' },
    { name: 'Concerts',   value: 25, fill: '#60a5fa' },
    { name: 'Athletics',  value: 15, fill: '#fbbf24' },
    { name: 'Basketball', value: 10, fill: '#a78bfa' },
    { name: 'Others',     value: 5,  fill: '#f87171' },
  ];

  const ticketData = [
    { event: 'AFF Final',    vip: 120, regular: 580 },
    { event: 'SEA Games',    vip: 200, regular: 800 },
    { event: 'K-Pop Fest',   vip: 300, regular: 700 },
    { event: 'Athletics',    vip: 60,  regular: 340 },
    { event: 'Boxing Night', vip: 90,  regular: 410 },
  ];

  const radialData = [
    { name: 'Tickets Sold', value: stats?.tickets_sold   || 0,  fill: '#4ade80' },
    { name: 'Bookings',     value: stats?.total_bookings || 0,  fill: '#60a5fa' },
    { name: 'Users',        value: stats?.total_users    || 0,  fill: '#fbbf24' },
  ];

  const recentBookings = (stats?.recent_bookings || []).map(b => ({
    id:       b.booking_number || `#BK${String(b.id).padStart(4,'0')}`,
    customer: b.user_name  || 'N/A',
    event:    b.event_name || 'N/A',
    amount:   parseFloat(b.total_amount || 0),
    status:   b.booking_status || 'pending',
    method:   b.payment_method || '—',
    date:     b.booking_date
      ? new Date(b.booking_date).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' })
      : '—',
  }));

  const upcomingEvents = stats?.upcoming_events || [];

  /* ── stat cards ── */
  const statCards = [
    { label: 'Total Fans',     value: (stats?.total_users    || 0).toLocaleString(), icon: '👥', color: '#4ade80', sub: 'Registered' },
    { label: 'Live Events',    value: (stats?.total_events   || 0).toLocaleString(), icon: '🏟️', color: '#60a5fa', sub: 'Scheduled'  },
    { label: 'Stadiums',       value: (stats?.total_stadiums || 0).toLocaleString(), icon: '🗼', color: '#fbbf24', sub: 'Active venues' },
    { label: 'Total Bookings', value: (stats?.total_bookings || 0).toLocaleString(), icon: '🎫', color: '#a78bfa', sub: 'All time'   },
    { label: 'Tickets Sold',   value: (stats?.tickets_sold   || 0).toLocaleString(), icon: '✅', color: '#34d399', sub: 'Confirmed'  },
    {
      label: 'Revenue',
      value: `$${parseFloat(stats?.total_revenue || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: '💰', color: '#fb923c', sub: 'Completed'
    },
    {
      label: 'Messages',
      value: unreadCount > 0 ? `${unreadCount} new` : (messages.length || 0).toString(),
      icon: '✉️', color: '#38bdf8', sub: 'From customers',
      onClick: () => document.getElementById('contact-messages-section')?.scrollIntoView({ behavior: 'smooth' }),
      pulse: unreadCount > 0,
    },
  ];

  /* ── colours & fonts shared ── */
  const dark  = '#020c08';
  const card  = '#071a0f';
  const cardBorder = '#1a4a2a';

  return (
    <AdminLayout>
      <div className="space-y-6 pb-10" style={{ background: '#020d07', minHeight: '100vh', margin: '-1.5rem', padding: '1.5rem' }}>

        {/* ══════════════════════════════════════════════════════════════
            HERO BANNER — Stadium aerial view
        ══════════════════════════════════════════════════════════════ */}
        <div className="relative overflow-hidden rounded-3xl shadow-2xl"
          style={{ background: 'linear-gradient(135deg, #0a2a1a 0%, #052e16 40%, #0a1628 100%)', minHeight: 220 }}>

          {/* Stadium SVG background */}
          <div className="absolute right-0 top-0 bottom-0 w-2/5 opacity-25 pointer-events-none">
            <StadiumSVG />
          </div>

          {/* Gold arc top border */}
          <div className="absolute top-0 left-0 right-0 h-1 rounded-t-3xl"
            style={{ background: 'linear-gradient(90deg, #fbbf24, #f59e0b, #fbbf24)' }} />

          <div className="relative z-10 p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              {/* Stadium name badge */}
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-4 text-xs font-bold tracking-widest uppercase"
                style={{ background: '#fbbf2422', color: '#fbbf24', border: '1px solid #fbbf2444' }}>
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                Live · Stadium Control Center
              </div>

              <h1 className="text-3xl md:text-4xl font-black text-white mb-2 tracking-tight">
                🏟️ Stadium <span style={{ color: '#4ade80' }}>Dashboard</span>
              </h1>
              <p className="text-gray-400 text-sm max-w-md">
                Full venue management — tickets, bookings, events &amp; revenue — all in one place.
              </p>

              {/* Live stats strip */}
              <div className="flex flex-wrap gap-4 mt-5">
                {[
                  { label: 'Online Users',   val: '12', icon: '🟢' },
                  { label: 'Today Bookings', val: recentBookings.length, icon: '🎫' },
                  { label: 'Upcoming',       val: upcomingEvents.length, icon: '📅' },
                ].map((s, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold"
                    style={{ background: '#ffffff0d', border: '1px solid #ffffff1a', color: '#d1fae5' }}>
                    <span>{s.icon}</span>
                    <span className="text-white font-bold">{s.val}</span>
                    <span className="text-gray-400">{s.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col gap-3 min-w-max">
              <button onClick={fetchStats}
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105 active:scale-95"
                style={{ background: '#4ade8022', color: '#4ade80', border: '1px solid #4ade8044' }}>
                🔄 Refresh Data
              </button>
              <button onClick={() => navigate('/admin/events/create')}
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all hover:scale-105 active:scale-95"
                style={{ background: 'linear-gradient(135deg, #fbbf24, #f59e0b)', color: '#1a0500' }}>
                ➕ New Event
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl px-5 py-4 text-sm font-semibold flex items-center gap-3"
            style={{ background: '#450a0a33', color: '#f87171', border: '1px solid #f8717133' }}>
            ⚠️ {error}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            STAT CARDS
        ══════════════════════════════════════════════════════════════ */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-7 gap-4">
          {statCards.map((c, i) => (
            <div key={i}
              onClick={c.onClick}
              className={`relative overflow-hidden rounded-2xl p-5 flex flex-col gap-1 hover:-translate-y-1 transition-all duration-300 group ${c.onClick ? 'cursor-pointer' : 'cursor-default'}`}
              style={{ background: card, border: `1px solid ${c.color}33` }}>

              {/* Glow orb */}
              <div className="absolute -top-6 -right-6 w-20 h-20 rounded-full opacity-20 group-hover:opacity-40 transition-opacity blur-xl"
                style={{ background: c.color }} />

              {/* Icon ring */}
              <div className="relative w-11 h-11 rounded-xl flex items-center justify-center text-xl mb-2"
                style={{ background: c.color + '22', border: `1px solid ${c.color}44` }}>
                {c.icon}
                {c.pulse && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500 border-2 border-gray-900 animate-pulse"/>
                )}
              </div>

              <p className="text-2xl font-black text-white leading-none">{c.value}</p>
              <p className="text-xs font-bold" style={{ color: c.color }}>{c.label}</p>
              <p className="text-xs text-gray-500">{c.sub}</p>

              {/* Bottom accent line */}
              <div className="absolute bottom-0 left-0 right-0 h-0.5 rounded-b-2xl opacity-60"
                style={{ background: c.color }} />
            </div>
          ))}
        </div>

        {/* ══════════════════════════════════════════════════════════════
            MAIN CHARTS ROW
        ══════════════════════════════════════════════════════════════ */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Revenue & Bookings — 2/3 */}
          <div className="lg:col-span-2 rounded-2xl p-6" style={{ background: card, border: `1px solid ${cardBorder}` }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-white">Revenue &amp; Bookings</h3>
                <p className="text-xs text-gray-500 mt-0.5">Last 6 months performance</p>
              </div>
              <div className="flex gap-3 text-xs">
                <span className="flex items-center gap-1.5 text-green-400"><span className="w-3 h-3 rounded-full bg-green-400"/><span>Revenue</span></span>
                <span className="flex items-center gap-1.5 text-blue-400"><span className="w-3 h-3 rounded-full bg-blue-400"/><span>Bookings</span></span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={revenueData} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gR" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor="#4ade80" stopOpacity={0.4}/>
                    <stop offset="100%" stopColor="#4ade80" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="gB" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"   stopColor="#60a5fa" stopOpacity={0.4}/>
                    <stop offset="100%" stopColor="#60a5fa" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a4a2a" opacity={0.5}/>
                <XAxis dataKey="month" stroke="#374151" tick={{ fill: '#6b7280', fontSize: 12 }}/>
                <YAxis stroke="#374151" tick={{ fill: '#6b7280', fontSize: 11 }}/>
                <Tooltip content={<ChartTip />}/>
                <Area type="monotone" dataKey="revenue"  name="Revenue"  stroke="#4ade80" fill="url(#gR)" strokeWidth={2.5}/>
                <Area type="monotone" dataKey="bookings" name="Bookings" stroke="#60a5fa" fill="url(#gB)" strokeWidth={2.5}/>
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Stadium Occupancy — 1/3 */}
          <div className="rounded-2xl p-6" style={{ background: card, border: `1px solid ${cardBorder}` }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-white">Seat Occupancy</h3>
                <p className="text-xs text-gray-500 mt-0.5">By stadium</p>
              </div>
              <span className="text-2xl">🏟️</span>
            </div>
            <SeatTierBar label="Olympic National"        pct={82} total="50,000" color="#4ade80"/>
            <SeatTierBar label="Independence Stadium"    pct={67} total="35,000" color="#60a5fa"/>
            <SeatTierBar label="Phnom Penh Sports Cmplx" pct={45} total="20,000" color="#fbbf24"/>

            {/* Mini stadium cross-section decoration */}
            <div className="mt-5 pt-4 border-t" style={{ borderColor: cardBorder }}>
              <p className="text-xs text-gray-500 mb-3 font-semibold uppercase tracking-wider">Section Legend</p>
              <div className="grid grid-cols-3 gap-2 text-center">
                {[
                  { label: 'VIP',     color: '#fbbf24', seats: 'A–B' },
                  { label: 'Regular', color: '#4ade80', seats: 'C–E' },
                  { label: 'General', color: '#60a5fa', seats: 'F–H' },
                ].map((s, i) => (
                  <div key={i} className="rounded-xl py-2 px-1"
                    style={{ background: s.color + '15', border: `1px solid ${s.color}33` }}>
                    <p className="text-xs font-bold" style={{ color: s.color }}>{s.label}</p>
                    <p className="text-xs text-gray-500">Sec {s.seats}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════
            SECOND CHARTS ROW
        ══════════════════════════════════════════════════════════════ */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Ticket Sales Bar Chart */}
          <div className="rounded-2xl p-6" style={{ background: card, border: `1px solid ${cardBorder}` }}>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-base font-bold text-white">Ticket Sales by Event</h3>
                <p className="text-xs text-gray-500 mt-0.5">VIP vs Regular</p>
              </div>
              <span className="text-2xl">🎟️</span>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={ticketData} barSize={14} margin={{ top: 5, right: 5, left: 0, bottom: 45 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a4a2a" opacity={0.5}/>
                <XAxis dataKey="event" stroke="#374151" tick={{ fill: '#6b7280', fontSize: 10 }} angle={-30} textAnchor="end"/>
                <YAxis stroke="#374151" tick={{ fill: '#6b7280', fontSize: 11 }}/>
                <Tooltip content={<ChartTip />}/>
                <Legend wrapperStyle={{ fontSize: 12, color: '#9ca3af' }}/>
                <Bar dataKey="vip"     name="VIP"     fill="#fbbf24" radius={[6,6,0,0]}/>
                <Bar dataKey="regular" name="Regular" fill="#4ade80" radius={[6,6,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Event Types + Quick Actions */}
          <div className="flex flex-col gap-5">

            {/* Event type distribution */}
            <div className="rounded-2xl p-6 flex-1" style={{ background: card, border: `1px solid ${cardBorder}` }}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-white">Event Distribution</h3>
                  <p className="text-xs text-gray-500 mt-0.5">By category</p>
                </div>
                <span className="text-2xl">📊</span>
              </div>
              <div className="space-y-2">
                {eventTypeData.map((e, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: e.fill }}/>
                    <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: '#ffffff0d' }}>
                      <div className="h-full rounded-full" style={{ width: `${e.value}%`, background: e.fill + 'bb' }}/>
                    </div>
                    <span className="text-xs font-semibold w-10 text-right" style={{ color: e.fill }}>{e.value}%</span>
                    <span className="text-xs text-gray-400 w-16">{e.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="rounded-2xl p-5" style={{ background: 'linear-gradient(135deg, #052e16, #0a1628)', border: `1px solid #fbbf2433` }}>
              <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: '#fbbf24' }}>
                ⚡ Quick Actions
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { label: 'New Event',   icon: '📅', path: '/admin/events/create',   col: '#4ade80' },
                  { label: 'New Stadium', icon: '🏟️', path: '/admin/stadiums/create', col: '#60a5fa' },
                  { label: 'Bookings',    icon: '📋', path: '/admin/bookings',         col: '#fbbf24' },
                  { label: 'Reports',     icon: '📊', path: '/admin/reports',          col: '#a78bfa' },
                  { label: 'Users',       icon: '👥', path: '/admin/users',            col: '#34d399' },
                  { label: 'Settings',    icon: '⚙️', path: '/admin/settings',        col: '#fb923c' },
                ].map((a, i) => (
                  <button key={i} onClick={() => navigate(a.path)}
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95"
                    style={{ background: a.col + '15', color: a.col, border: `1px solid ${a.col}33` }}>
                    <span className="text-base">{a.icon}</span>
                    {a.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ══════════════════════════════════════════════════════════════
            UPCOMING EVENTS
        ══════════════════════════════════════════════════════════════ */}
        {upcomingEvents.length > 0 && (
          <div className="rounded-2xl overflow-hidden" style={{ background: card, border: `1px solid ${cardBorder}` }}>
            {/* Header */}
            <div className="px-6 py-4 flex items-center justify-between"
              style={{ borderBottom: `1px solid ${cardBorder}`, background: '#071a0f' }}>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                🏟️ <span style={{ color: '#4ade80' }}>Upcoming</span>&nbsp;Events
              </h3>
              <button onClick={() => navigate('/admin/events')}
                className="text-xs font-bold px-3 py-1.5 rounded-lg transition-all hover:scale-105"
                style={{ color: '#4ade80', background: '#4ade8015', border: '1px solid #4ade8033' }}>
                View All →
              </button>
            </div>

            <div className="divide-y" style={{ borderColor: cardBorder }}>
              {upcomingEvents.map((ev, i) => (
                <div key={i} className="px-6 py-4 flex items-center gap-4 transition-colors hover:bg-white/5">
                  {/* Index badge */}
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black flex-shrink-0"
                    style={{ background: '#4ade8022', color: '#4ade80', border: '1px solid #4ade8033' }}>
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-white truncate">{ev.event_name}</p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {ev.stadium?.stadium_name || '—'} &bull;{' '}
                      {ev.event_date ? new Date(ev.event_date).toLocaleDateString('en-GB', { day:'2-digit', month:'short', year:'numeric' }) : '—'}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-black" style={{ color: '#4ade80' }}>${parseFloat(ev.ticket_price || 0).toFixed(2)}</p>
                    <p className="text-xs text-gray-500">per seat</p>
                  </div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full flex-shrink-0"
                    style={{ background: '#4ade8022', color: '#4ade80', border: '1px solid #4ade8044' }}>
                    {ev.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            RECENT BOOKINGS TABLE
        ══════════════════════════════════════════════════════════════ */}
        <div className="rounded-2xl overflow-hidden" style={{ background: card, border: `1px solid ${cardBorder}` }}>
          {/* Table header */}
          <div className="px-6 py-4 flex items-center justify-between"
            style={{ borderBottom: `1px solid ${cardBorder}`, background: '#071a0f' }}>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              🎫 <span style={{ color: '#fbbf24' }}>Recent</span>&nbsp;Bookings
            </h3>
            <button onClick={() => navigate('/admin/bookings')}
              className="text-xs font-bold px-3 py-1.5 rounded-lg transition-all hover:scale-105"
              style={{ color: '#fbbf24', background: '#fbbf2415', border: '1px solid #fbbf2433' }}>
              View All →
            </button>
          </div>

          {recentBookings.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-3">🎫</div>
              <p className="text-gray-500 font-medium">No bookings yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ background: '#0a2a1a' }}>
                    {['Booking ID','Customer','Event','Amount','Payment','Status','Date','Action'].map(h => (
                      <th key={h} className="px-5 py-3 text-left text-xs font-bold uppercase tracking-wider"
                        style={{ color: '#6b7280', borderBottom: `1px solid ${cardBorder}` }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.map((b, i) => (
                    <tr key={i} className="transition-colors hover:bg-white/5"
                      style={{ borderBottom: `1px solid ${cardBorder}` }}>

                      <td className="px-5 py-3.5 font-mono font-bold" style={{ color: '#4ade80' }}>
                        {b.id}
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0"
                            style={{ background: 'linear-gradient(135deg, #4ade80, #059669)', color: '#020c08' }}>
                            {b.customer.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-gray-200 font-medium truncate max-w-[110px]">{b.customer}</span>
                        </div>
                      </td>

                      <td className="px-5 py-3.5 text-gray-300 max-w-[160px] truncate">{b.event}</td>

                      <td className="px-5 py-3.5 font-black text-white">${b.amount.toFixed(2)}</td>

                      <td className="px-5 py-3.5 text-gray-400">{b.method}</td>

                      <td className="px-5 py-3.5"><StatusPill status={b.status}/></td>

                      <td className="px-5 py-3.5 text-gray-400 whitespace-nowrap">{b.date}</td>

                      <td className="px-5 py-3.5">
                        <button onClick={() => navigate('/admin/bookings')}
                          className="text-xs font-bold px-3 py-1.5 rounded-lg transition-all hover:scale-105"
                          style={{ color: '#4ade80', background: '#4ade8015', border: '1px solid #4ade8033' }}>
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ══════════════════════════════════════════════════════════════
            CONTACT MESSAGES
        ══════════════════════════════════════════════════════════════ */}
        <div id="contact-messages-section" className="rounded-2xl overflow-hidden" style={{ background: card, border: `1px solid ${cardBorder}` }}>
          {/* Header */}
          <div className="px-6 py-4 flex items-center justify-between"
            style={{ borderBottom: `1px solid ${cardBorder}`, background: '#071a0f' }}>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              ✉️ <span style={{ color: '#38bdf8' }}>Contact</span>&nbsp;Messages
              {unreadCount > 0 && (
                <span className="ml-1 px-2 py-0.5 rounded-full text-xs font-black animate-pulse"
                  style={{ background: '#ef444420', color: '#f87171', border: '1px solid #ef444433' }}>
                  {unreadCount} new
                </span>
              )}
            </h3>
            <button onClick={fetchMessages}
              className="text-xs font-bold px-3 py-1.5 rounded-lg transition-all hover:scale-105"
              style={{ color: '#38bdf8', background: '#38bdf815', border: '1px solid #38bdf833' }}>
              ↻ Refresh
            </button>
          </div>

          {msgLoading ? (
            <div className="flex justify-center py-10"><LoadingSpinner size="md"/></div>
          ) : messages.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-3">📭</div>
              <p className="text-gray-500 font-medium">No messages yet</p>
              <p className="text-xs text-gray-600 mt-1">Messages from the Contact Us page will appear here</p>
            </div>
          ) : (
            <div className="divide-y" style={{ borderColor: cardBorder }}>
              {messages.map(msg => (
                <div key={msg.id}
                  className="px-6 py-4 transition-colors"
                  style={{ background: !msg.is_read ? '#38bdf808' : 'transparent' }}>
                  <div className="flex items-start justify-between gap-4">
                    {/* Left — sender info */}
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      {/* Avatar */}
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm flex-shrink-0"
                        style={{ background: !msg.is_read ? '#38bdf820' : '#ffffff10', color: !msg.is_read ? '#38bdf8' : '#6b7280' }}>
                        {msg.name?.[0]?.toUpperCase() || '?'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-black text-white text-sm">{msg.name}</span>
                          {!msg.is_read && (
                            <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: '#38bdf8' }}/>
                          )}
                          {msg.subject && (
                            <span className="text-xs px-2 py-0.5 rounded-full"
                              style={{ background: '#38bdf815', color: '#38bdf8', border: '1px solid #38bdf833' }}>
                              {msg.subject}
                            </span>
                          )}
                        </div>
                        <a href={`mailto:${msg.email}`}
                          className="text-xs text-gray-400 hover:text-blue-400 transition-colors">{msg.email}</a>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {new Date(msg.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </p>
                        {/* Message preview / expanded */}
                        <p className={`text-sm text-gray-300 mt-2 leading-relaxed ${expandedMsg === msg.id ? '' : 'line-clamp-2'}`}>
                          {msg.message}
                        </p>
                        {msg.message.length > 120 && (
                          <button onClick={() => setExpandedMsg(expandedMsg === msg.id ? null : msg.id)}
                            className="text-xs font-bold mt-1 hover:underline"
                            style={{ color: '#38bdf8' }}>
                            {expandedMsg === msg.id ? 'Show less' : 'Read more'}
                          </button>
                        )}
                      </div>
                    </div>
                    {/* Right — actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {!msg.is_read && (
                        <button onClick={() => handleMarkRead(msg.id)}
                          className="text-xs font-bold px-3 py-1.5 rounded-lg transition-all hover:scale-105"
                          style={{ color: '#4ade80', background: '#4ade8015', border: '1px solid #4ade8033' }}>
                          Mark read
                        </button>
                      )}
                      <a href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject || 'Your message')}`}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg transition-all hover:scale-105"
                        style={{ color: '#38bdf8', background: '#38bdf815', border: '1px solid #38bdf833' }}>
                        Reply ✉️
                      </a>
                      <button onClick={() => handleDelete(msg.id)}
                        className="text-xs font-bold px-3 py-1.5 rounded-lg transition-all hover:scale-105"
                        style={{ color: '#f87171', background: '#f8717115', border: '1px solid #f8717133' }}>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
