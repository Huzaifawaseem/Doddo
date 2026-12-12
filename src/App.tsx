import React, { useState, useCallback, useEffect, Suspense, lazy } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'motion/react';
import { ContentProvider, useContent } from './context/ContentContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Hero } from './components/Hero.tsx';
import { AboutSection } from './components/AboutSection.tsx';
import { WhyChooseUs } from './components/WhyChooseUs.tsx';
import { Footer } from './components/Footer.tsx';
import { WhatsAppFloatingWidget } from './components/WhatsAppFloatingWidget.tsx';
import { SPA_EASE } from './components/MotionPrimitives.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import {
  buildGeneralBookingWhatsAppUrl,
  buildServiceBookingWhatsAppUrl,
  buildTherapistBookingWhatsAppUrl,
  divertToWhatsApp,
} from './utils/whatsapp.ts';

// Lazy-load below-the-fold sections, secondary routes, and heavy modals
const ServicesSection = lazy(() =>
  import('./components/ServicesSection.tsx').then((m) => ({ default: m.ServicesSection }))
);
const TeamSection = lazy(() =>
  import('./components/TeamSection.tsx').then((m) => ({ default: m.TeamSection }))
);
const TestimonialsSection = lazy(() =>
  import('./components/TestimonialsSection.tsx').then((m) => ({ default: m.TestimonialsSection }))
);
const HowItWorks = lazy(() =>
  import('./components/HowItWorks.tsx').then((m) => ({ default: m.HowItWorks }))
);
const FaqSection = lazy(() =>
  import('./components/FaqSection.tsx').then((m) => ({ default: m.FaqSection }))
);
const CtaBanner = lazy(() =>
  import('./components/CtaBanner.tsx').then((m) => ({ default: m.CtaBanner }))
);
const ServiceDetailView = lazy(() =>
  import('./components/ServiceDetailView.tsx').then((m) => ({ default: m.ServiceDetailView }))
);
const ContactSection = lazy(() =>
  import('./components/ContactSection.tsx').then((m) => ({ default: m.ContactSection }))
);
const AiChatWidget = lazy(() =>
  import('./components/AiChatWidget.tsx').then((m) => ({ default: m.AiChatWidget }))
);
const BookingModal = lazy(() =>
  import('./components/BookingModal.tsx').then((m) => ({ default: m.BookingModal }))
);
const AdminBar = lazy(() =>
  import('./components/AdminBar.tsx').then((m) => ({ default: m.AdminBar }))
);
const AdminLoginModal = lazy(() =>
  import('./components/AdminLoginModal.tsx').then((m) => ({ default: m.AdminLoginModal }))
);
const AdminDashboard = lazy(() =>
  import('./components/AdminDashboard.tsx').then((m) => ({ default: m.AdminDashboard }))
);

function SectionFallback() {
  return <div className="py-16 bg-[#f8f7f4]" aria-hidden="true" />;
}

function MainApp() {
  const { content, isContentLoading, isAdmin } = useContent();

  const [currentView, setCurrentView] = useState<'home' | 'about' | 'services' | 'team' | 'contact' | 'service-detail'>('home');
  const [selectedService, setSelectedService] = useState<any>(null);
  const activeSelectedService =
    content.services.find((s) => s.id === selectedService?.id) ||
    selectedService ||
    content.services[0];
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingServiceId, setBookingServiceId] = useState<string | undefined>();
  const [bookingTherapistId, setBookingTherapistId] = useState<string | undefined>();
  const [highlightedTherapistId, setHighlightedTherapistId] = useState<string | null>(null);

  // Admin Modals state
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const [adminDashboardOpen, setAdminDashboardOpen] = useState(false);
  const [adminDashboardTab, setAdminDashboardTab] = useState('services');

  // Prefetch booking modal, chat, and pre-decode compact WebP images after initial paint
  useEffect(() => {
    const prefetch = () => {
      void import('./components/BookingModal.tsx');
      void import('./components/AiChatWidget.tsx');
      const urls = new Set<string>();
      content.therapists.forEach((t) => t.photo && urls.add(t.photo));
      content.services.forEach((s) => s.image && urls.add(s.image));
      if (content.about?.image) urls.add(content.about.image);
      if (content.testimonials?.image) urls.add(content.testimonials.image);
      urls.forEach((src) => {
        if (src.startsWith('data:image/gif') || src.startsWith('fsmedia:')) return;
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {});
        }
      });
    };
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(prefetch, { timeout: 1200 });
      return () => w.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(prefetch, 400);
    return () => window.clearTimeout(timer);
  }, [content.about?.image, content.services, content.testimonials?.image, content.therapists]);

  // Dynamic Karachi SEO title, canonical URL, and OpenGraph metadata sync per active view
  useEffect(() => {
    const brand = content.contact?.name || 'Royal Massage Spa';
    const viewTitles: Record<string, string> = {
      home: `${brand} | Best Massage Center in DHA Karachi`,
      services: `Massage Services & PKR Rates in Karachi | ${brand}`,
      about: `About Our Sanctuary in DHA Phase 5, Karachi | ${brand}`,
      team: `Certified Massage Therapists in Karachi | ${brand}`,
      contact: `Contact & Reservations in DHA Karachi | ${brand}`,
      'service-detail': `${activeSelectedService?.title || 'Luxury Massage'} in Karachi | ${brand}`,
    };

    const nextTitle = viewTitles[currentView] || `${brand} | Best Massage Center in DHA Karachi`;
    document.title = nextTitle;

    const canonicalUrl = window.location.origin + window.location.pathname;
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    let ogUrl = document.querySelector('meta[property="og:url"]') as HTMLMetaElement | null;
    if (!ogUrl) {
      ogUrl = document.createElement('meta');
      ogUrl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrl);
    }
    ogUrl.setAttribute('content', canonicalUrl);

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', nextTitle);

    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    if (twitterTitle) twitterTitle.setAttribute('content', nextTitle);
  }, [currentView, activeSelectedService?.title, content.contact?.name]);

  const handleOpenBooking = useCallback(
    (serviceId?: string, therapistId?: string) => {
      if (serviceId) {
        const svc = content.services.find((s) => s.id === serviceId);
        if (svc) {
          divertToWhatsApp(buildServiceBookingWhatsAppUrl(content.contact, svc));
          return;
        }
      }
      if (therapistId) {
        const th = content.therapists.find((t) => t.id === therapistId);
        if (th) {
          divertToWhatsApp(buildTherapistBookingWhatsAppUrl(content.contact, th));
          return;
        }
      }
      divertToWhatsApp(buildGeneralBookingWhatsAppUrl(content.contact));
    },
    [content.contact, content.services, content.therapists]
  );

  const handleSelectService = useCallback((service: any) => {
    setSelectedService(service);
    setCurrentView('service-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectTherapist = useCallback(
    (therapist: any) => {
      handleOpenBooking(undefined, therapist.id);
    },
    [handleOpenBooking]
  );

  const handleScrollToTherapist = useCallback((therapistId: string) => {
    void import('./components/TeamSection.tsx');

    const tryScroll = (attemptsLeft: number) => {
      const target = document.getElementById(`therapist-card-${therapistId}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setHighlightedTherapistId(therapistId);
        window.setTimeout(() => {
          setHighlightedTherapistId((prev) => (prev === therapistId ? null : prev));
        }, 2200);
        return;
      }
      if (attemptsLeft > 0) {
        window.setTimeout(() => tryScroll(attemptsLeft - 1), 120);
      } else {
        document.getElementById('team')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    tryScroll(6);
  }, []);

  const handleNavigate = useCallback(
    (view: string, serviceSlug?: string) => {
      if (view === 'services' && serviceSlug) {
        const match = content.services.find((s) => s.slug === serviceSlug);
        if (match) {
          setSelectedService(match);
          setCurrentView('service-detail');
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
      }
      setCurrentView(view as any);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [content.services]
  );

  const handleOpenAdminDashboard = useCallback((tab = 'services') => {
    setAdminDashboardTab(tab);
    setAdminDashboardOpen(true);
  }, []);

  const handleOpenAdminPortal = useCallback(() => {
    if (isAdmin) {
      handleOpenAdminDashboard('services');
    } else {
      setAdminLoginOpen(true);
    }
  }, [isAdmin, handleOpenAdminDashboard]);

  const viewKey = currentView === 'service-detail' ? `service-${activeSelectedService?.id || 'detail'}` : currentView;

  if (isContentLoading) {
    return (
      <div className="min-h-screen bg-[#0f211b] text-[#f8f7f4] flex flex-col items-center justify-center px-6 select-none">
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="w-10 h-10 rounded-full border-2 border-[#d8be92]/25 border-t-[#d8be92] animate-spin" />
          <div className="space-y-1">
            <p className="font-display text-2xl sm:text-3xl tracking-wide text-[#f8f7f4]">
              Royal Massage Spa
            </p>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#d8be92]/80">
              DHA Phase 5 · Karachi
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-[#f8f7f4] text-[#16241f] flex flex-col font-sans selection:bg-[#0f211b] selection:text-[#f8f7f4] ${isAdmin ? 'pt-[72px] md:pt-10' : ''}`}>
      {/* Sticky Top Admin Bar for Huzaifa (loaded only when logged in) */}
      {isAdmin && (
        <Suspense fallback={null}>
          <AdminBar
            onOpenDashboard={handleOpenAdminDashboard}
            onUnlockSync={() => setAdminLoginOpen(true)}
          />
        </Suspense>
      )}

      {/* Navigation Top Bar */}
      <Navbar
        currentView={currentView}
        onNavigate={handleNavigate}
        onOpenBooking={() => handleOpenBooking()}
        onOpenAdminLogin={handleOpenAdminPortal}
      />

      {/* Main Views with smooth transitions */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={viewKey}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: SPA_EASE }}
          >
            {currentView === 'home' && (
              <>
                <Hero
                  onOpenBooking={() => handleOpenBooking()}
                  onExploreServices={() => handleNavigate('services')}
                  onSelectTherapist={handleScrollToTherapist}
                />
                <AboutSection
                  onLearnMore={() => handleNavigate('about')}
                />
                <WhyChooseUs />
                <Suspense fallback={<SectionFallback />}>
                  <ServicesSection
                    onSelectService={handleSelectService}
                    onBookService={(s) => handleOpenBooking(s.id)}
                    onExploreAll={() => handleNavigate('services')}
                  />
                  <TeamSection
                    onSelectTherapist={handleSelectTherapist}
                    highlightedTherapistId={highlightedTherapistId}
                  />
                  <TestimonialsSection
                    onExploreServices={() => handleNavigate('services')}
                  />
                  <HowItWorks />
                  <FaqSection />
                  <CtaBanner
                    onOpenBooking={() => handleOpenBooking()}
                  />
                </Suspense>
              </>
            )}

            {currentView === 'services' && (
              <div className="pt-20">
                <div className="bg-[#0f211b] text-white py-20 px-4 sm:px-6 lg:px-8 text-center">
                  <span className="text-xs uppercase tracking-[0.26em] text-[#d8be92] font-medium block mb-3">
                    Curated Menu · DHA Karachi
                  </span>
                  <motion.h1
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: SPA_EASE }}
                    className="text-4xl sm:text-5xl font-display font-normal text-[#f8f7f4] mb-4"
                  >
                    Our Services
                  </motion.h1>
                  <div className="flex items-center justify-center gap-2 text-xs text-white/75 font-light">
                    <button
                      onClick={() => handleNavigate('home')}
                      className="hover:text-[#d8be92] transition-colors cursor-pointer"
                    >
                      Home
                    </button>
                    <span aria-hidden="true" className="text-white/35">·</span>
                    <span className="text-[#d8be92]">Services</span>
                  </div>
                </div>

                <Suspense fallback={<SectionFallback />}>
                  <ServicesSection
                    onSelectService={handleSelectService}
                    onBookService={(s) => handleOpenBooking(s.id)}
                  />
                  <WhyChooseUs />
                  <CtaBanner onOpenBooking={() => handleOpenBooking()} />
                </Suspense>
              </div>
            )}

            {currentView === 'service-detail' && (
              <Suspense fallback={<SectionFallback />}>
                <ServiceDetailView
                  service={activeSelectedService}
                  onNavigateHome={() => handleNavigate('home')}
                  onSelectService={handleSelectService}
                  onBookService={(s) => handleOpenBooking(s.id)}
                />
              </Suspense>
            )}

            {currentView === 'about' && (
              <div className="pt-20">
                <div className="bg-[#0f211b] text-white py-20 px-4 sm:px-6 lg:px-8 text-center">
                  <span className="text-xs uppercase tracking-[0.26em] text-[#d8be92] font-medium block mb-3">
                    Our Philosophy
                  </span>
                  <motion.h1
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: SPA_EASE }}
                    className="text-4xl sm:text-5xl font-display font-normal text-[#f8f7f4] mb-4"
                  >
                    About Sanctuary
                  </motion.h1>
                  <div className="flex items-center justify-center gap-2 text-xs text-white/75 font-light">
                    <button
                      onClick={() => handleNavigate('home')}
                      className="hover:text-[#d8be92] transition-colors cursor-pointer"
                    >
                      Home
                    </button>
                    <span aria-hidden="true" className="text-white/35">·</span>
                    <span className="text-[#d8be92]">About</span>
                  </div>
                </div>

                <AboutSection />
                <WhyChooseUs />
                <Suspense fallback={<SectionFallback />}>
                  <TeamSection onSelectTherapist={handleSelectTherapist} />
                  <HowItWorks />
                  <CtaBanner onOpenBooking={() => handleOpenBooking()} />
                </Suspense>
              </div>
            )}

            {currentView === 'team' && (
              <div className="pt-20">
                <div className="bg-[#0f211b] text-white py-20 px-4 sm:px-6 lg:px-8 text-center">
                  <span className="text-xs uppercase tracking-[0.26em] text-[#d8be92] font-medium block mb-3">
                    Certified Practitioners
                  </span>
                  <motion.h1
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45, ease: SPA_EASE }}
                    className="text-4xl sm:text-5xl font-display font-normal text-[#f8f7f4] mb-4"
                  >
                    Our Therapists
                  </motion.h1>
                  <div className="flex items-center justify-center gap-2 text-xs text-white/75 font-light">
                    <button
                      onClick={() => handleNavigate('home')}
                      className="hover:text-[#d8be92] transition-colors cursor-pointer"
                    >
                      Home
                    </button>
                    <span aria-hidden="true" className="text-white/35">·</span>
                    <span className="text-[#d8be92]">Our Therapists</span>
                  </div>
                </div>

                <Suspense fallback={<SectionFallback />}>
                  <TeamSection onSelectTherapist={handleSelectTherapist} />
                  <WhyChooseUs />
                  <CtaBanner onOpenBooking={() => handleOpenBooking()} />
                </Suspense>
              </div>
            )}

            {currentView === 'contact' && (
              <Suspense fallback={<SectionFallback />}>
                <ContactSection onNavigateHome={() => handleNavigate('home')} />
              </Suspense>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Global Footer with Admin Login Link */}
      <Footer
        onNavigate={handleNavigate}
        onOpenAdminLogin={handleOpenAdminPortal}
      />

      {/* Interactive Booking Modal */}
      {bookingModalOpen && (
        <Suspense fallback={null}>
          <BookingModal
            isOpen={bookingModalOpen}
            onClose={() => setBookingModalOpen(false)}
            initialServiceId={bookingServiceId}
            initialTherapistId={bookingTherapistId}
          />
        </Suspense>
      )}

      {/* Floating Bottom Left: WhatsApp & Quick Contact */}
      <WhatsAppFloatingWidget
        onContactClick={() => handleNavigate('contact')}
      />

      {/* Floating Bottom Right: Royal Massage Spa, AI Concierge */}
      <Suspense fallback={null}>
        <AiChatWidget
          onOpenBooking={() => handleOpenBooking()}
        />
      </Suspense>

      {/* Admin Login Modal */}
      {adminLoginOpen && (
        <Suspense fallback={null}>
          <AdminLoginModal
            isOpen={adminLoginOpen}
            onClose={() => setAdminLoginOpen(false)}
            onSuccess={() => {
              if (!isAdmin) {
                handleOpenAdminDashboard('services');
              }
            }}
          />
        </Suspense>
      )}

      {/* Full Admin CMS Dashboard */}
      {adminDashboardOpen && (
        <Suspense fallback={null}>
          <AdminDashboard
            isOpen={adminDashboardOpen}
            onClose={() => setAdminDashboardOpen(false)}
            initialTab={adminDashboardTab}
          />
        </Suspense>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ContentProvider>
          <MainApp />
        </ContentProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
