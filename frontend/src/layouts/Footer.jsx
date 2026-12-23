import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiFacebook, FiTwitter, FiInstagram, FiChevronDown } from 'react-icons/fi';

/* ─── FAQ Data ──────────────────────────────────────────────────────────────── */
const FAQ_LEFT = [
  {
    q: 'How does EasyTicket work?',
    a: 'EasyTicket lets you browse upcoming stadium events, select your exact seat on an interactive map, pay securely using KHQR or ABA Pay, and receive your e-ticket instantly by email — all in under 2 minutes.',
  },
  {
    q: 'How can I find the cheapest tickets?',
    a: 'Browse all events on the Events page and filter by sport type or stadium. Regular seats start from $20 and VIP seats from $50. Early bookings get the best seat selection.',
  },
  {
    q: 'Which stadiums are available?',
    a: 'We cover major Cambodia stadiums including Morodok Techo National Stadium (60,000 seats), Olympic Stadium Phnom Penh (50,000 seats), and more across the country.',
  },
  {
    q: 'Do I book my ticket directly with EasyTicket?',
    a: 'Yes — EasyTicket is the official online ticketing platform. All bookings are processed directly through our secure system and confirmed immediately after payment.',
  },
  {
    q: 'What happens after I book my ticket?',
    a: 'After payment your e-ticket is sent to your email with a unique QR code. You can also view and download it anytime from My Bookings in your account.',
  },
];

const FAQ_RIGHT = [
  {
    q: 'What payment methods are accepted?',
    a: 'We accept KHQR (Bakong), ABA Pay, Wing Bank, and Credit/Debit cards (Visa & Mastercard). All payments are encrypted and processed securely.',
  },
  {
    q: 'Can I cancel or refund my ticket?',
    a: 'Cancellations made 24 hours before the event receive a full refund. Same-day cancellations receive 50% back. Tickets cannot be refunded after the event starts.',
  },
  {
    q: 'What is a VIP ticket?',
    a: 'VIP tickets give you access to premium seats in sections A and B — closest to the pitch with the best view. VIP seats also include priority entry lanes.',
  },
  {
    q: 'Can I book multiple seats at once?',
    a: 'Yes — you can book up to 10 seats in a single booking. Select all your seats before proceeding to checkout, and they will all be on one ticket and invoice.',
  },
  {
    q: 'Is EasyTicket available on mobile?',
    a: 'Yes — EasyTicket is fully optimised for mobile browsers. You can browse events, select seats, pay, and show your QR code at the gate all from your phone.',
  },
];

/* ─── FAQ Item ──────────────────────────────────────────────────────────────── */
const FaqItem = ({ q, a, light = false }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className={`border-b ${light ? 'border-gray-200' : 'border-white/10'}`}>
      <button
        onClick={() => setOpen(o => !o)}
        className={`w-full flex items-center justify-between gap-4 py-4 text-left text-sm font-semibold ${
          light ? 'text-gray-800 hover:text-emerald-700' : 'text-gray-200 hover:text-emerald-400'
        } transition-colors`}
      >
        <span>{q}</span>
        <FiChevronDown
          size={16}
          className={`flex-shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''} ${
            light ? 'text-gray-400' : 'text-gray-500'
          }`}
        />
      </button>
      {open && (
        <p className={`pb-4 text-sm leading-relaxed ${light ? 'text-gray-600' : 'text-gray-400'}`}>
          {a}
        </p>
      )}
    </div>
  );
};

/* ─── Exported FAQ section (reusable) ──────────────────────────────────────── */
export const FaqSection = ({ light = false }) => (
  <div className={`${light ? 'bg-white' : 'bg-gray-950'} py-12`}>
    <div className="container mx-auto px-4 sm:px-6">
      <h2 className={`text-2xl font-black mb-8 ${light ? 'text-gray-900' : 'text-white'}`}>
        Booking tickets with EasyTicket Stadium
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16">
        <div>{FAQ_LEFT.map((f, i) => <FaqItem key={i} q={f.q} a={f.a} light={light}/>)}</div>
        <div>{FAQ_RIGHT.map((f, i) => <FaqItem key={i} q={f.q} a={f.a} light={light}/>)}</div>
      </div>
    </div>
  </div>
);

/* ─── Footer ────────────────────────────────────────────────────────────────── */
const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto bg-gray-950 text-gray-300">
      {/* FAQ Section */}
      <div className="border-t border-white/10">
        <FaqSection light={false} />
      </div>

      {/* Main footer grid */}
      <div className="border-t border-white/10">
        <div className="container mx-auto px-4 py-12 sm:px-6">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            {/* Brand */}
            <div>
              <div className="mb-4 flex items-center gap-3 text-xl font-extrabold tracking-tight text-white">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl font-black text-sm text-white"
                  style={{ background: 'linear-gradient(135deg,#0d7a55,#12b87e)' }}>ET</span>
                <span>Easy<span className="text-emerald-400">Ticket</span></span>
              </div>
              <p className="max-w-sm text-sm leading-7 text-gray-400">
                EasyTicket – Cambodia's premier online stadium ticket booking system. Book seats for athletics, football, SEA Games and more — instant e-tickets, secure payment.
              </p>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="mb-4 font-bold text-white">Quick Links</h3>
              <ul className="space-y-2">
                {[
                  { to: '/about', label: 'About Us' },
                  { to: '/contact', label: 'Contact' },
                  { to: '/events', label: 'Browse Events' },
                  { to: '/bookings', label: 'My Bookings' },
                ].map(({ to, label }) => (
                  <li key={to}>
                    <Link to={to} className="text-sm text-gray-400 transition-colors hover:text-emerald-400">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Social */}
            <div>
              <h3 className="mb-4 font-bold text-white">Follow Us</h3>
              <div className="flex gap-4">
                <a href="https://www.facebook.com/bunn.nyy.2025/" target="_blank" rel="noopener noreferrer"
                  className="rounded-xl bg-white/5 p-3 text-gray-400 transition-colors hover:bg-emerald-500 hover:text-gray-950">
                  <FiFacebook size={20} />
                </a>
                <a href="https://twitter.com" target="_blank" rel="noopener noreferrer"
                  className="rounded-xl bg-white/5 p-3 text-gray-400 transition-colors hover:bg-emerald-500 hover:text-gray-950">
                  <FiTwitter size={20} />
                </a>
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"
                  className="rounded-xl bg-white/5 p-3 text-gray-400 transition-colors hover:bg-emerald-500 hover:text-gray-950">
                  <FiInstagram size={20} />
                </a>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6 text-center">
            <p className="text-sm text-gray-500">
              &copy; {currentYear} EasyTicket – Online Ticket Booking System. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
