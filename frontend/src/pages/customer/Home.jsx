import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import CustomerLayout from '../../layouts/CustomerLayout';
import EventCard from '../../components/shared/EventCard';
import { getEvents } from '../../services/eventService';
import { getAllContent, getPromotionalOffers } from '../../services/homepageCMSService';

/* ─── asset helper ─────────────────────────────────────────────────────────── */
const assetUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'}${path}`;
};

/* ─── Khmer / Cambodian athlete + football images ──────────────────────────── */
const ATHLETE_IMAGES = {
  // Hero background — stadium at night
  hero:      'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=1600&q=90',
  // Football / soccer players
  football:  'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&q=85',
  football2: 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=800&q=85',
  football3: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&q=85',
  // Athletics
  sprint:    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&q=85',
  marathon:  'https://images.unsplash.com/photo-1530549387789-4c1017266635?w=800&q=85',
  jump:      'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=800&q=85',
  hurdles:   'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?w=800&q=85',
  track:     'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&q=85',
  // Venues
  stadium:   'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=800&q=85',
  ceremony:  'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=800&q=85',
};

/* ─── Khmer athletes data — Football + Athletics ────────────────────────────── */
const KHMER_ATHLETES = [
  {
    name: 'ចាន់ វណ្ណថា',
    nameEn: 'Chan Vanntha',
    sport: 'ហ្វូតបល',
    sportEn: 'Football – Striker',
    achievement: 'ជ័យជំនះ AFF Cup 2023',
    img: ATHLETE_IMAGES.football,
    flag: '🇰🇭',
    color: '#fbbf24',
  },
  {
    name: 'អ៊ុំ វិទ្យា',
    nameEn: 'Oum Vitheya',
    sport: 'ហ្វូតបល',
    sportEn: 'Football – Midfielder',
    achievement: 'Cambodia Premier League',
    img: ATHLETE_IMAGES.football2,
    flag: '🇰🇭',
    color: '#4ade80',
  },
  {
    name: 'គង់ ភីរុណ',
    nameEn: 'Kong Phirun',
    sport: 'ករប់ ១០០ម',
    sportEn: '100m Sprint',
    achievement: 'ស្ថិតិជាតិ 10.45s',
    img: ATHLETE_IMAGES.sprint,
    flag: '🇰🇭',
    color: '#60a5fa',
  },
  {
    name: 'ហេង សុខា',
    nameEn: 'Heng Sokha',
    sport: 'ម៉ារ៉ាតុង',
    sportEn: 'Marathon',
    achievement: 'ជ័យជំនះ SEA Games',
    img: ATHLETE_IMAGES.marathon,
    flag: '🇰🇭',
    color: '#f87171',
  },
];

/* ─── Features ──────────────────────────────────────────────────────────────── */
const FEATURES = [
  { icon: '🎫', title: 'Instant E-Ticket',    desc: 'QR code ticket emailed instantly after payment. Scan at the gate.' },
  { icon: '💺', title: 'Pick Your Seat',       desc: 'Interactive map — choose VIP or Regular seats before you book.' },
  { icon: '🏟️', title: 'Cambodia Stadiums',    desc: 'Olympic, Morodok Techo, Battambang Athletics Arena & more.' },
  { icon: '🔒', title: 'Secure Payment',        desc: 'KHQR · ABA Pay · Wing · Credit Card — all encrypted.' },
];

/* ─── Testimonials ──────────────────────────────────────────────────────────── */
const TESTIMONIALS = [
  { name: 'Sopheak Meas',  khmer: 'សុផារ មាស',  role: 'Athletics Fan',   text: 'Booking was super easy! Got my ticket in seconds. Perfect for the SEA Games athletics event!', stars: 5 },
  { name: 'Dara Chan',     khmer: 'ដារ៉ា ចាន់',  role: 'Football Fan',    text: 'The QR code worked perfectly. No queues. I watched the AFF Championship from VIP seats!',   stars: 5 },
  { name: 'Sreymom Kok',   khmer: 'ស្រីមុំ គោក', role: 'K-Pop & Events', text: 'I could see every available seat on the map. Bought front-row for K-Pop festival — incredible!', stars: 5 },
];

/* ─── Animated number counter ───────────────────────────────────────────────── */
const Counter = ({ to, suffix = '' }) => {
  const [n, setN] = useState(0);
  const el = useRef(null);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      let v = 0;
      const step = Math.max(1, Math.ceil(to / 80));
      const t = setInterval(() => {
        v = Math.min(v + step, to);
        setN(v);
        if (v >= to) clearInterval(t);
      }, 16);
      obs.disconnect();
    }, { threshold: 0.4 });
    if (el.current) obs.observe(el.current);
    return () => obs.disconnect();
  }, [to]);
  return <span ref={el}>{n.toLocaleString()}{suffix}</span>;
};

/* ════════════════════════════════════════════════════════════════════════════════
   MAIN
════════════════════════════════════════════════════════════════════════════════ */
const Home = () => {
  const navigate = useNavigate();
  const [search, setSearch]   = useState('');
  const [events, setEvents]   = useState([]);
  const [promos, setPromos]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [cms, setCms]         = useState({ hero: null, about: null, services: [], menu: [], testimonials: [] });
  const [activeAthlete, setActiveAthlete] = useState(0);

  useEffect(() => {
    fetchAll();
    const timer = setInterval(() => setActiveAthlete(p => (p + 1) % KHMER_ATHLETES.length), 4000);
    return () => clearInterval(timer);
  }, []);

  const fetchAll = async () => {
    const start = Date.now();
    setLoading(true);
    try {
      const [cmsRes, evRes, promoRes] = await Promise.allSettled([
        getAllContent(),
        getEvents({ limit: 6, status: 'upcoming' }),
        getPromotionalOffers(),
      ]);
      if (cmsRes.status === 'fulfilled' && cmsRes.value?.data?.data) {
        const { sections = [], items = [] } = cmsRes.value.data.data;
        setCms({
          hero:         sections.find(s => s.section_key === 'hero') || null,
          about:        sections.find(s => s.section_key === 'about') || null,
          services:     items.filter(i => i.section_type === 'services'),
          menu:         items.filter(i => i.section_type === 'menu'),
          testimonials: items.filter(i => i.section_type === 'testimonials'),
          team:         items.filter(i => i.section_type === 'team'),
          gallery:      items.filter(i => i.section_type === 'gallery'),
        });
      }
      if (evRes.status === 'fulfilled' && evRes.value?.data) {
        const d = evRes.value.data;
        setEvents(
          Array.isArray(d?.data?.data) ? d.data.data
            : Array.isArray(d?.data) ? d.data
            : Array.isArray(d) ? d : []
        );
      }
      if (promoRes.status === 'fulfilled' && promoRes.value?.data?.data) {
        setPromos(promoRes.value.data.data);
      }
    } catch (err) {
      // errors handled per-request above via allSettled
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/events?search=${encodeURIComponent(search.trim())}`);
  };

  const hero = cms.hero || {};
  const heroTitle = hero.title || 'EasyTicket – Online Ticket Booking System';
  const heroDesc  = hero.description || "EasyTicket – Cambodia's online ticket booking system. Book seats for athletics, football, SEA Games and more — instant e-tickets, secure payment.";
  const services  = cms.services.length > 0 ? cms.services : FEATURES.map((f,i) => ({ id: i, ...f, title: f.title, description: f.desc }));
  const testimonials = cms.testimonials.length > 0
    ? cms.testimonials.map(t => ({ name: t.title, text: t.description, stars: 5 }))
    : TESTIMONIALS;

  const ath = KHMER_ATHLETES[activeAthlete];

  return (
    <CustomerLayout>

      {/* ══════════════════════════════════════════════════════════════════════
          HERO — Full bleed with athlete background
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="-mx-4 mb-0">
        <div className="relative min-h-[92vh] flex flex-col justify-end overflow-hidden"
          style={{ background: '#060401' }}>

          {/* ── Background athlete image ── */}
          <div className="absolute inset-0">
            <img
              key={activeAthlete}
              src={ath.img}
              alt={ath.nameEn}
              className="w-full h-full object-cover object-top"
              style={{ animation: 'heroFade 0.8s ease-in-out' }}
            />
            {/* Multi-layer overlay */}
            <div className="absolute inset-0" style={{
              background: 'linear-gradient(to right, rgba(6,4,1,0.97) 0%, rgba(6,4,1,0.80) 45%, rgba(6,4,1,0.30) 100%)',
            }}/>
            <div className="absolute inset-0" style={{
              background: 'linear-gradient(to top, rgba(6,4,1,1) 0%, rgba(6,4,1,0.5) 40%, transparent 70%)',
            }}/>
          </div>

          {/* ── Particle dots decoration ── */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {[...Array(18)].map((_, i) => (
              <div key={i}
                className="absolute rounded-full animate-pulse"
                style={{
                  width: i % 3 === 0 ? 3 : 2,
                  height: i % 3 === 0 ? 3 : 2,
                  background: i % 4 === 0 ? '#fbbf24' : '#4ade8088',
                  left: `${5 + (i * 17) % 90}%`,
                  top: `${10 + (i * 23) % 75}%`,
                  animationDelay: `${i * 0.3}s`,
                  animationDuration: `${2 + (i % 3)}s`,
                }}
              />
            ))}
          </div>

          {/* ── Athlete selector dots ── */}
          <div className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col gap-3 z-20">
            {KHMER_ATHLETES.map((a, i) => (
              <button key={i} onClick={() => setActiveAthlete(i)}
                className="rounded-full transition-all duration-300"
                style={{
                  width: i === activeAthlete ? 10 : 6,
                  height: i === activeAthlete ? 10 : 6,
                  background: i === activeAthlete ? a.color : '#ffffff44',
                  boxShadow: i === activeAthlete ? `0 0 10px ${a.color}` : 'none',
                }}
              />
            ))}
          </div>

          {/* ── Main content ── */}
          <div className="relative z-10 px-6 md:px-12 lg:px-20 pb-20 pt-32 max-w-7xl mx-auto w-full">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-end">

              {/* LEFT — Text */}
              <div>
                {/* Khmer flag + live badge */}
                <div className="flex items-center gap-3 mb-6 flex-wrap">
                  <div className="flex items-center gap-2 px-4 py-2 rounded-full badge-gold">
                    <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse"/>
                    🇰🇭 Cambodia Sports
                  </div>
                  <div className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black"
                    style={{ background: '#4ade8015', color: '#4ade80', border: '1px solid #4ade8033' }}>
                    🏟️ Official Tickets
                  </div>
                </div>

                {/* Headline */}
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white leading-tight mb-4">
                  <span className="text-kh-sm block mb-2 font-bold" style={{ color: '#fbbf24', lineHeight: 2 }}>
                    ប្រព័ន្ធលក់សំបុត្ររបស់កម្ពុជា
                  </span>
                  {heroTitle.split(' ').map((w, i) => (
                    <span key={i} style={i % 5 === 3 ? { color: '#fbbf24' } : {}}>{w} </span>
                  ))}
                </h1>

                {/* Desc */}
                <p className="text-gray-300 text-base md:text-lg mb-8 max-w-xl" style={{ lineHeight: 1.8 }}>
                  {heroDesc}
                </p>

                {/* Search */}
                <form onSubmit={handleSearch}
                  className="flex items-center mb-8 rounded-2xl overflow-hidden shadow-2xl max-w-lg"
                  style={{ background: '#0e0b04', border: '1.5px solid #b8860b66' }}>
                  <span className="pl-5 text-yellow-500 text-xl flex-shrink-0">🔍</span>
                  <input type="text" value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="ស្វែងរកព្រឹត្តិការណ៍… / Search events…"
                    className="flex-1 bg-transparent px-4 py-4 text-white placeholder-gray-500 outline-none text-sm font-khmer"
                  />
                  <button type="submit"
                    className="m-1.5 px-5 py-3 rounded-xl font-black text-sm flex-shrink-0 transition-all hover:scale-105 font-khmer"
                    style={{ background: 'linear-gradient(135deg,#fbbf24,#d97706)', color: '#060401' }}>
                    ស្វែងរក
                  </button>
                </form>

                {/* CTA buttons */}
                <div className="flex flex-wrap gap-4 mb-10">
                  <button onClick={() => navigate('/events')}
                    className="btn-gold flex items-center gap-2 font-khmer">
                    🎫 ទិញសំបុត្រ / Buy Tickets
                  </button>
                  <button onClick={() => navigate('/register')}
                    className="flex items-center gap-2 px-8 py-4 rounded-2xl font-black text-base transition-all hover:scale-105 font-khmer"
                    style={{ background: 'transparent', color: '#fbbf24', border: '2px solid #fbbf2455' }}>
                    ចុះឈ្មោះ / Register ⚡
                  </button>
                </div>

                {/* Stats */}
                <div className="flex flex-wrap gap-8">
                  {[
                    { n: 60000, s: '+', label: 'អាសនៈ / Seats' },
                    { n: 6,     s: '',  label: 'ស្តាឌីម / Stadiums' },
                    { n: 10,    s: '+', label: 'ព្រឹត្តិការណ៍ / Events' },
                  ].map((st, i) => (
                    <div key={i}>
                      <p className="text-2xl md:text-3xl font-black" style={{ color: '#fbbf24' }}>
                        <Counter to={st.n} suffix={st.s}/>
                      </p>
                      <p className="text-kh-sm text-gray-400 mt-0.5">{st.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* RIGHT — Athlete card */}
              <div className="hidden lg:flex justify-end items-end">
                <div className="relative" style={{ width: 320 }}>
                  {/* Athlete info card */}
                  <div className="rounded-3xl overflow-hidden shadow-2xl"
                    style={{ background: 'linear-gradient(160deg,#0e0b04,#1a1200)', border: `1px solid ${ath.color}44` }}>
                    <div className="relative h-64 overflow-hidden">
                      <img src={ath.img} alt={ath.nameEn}
                        className="w-full h-full object-cover object-top"
                        style={{ animation: 'heroFade 0.8s ease-in-out' }}/>
                      <div className="absolute inset-0"
                        style={{ background: 'linear-gradient(to top, #0e0b04 0%, transparent 60%)' }}/>
                      {/* Sport badge */}
                      <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full text-xs font-black"
                        style={{ background: ath.color + '22', color: ath.color, border: `1px solid ${ath.color}55` }}>
                        🏃 {ath.sportEn}
                      </div>
                    </div>
                    <div className="p-5">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-xl font-black text-white">{ath.name}</p>
                          <p className="text-sm text-gray-400">{ath.nameEn}</p>
                          <p className="text-xs mt-1 font-bold" style={{ color: ath.color }}>{ath.achievement}</p>
                        </div>
                        <span className="text-3xl">{ath.flag}</span>
                      </div>
                    </div>
                    {/* Bottom color bar */}
                    <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, transparent, ${ath.color}, transparent)` }}/>
                  </div>
                  {/* Glow */}
                  <div className="absolute -inset-4 rounded-3xl -z-10 blur-2xl opacity-20"
                    style={{ background: ath.color }}/>
                </div>
              </div>
            </div>
          </div>

          {/* ── Bottom wave ── */}
          <div className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none"
            style={{ background: 'linear-gradient(to top, #f9fafb, transparent)' }}
            id="wave-light"/>
          <div className="absolute bottom-0 left-0 right-0 h-24 dark:block hidden pointer-events-none"
            style={{ background: 'linear-gradient(to top, #111827, transparent)' }}/>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          KHMER ATHLETES SHOWCASE
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 -mx-4 px-4"
        style={{ background: 'linear-gradient(180deg, #f9fafb 0%, #ffffff 100%)' }}
        id="athletes">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-14">
            <p className="section-eyebrow mb-3">── វីរបុរសកម្ពុជា ──</p>
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-3">
              Khmer <span style={{ color: '#d97706' }}>Athletes</span>
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto text-kh">
              ស្វែងជួបកីឡាករកម្ពុជាដែលបានតំណាងជាតិនៅ SEA Games ·
              Meet the Cambodian champions representing the nation
            </p>
          </div>

          {/* Athlete cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {KHMER_ATHLETES.map((a, i) => (
              <div key={i}
                className="group relative overflow-hidden rounded-3xl cursor-pointer transition-all duration-500 hover:-translate-y-3 hover:shadow-2xl"
                style={{
                  background: '#060401',
                  border: `1px solid ${a.color}33`,
                  boxShadow: `0 4px 20px ${a.color}15`,
                }}
                onClick={() => navigate('/events')}>

                {/* Photo */}
                <div className="relative h-64 overflow-hidden">
                  <img src={a.img} alt={a.nameEn}
                    className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-700"/>
                  {/* Overlay */}
                  <div className="absolute inset-0 group-hover:opacity-80 transition-opacity"
                    style={{ background: `linear-gradient(to top, #060401 0%, ${a.color}22 50%, transparent 100%)` }}/>
                  {/* Number */}
                  <div className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-sm font-black"
                    style={{ background: a.color, color: '#060401' }}>
                    {i + 1}
                  </div>
                  {/* Sport badge */}
                  <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full text-xs font-black backdrop-blur-sm"
                    style={{ background: '#06040188', color: a.color, border: `1px solid ${a.color}55` }}>
                    🏃 {a.sportEn}
                  </div>
                </div>

                {/* Info */}
                <div className="p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-xl font-black text-white leading-tight">{a.name}</p>
                      <p className="text-xs text-gray-400">{a.nameEn}</p>
                    </div>
                    <span className="text-2xl">{a.flag}</span>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full"
                      style={{ background: a.color + '20', color: a.color, border: `1px solid ${a.color}44` }}>
                      {a.achievement}
                    </span>
                  </div>
                </div>

                {/* Hover CTA */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: '#060401aa' }}>
                  <div className="text-center">
                    <p className="text-white font-black text-lg mb-2">Watch Live 🎫</p>
                    <p className="text-sm" style={{ color: a.color }}>ទិញសំបុត្រឥឡូវ</p>
                  </div>
                </div>

                {/* Bottom color accent */}
                <div className="h-1" style={{ background: `linear-gradient(90deg, transparent, ${a.color}, transparent)` }}/>
              </div>
            ))}
          </div>

          {/* Athletics events strip */}
          <div className="mt-10 rounded-3xl overflow-hidden grid grid-cols-1 md:grid-cols-3 gap-0"
            style={{ border: '1px solid #b8860b33' }}>
            {[
              { img: ATHLETE_IMAGES.track,    label: 'ការប្រកួតបណ្ដាញ', en: 'Track Events',      badge: '🏃 Sprint' },
              { img: ATHLETE_IMAGES.jump,     label: 'ការផ្ទួតវាល',    en: 'Field Events',       badge: '🤸 Jump'   },
              { img: ATHLETE_IMAGES.marathon, label: 'ម៉ារ៉ាតុង',      en: 'Marathon & Road',    badge: '🏅 Road'   },
            ].map((item, i) => (
              <div key={i} className="relative h-44 overflow-hidden group cursor-pointer"
                onClick={() => navigate('/events')}>
                <img src={item.img} alt={item.en}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, #060401cc, transparent)' }}/>
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="text-white font-black text-base">{item.label}</p>
                  <p className="text-gray-300 text-xs">{item.en}</p>
                </div>
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-bold"
                  style={{ background: '#fbbf2422', color: '#fbbf24', border: '1px solid #fbbf2444' }}>
                  {item.badge}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          FEATURES
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20">
        <div className="text-center mb-12">
          <p className="section-eyebrow mb-3">── មុខងាររបស់ប្រព័ន្ធ ──</p>
          <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-3">
            Why <span style={{ color: '#d97706' }}>Choose Us</span>
          </h2>
          <p className="text-kh text-gray-500 dark:text-gray-400 max-w-lg mx-auto">
            ប្រព័ន្ធលក់សំបុត្រកីឡាធំបំផុតនៅកម្ពុជា — Cambodia's #1 sports ticketing platform
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((s, i) => (
            <div key={s.id || i}
              className="group relative overflow-hidden rounded-3xl p-7 text-center transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
              style={{ background: 'linear-gradient(160deg,#060401,#120e03)', border: '1px solid #b8860b33' }}>
              <div className="absolute top-0 left-6 right-6 h-0.5"
                style={{ background: 'linear-gradient(90deg,transparent,#fbbf24,transparent)' }}/>
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4"
                style={{ background: '#fbbf2415', border: '1px solid #fbbf2433' }}>
                {s.icon || FEATURES[i % 4]?.icon || '🎫'}
              </div>
              <h3 className="text-base font-black text-white mb-2">{s.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{s.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          PROMOTIONAL OFFERS
      ══════════════════════════════════════════════════════════════════════ */}
      {promos.length > 0 && (
        <section className="py-20 -mx-4 px-4" style={{ background: 'linear-gradient(180deg,#0e0b04,#060401)' }}>
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <p className="section-eyebrow mb-3">── ការផ្ដល់ជូនពិសេស ──</p>
              <h2 className="text-4xl md:text-5xl font-black text-white mb-3">
                Special <span style={{ color: '#fbbf24' }}>Offers</span>
              </h2>
              <p className="text-gray-400 max-w-lg mx-auto text-sm">
                ប្រើប្រាស់កូដបញ្ចុះតម្លៃពិសេស — Use these promo codes at checkout to save on your tickets
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {promos.map((promo) => (
                <div key={promo.id}
                  className="relative overflow-hidden rounded-3xl p-7 group hover:-translate-y-2 transition-all duration-300"
                  style={{ background: 'linear-gradient(160deg,#120e03,#1a1200)', border: `1px solid ${promo.badge_color || '#fbbf24'}44` }}>
                  {/* Top accent line */}
                  <div className="absolute top-0 left-0 right-0 h-1 rounded-t-3xl"
                    style={{ background: `linear-gradient(90deg, transparent, ${promo.badge_color || '#fbbf24'}, transparent)` }}/>
                  {/* Badge */}
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-black mb-4"
                    style={{ background: (promo.badge_color || '#fbbf24') + '22', color: promo.badge_color || '#fbbf24', border: `1px solid ${promo.badge_color || '#fbbf24'}55` }}>
                    🏷️ {promo.badge_text || 'OFFER'}
                  </div>
                  {/* Discount */}
                  <div className="text-4xl font-black mb-3" style={{ color: promo.badge_color || '#fbbf24' }}>
                    {promo.discount_text}
                  </div>
                  <h3 className="text-xl font-black text-white mb-2">{promo.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed mb-6">{promo.description}</p>
                  {/* Promo code */}
                  {promo.code && (
                    <div className="flex items-center gap-3 p-3 rounded-2xl"
                      style={{ background: '#060401', border: `1px dashed ${promo.badge_color || '#fbbf24'}66` }}>
                      <span className="text-xs text-gray-400">Promo Code:</span>
                      <span className="font-black text-sm tracking-widest" style={{ color: promo.badge_color || '#fbbf24' }}>
                        {promo.code}
                      </span>
                    </div>
                  )}
                  {/* Valid until */}
                  {promo.valid_until && (
                    <p className="text-xs text-gray-500 mt-3">
                      Valid until {new Date(promo.valid_until).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  )}
                  {/* Hover glow */}
                  <div className="absolute -inset-1 rounded-3xl -z-10 opacity-0 group-hover:opacity-30 blur-xl transition-opacity"
                    style={{ background: promo.badge_color || '#fbbf24' }}/>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          UPCOMING EVENTS
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 -mx-4 px-4"
        style={{ background: 'linear-gradient(180deg,#f3f4f6,#ffffff)' }}
        id="events">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
            <div>
              <p className="section-eyebrow mb-3">── ព្រឹត្តិការណ៍ ──</p>
              <h2 className="text-4xl md:text-5xl font-black text-gray-900">
                Upcoming <span style={{ color: '#d97706' }}>Events</span>
              </h2>
              <p className="text-kh-sm text-gray-500 mt-1">ព្រឹត្តិការណ៍ប្រចាំខែ — Monthly events</p>
            </div>
            <button onClick={() => navigate('/events')}
              className="btn-gold flex items-center gap-2 font-khmer">
              ព្រឹត្តិការណ៍ទាំងអស់ 🎫
            </button>
          </div>

          {events.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {events.map(ev => (
                <div key={ev.id} className="transform transition-all duration-300 hover:scale-[1.02]">
                  <EventCard event={ev}/>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl text-center py-20"
              style={{ background: '#060401', border: '1px solid #b8860b33' }}>
              <div className="text-6xl mb-4">🏟️</div>
              <p className="text-xl font-black text-white mb-2">គ្មានព្រឹត្តិការណ៍នៅឡើយ</p>
              <p className="text-gray-400 mb-6 text-sm">No events yet — check back soon!</p>
              <button onClick={() => navigate('/events')}
                className="px-8 py-3 rounded-2xl font-black text-sm"
                style={{ background: 'linear-gradient(135deg,#fbbf24,#d97706)', color: '#060401' }}>
                Browse Events
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          STADIUM GALLERY STRIP
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20">
        <div className="text-center mb-12">
          <p className="section-eyebrow mb-3">── ស្តាឌីម ──</p>
          <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white">
            Cambodia's <span style={{ color: '#d97706' }}>Stadiums</span>
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { img: ATHLETE_IMAGES.stadium,  name: 'Morodok Techo',         cap: '60,000' },
            { img: ATHLETE_IMAGES.hero,     name: 'Olympic Stadium',        cap: '50,000' },
            { img: ATHLETE_IMAGES.ceremony, name: 'SEA Games Venue',        cap: '35,000' },
            { img: ATHLETE_IMAGES.track,    name: 'Athletics Arena',        cap: '12,000' },
          ].map((s, i) => (
            <div key={i}
              className="group relative overflow-hidden rounded-3xl cursor-pointer hover:shadow-2xl transition-all duration-300 hover:scale-[1.03]"
              style={{ aspectRatio: '3/4' }}
              onClick={() => navigate('/events')}>
              <img src={s.img} alt={s.name}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"/>
              <div className="absolute inset-0" style={{
                background: 'linear-gradient(to top, #060401ee 0%, #060401aa 30%, transparent 70%)',
              }}/>
              <div className="absolute bottom-4 left-4 right-4">
                <p className="text-white font-black text-sm leading-tight">{s.name}</p>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-xs" style={{ color: '#fbbf24' }}>👥 {s.cap} seats</span>
                </div>
              </div>
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="px-2.5 py-1 rounded-full text-xs font-black"
                  style={{ background: '#fbbf24', color: '#060401' }}>
                  Book →
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          TESTIMONIALS
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 -mx-4 px-4"
        style={{ background: 'linear-gradient(160deg,#060401,#0e0b04)' }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <p className="section-eyebrow mb-3">── មតិអ្នកគាំទ្រ ──</p>
            <h2 className="text-4xl md:text-5xl font-black text-white mb-3">
              Fan <span style={{ color: '#fbbf24' }}>Reviews</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i}
                className="relative overflow-hidden rounded-3xl p-7 hover:-translate-y-2 transition-all duration-300"
                style={{ background: '#0e0b04', border: '1px solid #b8860b33' }}>
                <div className="absolute top-4 right-5 text-6xl font-black leading-none pointer-events-none"
                  style={{ color: '#fbbf2412' }}>"</div>
                <div className="flex gap-0.5 mb-4">
                  {[...Array(t.stars || 5)].map((_, j) => (
                    <span key={j} className="text-yellow-400 text-lg">★</span>
                  ))}
                </div>
                <p className="text-gray-300 text-sm leading-relaxed mb-6 italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center font-black text-base flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg,#fbbf24,#d97706)', color: '#060401' }}>
                    {(t.name || t.avatar)?.[0]?.toUpperCase()}
                  </div>
                  <div>
                    <p className="font-black text-white text-sm">{t.name}</p>
                    {t.khmer && <p className="text-xs text-gray-500">{t.khmer}</p>}
                    {t.role && <p className="text-xs text-gray-500">{t.role}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          FINAL CTA
      ══════════════════════════════════════════════════════════════════════ */}
      <section className="py-20 -mx-4 px-4 relative overflow-hidden">
        {/* BG athlete */}
        <div className="absolute inset-0">
          <img src={ATHLETE_IMAGES.sprint} alt="athlete"
            className="w-full h-full object-cover object-center"/>
          <div className="absolute inset-0" style={{
            background: 'linear-gradient(135deg, rgba(6,4,1,0.97) 0%, rgba(6,4,1,0.88) 50%, rgba(6,4,1,0.75) 100%)',
          }}/>
        </div>
        <div className="relative z-10 text-center max-w-3xl mx-auto py-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full badge-gold mb-6">
            🇰🇭 Cambodia Sports · ព្រឹត្តិការណ៍កីឡា
          </div>
          <h2 className="text-4xl md:text-6xl font-black text-white mb-4 leading-tight">
            Be Part of the <span style={{ color: '#fbbf24' }}>Glory!</span>
          </h2>
          <p className="text-kh text-gray-300 text-lg mb-10 leading-relaxed max-w-2xl mx-auto">
            ចូលរួមជាមួយប្រជាជនកម្ពុជាដែលគាំទ្រកីឡាករជាតិ —
            Join thousands of Cambodians cheering for their national athletes.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button onClick={() => navigate('/events')}
              className="btn-gold font-khmer text-lg">
              🎫 ទិញសំបុត្រ / Buy Tickets
            </button>
            <button onClick={() => navigate('/register')}
              className="px-10 py-4 rounded-2xl font-black text-lg transition-all hover:scale-105 font-khmer"
              style={{ background: 'transparent', color: '#fbbf24', border: '2px solid #fbbf2466' }}>
              ចុះឈ្មោះ / Register Free
            </button>
          </div>
        </div>
      </section>

    </CustomerLayout>
  );
};

export default Home;
