import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CustomerLayout from '../../layouts/CustomerLayout';
import EventCard from '../../components/shared/EventCard';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import SearchBar from '../../components/shared/SearchBar';
import { getEvents } from '../../services/eventService';
import { getAllContent } from '../../services/homepageCMSService';
import { IoArrowForward, IoStarOutline } from 'react-icons/io5';

// Resolve backend asset URLs
const assetUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  const base = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000';
  return `${base}${path}`;
};

// ── Static fallbacks shown when CMS has no data ──────────────────────────────
const DEFAULT_HERO = {
  title: 'Experience The Magic of Live Events',
  subtitle: '🎫 Book Your Tickets Now',
  description: 'Your gateway to unforgettable moments. Book premium stadium seats with instant confirmation.',
  image_path: null,
  buttons: [
    { text: '🎫 Browse Events', url: '/events', style: 'primary' },
    { text: 'Register Free', url: '/register', style: 'outline' },
  ],
};

const DEFAULT_SERVICES = [
  { id: 1, title: 'Easy Booking', description: 'Book your tickets in just a few clicks. Fast, simple, and secure.' },
  { id: 2, title: 'Best Seat Selection', description: 'Choose from hundreds of seats with our interactive seat map.' },
  { id: 3, title: 'Instant E-Tickets', description: 'Get your tickets instantly via email with QR code.' },
];

const DEFAULT_TESTIMONIALS = [
  { id: 1, title: 'Sopheak Meas', description: 'Booking was super easy! Got my tickets in seconds and the seat selection was amazing.' },
  { id: 2, title: 'Dara Chan', description: 'The QR code ticket worked perfectly at the gate. Best ticketing platform in Cambodia!' },
  { id: 3, title: 'Sreymom Kok', description: 'I love how I can see exactly which seats are available. Unforgettable experience!' },
];
// ─────────────────────────────────────────────────────────────────────────────

const Home = () => {
  const navigate = useNavigate();

  const [heroSection, setHeroSection]       = useState(null);
  const [aboutSection, setAboutSection]     = useState(null);
  const [servicesSection, setServicesSection] = useState(null);

  const [services, setServices]         = useState([]);
  const [menuItems, setMenuItems]       = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [teamMembers, setTeamMembers]   = useState([]);
  const [galleryItems, setGalleryItems] = useState([]);

  const [events, setEvents]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);

    // Fetch CMS and events in parallel — never let either crash the page
    const [cmsResult, eventsResult] = await Promise.allSettled([
      getAllContent(),
      getEvents({ limit: 6, status: 'upcoming' }),
    ]);

    // ── Process CMS ──────────────────────────────────────────────────────────
    if (cmsResult.status === 'fulfilled' && cmsResult.value?.data?.data) {
      const { sections = [], items = [] } = cmsResult.value.data.data;

      if (Array.isArray(sections)) {
        setHeroSection(sections.find(s => s.section_key === 'hero') || null);
        setAboutSection(sections.find(s => s.section_key === 'about') || null);
        setServicesSection(sections.find(s => s.section_key === 'services') || null);
      }

      if (Array.isArray(items)) {
        setServices(items.filter(i => i.section_type === 'services'));
        setMenuItems(items.filter(i => i.section_type === 'menu'));
        setTestimonials(items.filter(i => i.section_type === 'testimonials'));
        setTeamMembers(items.filter(i => i.section_type === 'team'));
        setGalleryItems(items.filter(i => i.section_type === 'gallery'));
      }
    }
    // If CMS fails entirely, all state stays empty → fallbacks kick in below

    // ── Process Events ────────────────────────────────────────────────────────
    if (eventsResult.status === 'fulfilled' && eventsResult.value?.data) {
      const d = eventsResult.value.data;
      let list = [];
      if (Array.isArray(d?.data?.data)) list = d.data.data;
      else if (Array.isArray(d?.data))  list = d.data;
      else if (Array.isArray(d))        list = d;
      setEvents(list);
    }

    setLoading(false);
  };

  const handleSearch = (query) => {
    if (query) navigate(`/events?search=${encodeURIComponent(query)}`);
  };

  const getButtons = (section) => {
    if (!section?.buttons) return [];
    try {
      return typeof section.buttons === 'string'
        ? JSON.parse(section.buttons)
        : section.buttons;
    } catch { return []; }
  };

  // ── Resolved display values (CMS or fallback) ──────────────────────────────
  const hero        = heroSection || DEFAULT_HERO;
  const heroButtons = getButtons(hero);
  const displayServices     = services.length     > 0 ? services     : DEFAULT_SERVICES;
  const displayTestimonials = testimonials.length > 0 ? testimonials : DEFAULT_TESTIMONIALS;
  // ─────────────────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <CustomerLayout>
        <div className="flex flex-col justify-center items-center py-32">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading amazing content...</p>
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout>

      {/* ── HERO SECTION ──────────────────────────────────────────────────── */}
      <section className="mb-12">
        <div
          className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-gray-950 via-emerald-950 to-green-800 p-8 text-white shadow-2xl shadow-emerald-950/15 md:p-16"
          style={{
            backgroundImage: hero.image_path
              ? `linear-gradient(rgba(0,0,0,0.45),rgba(0,0,0,0.45)), url(${assetUrl(hero.image_path)})`
              : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            minHeight: '480px',
          }}
        >
          {/* Decorative blobs when no image */}
          {!hero.image_path && (
            <div className="absolute inset-0 overflow-hidden opacity-20 pointer-events-none">
              <div className="absolute w-96 h-96 bg-white rounded-full blur-3xl -top-48 -left-48" />
              <div className="absolute -bottom-48 -right-48 h-96 w-96 rounded-full bg-emerald-300 blur-3xl" />
            </div>
          )}

          <div className="relative max-w-4xl mx-auto text-center">
            {hero.subtitle && (
              <div className="inline-block mb-4 px-4 py-2 bg-white bg-opacity-20 backdrop-blur-sm rounded-full text-sm font-semibold">
                {hero.subtitle}
              </div>
            )}
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              {hero.title}
            </h1>
            {hero.description && (
              <p className="text-lg md:text-xl mb-10 opacity-90 max-w-2xl mx-auto">
                {hero.description}
              </p>
            )}

            {/* Search */}
            <div className="max-w-2xl mx-auto mb-8">
              <SearchBar onSearch={handleSearch} placeholder="🔍 Search events, stadiums, teams..." />
            </div>

            {/* Buttons */}
            {heroButtons.length > 0 && (
              <div className="flex flex-wrap justify-center gap-4">
                {heroButtons.map((btn, i) => (
                  <button
                    key={i}
                    onClick={() => navigate(btn.url)}
                    className={`font-bold py-3 px-8 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center gap-2 ${
                      btn.style === 'primary'
                        ? 'bg-emerald-400 text-gray-950 hover:bg-white'
                        : 'border-2 border-white/70 bg-transparent hover:bg-white hover:text-emerald-900'
                    }`}
                  >
                    {btn.text} <IoArrowForward />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── SERVICES SECTION ──────────────────────────────────────────────── */}
      <section className="mb-16">
        {servicesSection && (
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              {servicesSection.title}
            </h2>
            {servicesSection.description && (
              <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                {servicesSection.description}
              </p>
            )}
          </div>
        )}
        {!servicesSection && (
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Why Choose Us
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              The best ticket booking experience in Cambodia
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {displayServices.map((service) => (
            <div
              key={service.id}
              className="card hover:shadow-2xl transform transition-all duration-300 hover:-translate-y-2 text-center"
            >
              {service.image_path ? (
                <div className="mb-6 flex justify-center">
                  <img src={assetUrl(service.image_path)} alt={service.title} className="w-20 h-20 object-contain" />
                </div>
              ) : (
                <div className="mb-6 flex justify-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-green-700 text-3xl text-white shadow-lg shadow-emerald-900/20">
                    {service.id === 1 ? '🎫' : service.id === 2 ? '💺' : '📱'}
                  </div>
                </div>
              )}
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{service.title}</h3>
              <p className="text-gray-600 dark:text-gray-400">{service.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── ABOUT SECTION ─────────────────────────────────────────────────── */}
      {aboutSection && (
        <section className="mb-16 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-800 dark:to-gray-900 rounded-3xl p-8 md:p-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
                {aboutSection.title}
              </h2>
              {aboutSection.subtitle && (
                <p className="mb-4 text-xl font-semibold text-emerald-700 dark:text-emerald-400">
                  {aboutSection.subtitle}
                </p>
              )}
              {aboutSection.description && (
                <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
                  {aboutSection.description}
                </p>
              )}
              {getButtons(aboutSection).length > 0 && (
                <div className="flex flex-wrap gap-4">
                  {getButtons(aboutSection).map((btn, i) => (
                    <button
                      key={i}
                      onClick={() => navigate(btn.url)}
                      className={`font-bold py-3 px-6 rounded-full transition-all duration-300 transform hover:scale-105 ${
                        btn.style === 'primary'
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                      }`}
                    >
                      {btn.text}
                    </button>
                  ))}
                </div>
              )}
            </div>
            {aboutSection.image_path && (
              <div className="flex justify-center">
                <img
                  src={assetUrl(aboutSection.image_path)}
                  alt={aboutSection.title}
                  className="rounded-2xl shadow-2xl max-w-full h-auto"
                />
              </div>
            )}
            {!aboutSection.image_path && (
              <div className="flex justify-center">
                <div className="flex h-64 w-full max-w-sm items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-green-800 text-8xl text-white shadow-2xl">
                  🏟️
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ── MENU / OFFERINGS ──────────────────────────────────────────────── */}
      {menuItems.length > 0 && (
        <section className="mb-16">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              🎟️ Our Ticket Packages
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Explore our premium packages and services
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {menuItems.map((item) => (
              <div
                key={item.id}
                className="card hover:shadow-2xl transform transition-all duration-300 hover:-translate-y-2 overflow-hidden"
              >
                {item.image_path ? (
                  <div className="mb-4 -mx-6 -mt-6">
                    <img src={assetUrl(item.image_path)} alt={item.title} className="w-full h-48 object-cover" />
                  </div>
                ) : (
                  <div className="mb-4 -mx-6 -mt-6 bg-gradient-to-br from-blue-500 to-indigo-600 h-32 flex items-center justify-center text-white text-5xl">
                    🎫
                  </div>
                )}
                {item.category && (
                  <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 rounded-full text-xs font-semibold mb-3">
                    {item.category}
                  </span>
                )}
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{item.title}</h3>
                {item.description && (
                  <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm">{item.description}</p>
                )}
                {item.price && (
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                      ${item.price}
                    </span>
                    {item.link_url && (
                      <button
                        onClick={() => navigate(item.link_url)}
                        className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300"
                      >
                        {item.link_text || 'View'} →
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── EVENTS SECTION ────────────────────────────────────────────────── */}
      <section className="mb-16">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
              🔥 Upcoming Events
            </h2>
            <p className="text-gray-600 dark:text-gray-400">Don't miss these popular events</p>
          </div>
          <button
            onClick={() => navigate('/events')}
            className="btn-primary hover:scale-105 transform transition-all duration-300 shadow-lg"
          >
            View All Events →
          </button>
        </div>

        {events.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <div key={event.id} className="transform transition-all duration-300 hover:scale-105">
                <EventCard event={event} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-gray-50 dark:bg-gray-800 rounded-2xl">
            <div className="text-6xl mb-4">🏟️</div>
            <p className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No events yet</p>
            <p className="text-gray-500 dark:text-gray-400 mb-6">New events are being added soon. Check back later!</p>
            <button onClick={() => navigate('/events')} className="btn-primary">
              Browse Events
            </button>
          </div>
        )}
      </section>

      {/* ── TESTIMONIALS ──────────────────────────────────────────────────── */}
      <section className="mb-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            💬 What Our Customers Say
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Real experiences from real people
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayTestimonials.map((t) => (
            <div
              key={t.id}
              className="card hover:shadow-2xl transform transition-all duration-300 hover:-translate-y-2"
            >
              <div className="flex items-center mb-4">
                {t.image_path ? (
                  <img
                    src={assetUrl(t.image_path)}
                    alt={t.title}
                    className="w-16 h-16 rounded-full object-cover mr-4"
                  />
                ) : (
                  <div className="mr-4 flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-green-800 text-xl font-bold text-white">
                    {t.title ? t.title.charAt(0) : '?'}
                  </div>
                )}
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">{t.title}</h4>
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                      <IoStarOutline key={i} className="fill-current" />
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-gray-600 dark:text-gray-400 italic">"{t.description}"</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── TEAM ──────────────────────────────────────────────────────────── */}
      {teamMembers.length > 0 && (
        <section className="mb-16">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              👥 Meet Our Team
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {teamMembers.map((member) => (
              <div key={member.id} className="card hover:shadow-2xl transform transition-all duration-300 hover:-translate-y-2 text-center">
                {member.image_path ? (
                  <img src={assetUrl(member.image_path)} alt={member.title} className="w-32 h-32 rounded-full object-cover mx-auto mb-4" />
                ) : (
                  <div className="mx-auto mb-4 flex h-32 w-32 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-500 to-green-800 text-4xl font-bold text-white">
                    {member.title ? member.title.charAt(0) : '?'}
                  </div>
                )}
                <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{member.title}</h4>
                {member.description && <p className="text-gray-600 dark:text-gray-400 mb-4">{member.description}</p>}
                {member.link_url && (
                  <a href={member.link_url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300">
                    {member.link_text || 'Connect'} →
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── GALLERY ───────────────────────────────────────────────────────── */}
      {galleryItems.length > 0 && (
        <section className="mb-16">
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">📸 Gallery</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {galleryItems.map((item) => (
              <div key={item.id} className="relative group overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transform transition-all duration-300 hover:scale-105 cursor-pointer" style={{ paddingBottom: '100%' }}>
                {item.image_path && (
                  <img src={assetUrl(item.image_path)} alt={item.title} className="absolute inset-0 w-full h-full object-cover" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end">
                  <div className="p-4 text-white w-full">
                    <h4 className="font-bold text-lg mb-1">{item.title}</h4>
                    {item.description && <p className="text-sm opacity-90">{item.description}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── CALL TO ACTION ────────────────────────────────────────────────── */}
      <section className="relative bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 rounded-3xl p-10 md:p-16 text-white text-center overflow-hidden shadow-2xl">
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute w-64 h-64 bg-white rounded-full blur-3xl top-0 left-0" />
          <div className="absolute w-64 h-64 bg-yellow-300 rounded-full blur-3xl bottom-0 right-0" />
        </div>
        <div className="relative z-10">
          <div className="text-5xl mb-4">🎉</div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Don't Miss Out on the Action!</h2>
          <p className="text-lg md:text-xl mb-8 opacity-90 max-w-2xl mx-auto">
            Join thousands of fans experiencing unforgettable moments. Get exclusive deals and early access to tickets.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={() => navigate('/events')}
              className="bg-white text-purple-600 hover:bg-yellow-300 hover:text-purple-800 font-bold py-4 px-8 rounded-full transition-all duration-300 transform hover:scale-110 shadow-lg"
            >
              🎫 Explore Events
            </button>
            <button
              onClick={() => navigate('/register')}
              className="bg-transparent border-2 border-white hover:bg-white hover:text-purple-600 font-bold py-4 px-8 rounded-full transition-all duration-300 transform hover:scale-110"
            >
              💎 Register Free
            </button>
          </div>
        </div>
      </section>

    </CustomerLayout>
  );
};

export default Home;
