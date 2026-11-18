import React from 'react';
import { Link } from 'react-router-dom';
import { FiFacebook, FiTwitter, FiInstagram, FiMapPin } from 'react-icons/fi';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-gray-800 bg-gray-950 text-gray-300">
      <div className="container mx-auto px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {/* Brand */}
          <div>
            <div className="mb-4 flex items-center gap-3 text-xl font-extrabold tracking-tight text-white">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-gray-950"><FiMapPin size={21} /></span>
              <span>Stadium<span className="text-emerald-400">Tickets</span></span>
            </div>
            <p className="max-w-sm text-sm leading-7 text-gray-400">
              Your trusted platform for booking stadium event tickets online. Experience the excitement of live events with ease.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-4 font-bold text-white">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/about" className="text-sm text-gray-400 transition-colors hover:text-emerald-400">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-sm text-gray-400 transition-colors hover:text-emerald-400">
                  Contact
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-sm text-gray-400 transition-colors hover:text-emerald-400">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-sm text-gray-400 transition-colors hover:text-emerald-400">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Social Media */}
          <div>
            <h3 className="mb-4 font-bold text-white">Follow Us</h3>
            <div className="flex gap-4">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-white/5 p-3 text-gray-400 transition-colors hover:bg-emerald-500 hover:text-gray-950"
                aria-label="Facebook"
              >
                <FiFacebook size={20} />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-white/5 p-3 text-gray-400 transition-colors hover:bg-emerald-500 hover:text-gray-950"
                aria-label="Twitter"
              >
                <FiTwitter size={20} />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-white/5 p-3 text-gray-400 transition-colors hover:bg-emerald-500 hover:text-gray-950"
                aria-label="Instagram"
              >
                <FiInstagram size={20} />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-center">
          <p className="text-sm text-gray-500">
            &copy; {currentYear} StadiumTickets. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
