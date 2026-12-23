import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import CustomerLayout from '../layouts/CustomerLayout';
import { FaqSection } from '../layouts/Footer';
import { FiMail, FiPhone, FiMapPin, FiClock, FiFacebook, FiInstagram, FiSend, FiCheckCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../api/axios';

const ContactUs = () => {
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleChange = (e) => setFormData(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error('Please fill in all required fields');
      return;
    }
    setLoading(true);
    try {
      await api.post('/contact', formData);
      setSent(true);
      toast.success('Message sent! We\'ll reply within 24 hours.');
    } catch {
      toast.error('Failed to send message. Please try again.');
    }
    setLoading(false);
  };

  const contacts = [
    {
      icon: FiMail,
      label: 'Email Us',
      value: 'support@easyticket.kh',
      sub: 'We reply within 24 hours',
      color: '#12b87e',
      href: 'mailto:support@easyticket.kh',
    },
    {
      icon: FiPhone,
      label: 'Call Us',
      value: '+855 23 123 456',
      sub: 'Mon–Sat, 8am – 6pm',
      color: '#fbbf24',
      href: 'tel:+85523123456',
    },
    {
      icon: FiMapPin,
      label: 'Visit Us',
      value: 'Phnom Penh, Cambodia',
      sub: 'Near Olympic Stadium',
      color: '#a855f7',
      href: 'https://maps.google.com/?q=Olympic+Stadium+Phnom+Penh',
    },
    {
      icon: FiClock,
      label: 'Working Hours',
      value: 'Mon – Sat',
      sub: '8:00 AM – 6:00 PM',
      color: '#38bdf8',
      href: null,
    },
  ];

  return (
    <CustomerLayout>
      {/* Hero */}
      <div className="relative -mx-4 sm:-mx-6 mb-12 overflow-hidden rounded-3xl"
        style={{ background: 'linear-gradient(135deg, #0d7a55 0%, #12b87e 50%, #064e3b 100%)', minHeight: 220 }}>
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #fff 1px, transparent 1px), radial-gradient(circle at 80% 20%, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }}/>
        <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 py-16">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-black mb-4"
            style={{ background: 'rgba(255,255,255,0.15)', color: '#fef08a', border: '1px solid rgba(255,255,255,0.25)' }}>
            🇰🇭 EasyTicket Support
          </span>
          <h1 className="text-4xl md:text-5xl font-black text-white mb-3">Contact Us</h1>
          <p className="text-emerald-100 text-lg max-w-lg" style={{ lineHeight: 1.8 }}>
            Have a question or need help? We're here for you.
            <span className="block font-khmer text-sm mt-1" style={{ color: '#86efac' }}>យើងនៅទីនេះដើម្បីជួយអ្នក</span>
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        {/* Contact cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {contacts.map(({ icon: Icon, label, value, sub, color, href }) => (
            <div key={label} className="card text-center group hover:-translate-y-1 transition-transform duration-150">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3"
                style={{ background: color + '18', border: `1px solid ${color}33` }}>
                <Icon size={22} style={{ color }}/>
              </div>
              <p className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-1">{label}</p>
              {href ? (
                <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer"
                  className="font-black text-gray-900 dark:text-white hover:underline block" style={{ color }}>
                  {value}
                </a>
              ) : (
                <p className="font-black text-gray-900 dark:text-white">{value}</p>
              )}
              <p className="text-xs text-gray-400 mt-1">{sub}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Contact Form */}
          <div className="lg:col-span-3">
            <div className="card">
              <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-1">Send us a message</h2>
              <p className="text-sm text-gray-500 mb-6">Fill in the form and we'll get back to you within 24 hours.</p>

              {sent ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <FiCheckCircle size={56} className="mb-4" style={{ color: '#12b87e' }}/>
                  <h3 className="text-xl font-black text-gray-900 dark:text-white mb-2">Message Sent!</h3>
                  <p className="text-gray-500 mb-6">Thank you for reaching out. We'll reply to <strong>{formData.email}</strong> within 24 hours.</p>
                  <button onClick={() => { setSent(false); setFormData({ name: '', email: '', subject: '', message: '' }); }}
                    className="btn-primary">Send Another Message</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <input type="text" name="name" value={formData.name} onChange={handleChange}
                        placeholder="Lorn Bonny"
                        className="input-field"/>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <input type="email" name="email" value={formData.email} onChange={handleChange}
                        placeholder="you@example.com"
                        className="input-field"/>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">Subject</label>
                    <select name="subject" value={formData.subject} onChange={handleChange} className="input-field">
                      <option value="">Select a topic…</option>
                      <option value="booking">Booking Issue</option>
                      <option value="payment">Payment Problem</option>
                      <option value="ticket">Ticket Question</option>
                      <option value="refund">Refund Request</option>
                      <option value="account">Account Help</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1.5">
                      Message <span className="text-red-500">*</span>
                    </label>
                    <textarea name="message" value={formData.message} onChange={handleChange}
                      rows={5} placeholder="Describe your question or issue in detail…"
                      className="input-field resize-none"/>
                  </div>

                  <button type="submit" disabled={loading}
                    className="btn-primary w-full flex items-center justify-center gap-2 py-3.5">
                    {loading
                      ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/><span>Sending…</span></>
                      : <><FiSend size={16}/><span>Send Message</span></>
                    }
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right side info */}
          <div className="lg:col-span-2 space-y-4">
            {/* Map placeholder */}
            <div className="card overflow-hidden p-0">
              <iframe
                title="EasyTicket Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3908.9!2d104.9282!3d11.5649!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3109513dc76a6be3%3A0x9b92571068e76c9e!2sOlympic%20Stadium%20Phnom%20Penh!5e0!3m2!1sen!2skh!4v1"
                width="100%" height="200"
                style={{ border: 0, display: 'block' }}
                allowFullScreen loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="p-4">
                <p className="font-black text-gray-900 dark:text-white text-sm">📍 Olympic Stadium Area</p>
                <p className="text-xs text-gray-500 mt-0.5">Phnom Penh, Cambodia</p>
              </div>
            </div>

            {/* FAQ quick links */}
            <div className="card">
              <h3 className="font-black text-gray-900 dark:text-white mb-4">Quick Help</h3>
              <div className="space-y-3">
                {[
                  { q: 'How do I book a ticket?', a: 'Browse events → Select seats → Checkout → Pay with KHQR or card.' },
                  { q: 'Can I cancel my booking?', a: 'Bookings can be cancelled before the event from My Bookings page.' },
                  { q: 'What payment methods?', a: 'KHQR, ABA Pay, Wing, and Credit Card.' },
                  { q: 'How do I get my ticket?', a: 'Your e-ticket is emailed instantly and available in My Bookings.' },
                ].map(({ q, a }) => (
                  <details key={q} className="group">
                    <summary className="cursor-pointer text-sm font-bold text-gray-700 dark:text-gray-200 list-none flex items-center justify-between gap-2 py-1">
                      {q}
                      <span className="text-emerald-500 text-lg group-open:rotate-45 transition-transform duration-150 flex-shrink-0">+</span>
                    </summary>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 pb-1 pl-0 leading-relaxed">{a}</p>
                  </details>
                ))}
              </div>
            </div>

            {/* Social */}
            <div className="card">
              <h3 className="font-black text-gray-900 dark:text-white mb-3">Follow Us</h3>
              <div className="flex gap-3">
                {[
                  { icon: FiFacebook, label: 'Facebook', color: '#1877f2', href: 'https://www.facebook.com/bunn.nyy.2025/' },
                  { icon: FiInstagram, label: 'Instagram', color: '#e1306c', href: 'https://www.instagram.com/' },
                ].map(({ icon: Icon, label, color, href }) => (
                  <a key={label} href={href} target="_blank" rel="noreferrer"
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-transform hover:scale-105"
                    style={{ background: color + '12', color, border: `1px solid ${color}30` }}>
                    <Icon size={16}/> {label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* FAQ Section */}
      <div className="mt-12 -mx-4 sm:-mx-6">
        <FaqSection light={true} />
      </div>
    </CustomerLayout>
  );
};

export default ContactUs;
