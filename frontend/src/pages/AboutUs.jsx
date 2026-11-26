import React from 'react';
import { Link } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';

const stats = [
  { number: '60,000+', label: 'Seats' },
  { number: '6+',      label: 'Stadiums' },
  { number: '10+',     label: 'Events' },
  { number: '5,000+',  label: 'Fans' },
];

const values = [
  {
    icon: '🎯',
    title: 'Our Mission',
    desc: 'To make sports ticket booking accessible to every Cambodian fan — fast, secure, and affordable.',
  },
  {
    icon: '🏟️',
    title: 'Our Vision',
    desc: "To be Southeast Asia's most trusted sports ticketing platform, connecting fans to their favourite moments.",
  },
  {
    icon: '💚',
    title: 'Our Values',
    desc: 'Transparency, reliability, and passion for sports. We put fans first in everything we do.',
  },
];

const payments = ['KHQR', 'ABA Pay', 'Wing', 'Credit Card'];

const AboutUs = () => {
  return (
    <CustomerLayout>
      {/* ── 1. Hero ─────────────────────────────────────────────────────── */}
      <section className="relative mb-12 overflow-hidden rounded-3xl">
        <img
          src="https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=1600&q=90"
          alt="Stadium crowd"
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
        />
        <div
          className="relative flex min-h-[420px] flex-col items-center justify-center px-6 py-20 text-center"
          style={{ background: 'linear-gradient(135deg, rgba(13,122,85,0.82), rgba(18,184,126,0.70))' }}
        >
          <span className="section-eyebrow mb-4 text-yellow-300">Cambodia&apos;s #1 Platform</span>
          <h1 className="mb-3 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
            About EasyTicket
          </h1>
          <p className="text-kh-xl mb-4 text-white/90">អំពីយើង</p>
          <p className="max-w-xl text-lg text-white/85">
            Bringing fans closer to the game — secure, instant, and effortless ticket booking for every stadium moment.
          </p>
        </div>
      </section>

      {/* ── 2. Mission ──────────────────────────────────────────────────── */}
      <section className="mb-12">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
          <div>
            <span className="section-eyebrow mb-3 block">Who We Are</span>
            <h2 className="mb-4 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              Cambodia&apos;s #1 Sports Ticket Platform
            </h2>
            <p className="mb-4 text-gray-600 dark:text-gray-400 leading-7">
              EasyTicket was built with one purpose: to make attending live sports in Cambodia simple and
              accessible for everyone. From local football leagues to international athletics, we connect
              fans directly to the action with just a few taps.
            </p>
            <p className="text-gray-600 dark:text-gray-400 leading-7">
              We partner with Cambodia&apos;s top stadiums to deliver real-time seat selection, instant
              e-ticket delivery, and multiple local payment options — so every fan, regardless of where
              they are in the country, can book with confidence.
            </p>
          </div>
          <div>
            <img
              src="https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=800&q=85"
              alt="Stadium aerial view"
              className="w-full rounded-2xl object-cover shadow-lg"
              style={{ maxHeight: '340px' }}
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* ── 3. Stats ────────────────────────────────────────────────────── */}
      <section className="mb-12">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="card text-center">
              <p className="text-4xl font-extrabold text-emerald-600 dark:text-emerald-400">{s.number}</p>
              <p className="mt-1 text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 4. Values ───────────────────────────────────────────────────── */}
      <section className="mb-12">
        <div className="mb-8 text-center">
          <span className="section-eyebrow mb-2 block">Our DNA</span>
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Mission, Vision &amp; Values
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {values.map((v) => (
            <div key={v.title} className="card flex flex-col gap-3">
              <span className="text-4xl">{v.icon}</span>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">{v.title}</h3>
              <p className="text-gray-600 dark:text-gray-400 leading-7">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 5. Payment Methods ──────────────────────────────────────────── */}
      <section className="mb-12">
        <div className="card bg-gray-900 dark:bg-gray-800 border-gray-700">
          <div className="mb-6 text-center">
            <span className="section-eyebrow mb-2 block text-yellow-400">Payments</span>
            <h2 className="text-2xl font-extrabold text-white">Accepted Payment Methods</h2>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            {payments.map((p) => (
              <span key={p} className="badge-gold text-base px-5 py-2">
                {p}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── 6. CTA ──────────────────────────────────────────────────────── */}
      <section className="rounded-3xl bg-gray-950 px-6 py-16 text-center">
        <h2 className="mb-3 text-3xl font-extrabold text-white">Ready to Book?</h2>
        <p className="mb-8 text-gray-400">Browse upcoming events and secure your seats today.</p>
        <Link to="/events" className="btn-primary text-base px-8 py-3">
          Browse Events
        </Link>
      </section>
    </CustomerLayout>
  );
};

export default AboutUs;
