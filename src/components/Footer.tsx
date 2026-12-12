import React, { useState } from 'react';
import { RoyalLogo } from './RoyalLogo.tsx';
import { useContent } from '../context/ContentContext.tsx';
import { Phone, Mail, MapPin, Clock, ArrowRight, Check, Settings, LogOut } from 'lucide-react';

interface FooterProps {
  onNavigate: (view: string, serviceSlug?: string) => void;
  onOpenAdminLogin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenAdminLogin }) => {
  const { content, isAdmin, logout } = useContent();
  const { contact, services } = content;

  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;

    setLoading(true);
    try {
      await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      setSubscribed(true);
      setEmail('');
    } catch {
      setSubscribed(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-[#0b1914] text-white pt-16 pb-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Brand & Newsletter */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between pb-12 border-b border-white/10 gap-8">
          <div>
            <RoyalLogo variant="light" size="lg" showSubtext />
            <p className="text-sm text-white/70 max-w-sm mt-4 font-light leading-relaxed">
              {contact.tagline}
            </p>
          </div>

          <div className="w-full lg:w-auto min-w-[300px] max-w-md">
            <h3 className="text-2xl font-display font-medium text-[#f8f7f4] mb-3">
              Seasonal Sanctuary Offers
            </h3>

            {subscribed ? (
              <div className="flex items-center gap-2.5 p-3.5 bg-white/10 text-[#d8be92] rounded-xl text-xs font-medium border border-white/10">
                <Check className="w-4 h-4 text-[#d8be92]" />
                <span>Thank you for subscribing. We will share private wellness offers soon.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="relative flex items-center">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  required
                  className="w-full py-3.5 pl-4 pr-14 text-sm bg-white/8 text-white border border-white/15 rounded-xl placeholder-white/45 focus:outline-none focus:ring-2 focus:ring-[#c4a470]"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="absolute right-1.5 p-2.5 bg-[#efeae0] text-[#0f211b] rounded-lg hover:bg-white transition-colors cursor-pointer"
                  aria-label="Subscribe to newsletter"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* 3 Directory Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 py-12 border-b border-white/10 text-sm">
          <div>
            <h4 className="text-lg font-display font-medium text-[#d8be92] mb-4">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-white/75 font-light">
              {[
                { label: 'Home', view: 'home' },
                { label: 'About Sanctuary', view: 'about' },
                { label: 'Treatments & Rates', view: 'services' },
                { label: 'Our Therapists', view: 'team' },
                { label: 'Contact & Booking', view: 'contact' },
              ].map((item) => (
                <li key={item.view}>
                  <button
                    onClick={() => {
                      onNavigate(item.view);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-display font-medium text-[#d8be92] mb-4">
              Treatments
            </h4>
            <ul className="space-y-2.5 text-white/75 font-light">
              {services.map((service) => (
                <li key={service.id}>
                  <button
                    onClick={() => {
                      onNavigate('services', service.slug);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    {service.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-display font-medium text-[#d8be92] mb-4">
              Visit Us
            </h4>
            <div className="space-y-3.5 text-white/75 font-light">
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#c4a470] mt-1 shrink-0" />
                <a href={`tel:${contact.phone}`} className="hover:text-white transition-colors tabular-nums">
                  {contact.phone}
                </a>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#c4a470] mt-1 shrink-0" />
                <a href={`mailto:${contact.email}`} className="hover:text-white transition-colors break-all">
                  {contact.email}
                </a>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#c4a470] mt-1 shrink-0" />
                <span>{contact.address}</span>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#c4a470] mt-1 shrink-0" />
                <span>{contact.workingHours}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Active Admin Controls */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-white/50 gap-4">
          <p>© 2026 {contact.name}. All Rights Reserved.</p>
          {isAdmin && (
            <div className="flex items-center gap-3">
              <button
                onClick={onOpenAdminLogin}
                className="inline-flex items-center gap-1.5 text-[#d8be92] hover:text-white transition-colors cursor-pointer border border-white/15 px-3 py-1.5 rounded-lg"
              >
                <Settings className="w-3.5 h-3.5" />
                <span>Admin Dashboard</span>
              </button>
              <button
                onClick={logout}
                className="inline-flex items-center gap-1.5 text-red-200 hover:text-white bg-red-950/60 hover:bg-red-900/80 transition-colors cursor-pointer border border-red-400/25 px-3 py-1.5 rounded-lg"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
};
