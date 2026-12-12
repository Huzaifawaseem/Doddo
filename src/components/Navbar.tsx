import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RoyalLogo } from './RoyalLogo.tsx';
import { Menu, X, Phone, Clock, MapPin, LogOut, Settings, ArrowUpRight } from 'lucide-react';
import { useContent } from '../context/ContentContext.tsx';
import { SPA_EASE } from './MotionPrimitives.tsx';
import { WhatsAppIcon } from './WhatsAppIcon.tsx';
import { buildGeneralBookingWhatsAppUrl } from '../utils/whatsapp.ts';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string, serviceSlug?: string) => void;
  onOpenBooking: (serviceName?: string) => void;
  onOpenAdminLogin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  onOpenBooking,
  onOpenAdminLogin,
}) => {
  const { content, isAdmin, logout } = useContent();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const logoClickCountRef = useRef(0);
  const logoClickTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    return () => {
      if (logoClickTimerRef.current) {
        window.clearTimeout(logoClickTimerRef.current);
      }
    };
  }, []);

  const navLinks = [
    { label: 'Home', view: 'home' },
    { label: 'About', view: 'about' },
    { label: 'Services', view: 'services' },
    { label: 'Therapists', view: 'team' },
    { label: 'Contact', view: 'contact' },
  ];

  const handleLinkClick = (view: string) => {
    onNavigate(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogoClick = () => {
    logoClickCountRef.current += 1;
    if (logoClickTimerRef.current) {
      window.clearTimeout(logoClickTimerRef.current);
    }
    if (logoClickCountRef.current >= 5) {
      logoClickCountRef.current = 0;
      logoClickTimerRef.current = null;
      setMobileMenuOpen(false);
      onOpenAdminLogin();
      return;
    }
    logoClickTimerRef.current = window.setTimeout(() => {
      logoClickCountRef.current = 0;
      logoClickTimerRef.current = null;
    }, 2500);
    handleLinkClick('home');
  };

  return (
    <>
      <header
        className={`fixed left-0 right-0 z-40 transition-all duration-300 ${
          isAdmin ? 'top-[72px] md:top-10' : 'top-0'
        } ${
          isScrolled
            ? 'bg-[#0f211b]/90 backdrop-blur-xl border-b border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.2)] py-3'
            : 'bg-gradient-to-b from-[#0a1612]/80 via-[#0a1612]/40 to-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-8">
            {/* Zone 1: Single text wordmark (5 rapid clicks opens Admin Login) */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleLogoClick}
              className="text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#c4a470] rounded-lg shrink-0 select-none"
              aria-label="Royal Massage Spa Karachi Home"
            >
              <RoyalLogo variant="light" size="md" showSubtext={false} />
            </motion.button>

            {/* Zone 2: Clean single-line typography navigation */}
            <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
              {navLinks.map((link) => {
                const isActive = currentView === link.view;
                return (
                  <button
                    key={link.view}
                    onClick={() => handleLinkClick(link.view)}
                    className={`relative cursor-pointer whitespace-nowrap shrink-0 transition-colors py-1.5 tracking-wide ${
                      isActive
                        ? 'text-white font-semibold'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-underline"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#c4a470] rounded-full"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Single primary action + mobile drawer trigger */}
            <div className="flex items-center gap-3 shrink-0">
              <motion.a
                whileHover={{ y: -1, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                href={buildGeneralBookingWhatsAppUrl(content.contact)}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold tracking-wider uppercase text-[#0f211b] bg-[#efeae0] hover:bg-white rounded-xl shadow-sm transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{content.hero.ctaText || 'Book Your Massage'}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#0f211b]/70" />
              </motion.a>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2.5 text-white/90 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ duration: 0.32, ease: SPA_EASE }}
            className="fixed inset-0 z-50 md:hidden flex flex-col bg-[#0f211b] text-white"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <RoyalLogo variant="light" size="sm" showSubtext />
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-xl cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-8 flex flex-col justify-between">
              <div className="space-y-4">
                <span className="text-[11px] font-medium uppercase tracking-[0.25em] text-[#c4a470]">
                  Menu
                </span>
                <nav className="flex flex-col divide-y divide-white/10">
                  {navLinks.map((link, idx) => (
                    <motion.button
                      key={link.view}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.05 + idx * 0.04, duration: 0.3, ease: SPA_EASE }}
                      onClick={() => handleLinkClick(link.view)}
                      className={`text-left text-2xl font-display py-3.5 transition-colors cursor-pointer flex items-center justify-between ${
                        currentView === link.view
                          ? 'text-[#d8be92] font-semibold'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      <span>{link.label}</span>
                      {currentView === link.view && (
                        <span className="text-xs font-sans uppercase tracking-widest text-[#c4a470]">
                          Active
                        </span>
                      )}
                    </motion.button>
                  ))}
                </nav>

                <div className="pt-6 space-y-2.5">
                  <a
                    href={buildGeneralBookingWhatsAppUrl(content.contact)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full py-3.5 px-4 text-center text-xs font-semibold uppercase tracking-wider text-[#0f211b] bg-[#efeae0] hover:bg-white rounded-xl shadow-md transition-colors cursor-pointer"
                  >
                    {content.hero.ctaText || 'Book Your Massage'}
                  </a>

                  {isAdmin && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        onClick={() => {
                          setMobileMenuOpen(false);
                          onOpenAdminLogin();
                        }}
                        className="py-3 px-3 text-center text-xs font-medium text-[#d8be92] hover:text-white border border-white/15 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        <span>Admin CMS</span>
                      </button>
                      <button
                        onClick={() => {
                          setMobileMenuOpen(false);
                          logout();
                        }}
                        className="py-3 px-3 text-center text-xs font-semibold text-red-200 hover:text-white bg-red-950/60 hover:bg-red-900/80 border border-red-400/25 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-8 border-t border-white/10 space-y-3 text-xs text-white/75">
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-[#c4a470] shrink-0" />
                  <span>{content.contact.address}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-[#c4a470] shrink-0" />
                  <span>{content.contact.workingHours}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#c4a470] shrink-0" />
                  <a href={`tel:${content.contact.phone}`} className="hover:text-white">
                    {content.contact.displayPhone}
                  </a>
                </div>
                <div className="pt-2">
                  <a
                    href={content.contact.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 bg-[#25D366] text-white font-semibold rounded-xl text-xs hover:bg-[#20ba5a] transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4 shrink-0" />
                    Chat on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
