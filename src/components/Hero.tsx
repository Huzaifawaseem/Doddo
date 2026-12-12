import React from 'react';
import { motion } from 'motion/react';
import { useContent } from '../context/ContentContext.tsx';
import { ArrowRight } from 'lucide-react';
import { SPA_EASE } from './MotionPrimitives.tsx';
import { buildGeneralBookingWhatsAppUrl } from '../utils/whatsapp.ts';

interface HeroProps {
  onOpenBooking: () => void;
  onExploreServices: () => void;
  onSelectTherapist?: (therapistId: string) => void;
}

export const Hero: React.FC<HeroProps> = ({
  onOpenBooking,
  onExploreServices,
  onSelectTherapist,
}) => {
  const { content } = useContent();
  const { hero, therapists, contact } = content;
  const featuredTherapists = therapists.slice(0, 4);

  return (
    <section className="relative min-h-[94vh] flex flex-col justify-between bg-[#0f211b] text-white pt-28 pb-10 overflow-hidden">
      {/* Ambient Botanical Backdrop */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <motion.img
          src={hero.backgroundImage || '/images/hero_spa_back.webp?v=hd3'}
          alt="Royal Massage Spa Karachi relaxing spa interior"
          fetchPriority="high"
          decoding="sync"
          initial={{ scale: 1.07, opacity: 0.32 }}
          animate={{ scale: [1.04, 1.1], opacity: 0.44 }}
          transition={{
            opacity: { duration: 1.0, ease: SPA_EASE },
            scale: { duration: 22, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' },
          }}
          className="w-full h-full object-cover object-center filter contrast-105 will-change-transform"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a1612]/80 via-[#0f211b]/55 to-[#0b1914]" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 70% 50% at 50% 42%, rgba(196, 164, 112, 0.12), transparent 72%)',
          }}
        />
      </div>

      {/* Centerpiece Editorial Composition */}
      <div className="flex-1 flex items-center justify-center relative z-10 py-10">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: 0.1,
                delayChildren: 0.06,
              },
            },
          }}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center"
        >
          {/* Editorial Eyebrow */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 12 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: SPA_EASE } },
            }}
            className="flex items-center gap-3 mb-5"
          >
            <span className="h-[1px] w-8 bg-[#c4a470]/60 hidden sm:inline-block" aria-hidden="true" />
            <span className="text-xs uppercase tracking-[0.28em] text-[#d8be92] font-medium">
              {hero.kicker}
            </span>
            <span className="h-[1px] w-8 bg-[#c4a470]/60 hidden sm:inline-block" aria-hidden="true" />
          </motion.div>

          {/* Editorial Display Headline */}
          <motion.h1
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: SPA_EASE } },
            }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-[4.25rem] font-display font-normal tracking-tight text-[#f8f7f4] mb-6 max-w-3xl leading-[1.08] text-balance"
          >
            {hero.title}
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            variants={{
              hidden: { opacity: 0, y: 16 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: SPA_EASE } },
            }}
            className="text-base sm:text-lg text-white/80 max-w-2xl font-light leading-relaxed mb-9"
          >
            {hero.subtitle}
          </motion.p>

          {/* Primary Action & Secondary Action */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 16 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.58, ease: SPA_EASE } },
            }}
            className="flex flex-col sm:flex-row items-center gap-3.5 mb-11 w-full sm:w-auto"
          >
            <motion.a
              href={buildGeneralBookingWhatsAppUrl(contact)}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-[#0f211b] bg-[#efeae0] hover:bg-white rounded-xl shadow-[0_14px_34px_rgba(0,0,0,0.28)] transition-colors duration-200 cursor-pointer whitespace-nowrap"
            >
              <span>{hero.ctaText || 'Book Your Massage'}</span>
              <ArrowRight className="w-4 h-4" />
            </motion.a>

            <motion.button
              onClick={onExploreServices}
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              className="w-full sm:w-auto px-7 py-3.5 text-xs sm:text-sm font-medium tracking-wide text-white/90 hover:text-white bg-white/10 backdrop-blur-md hover:bg-white/15 border border-white/20 rounded-xl transition-colors duration-200 cursor-pointer whitespace-nowrap"
            >
              {hero.secondaryCtaText || 'Explore Treatments'}
            </motion.button>
          </motion.div>

          {/* Therapist Social Proof Cluster */}
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 14 },
              visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: SPA_EASE } },
            }}
            className="flex flex-col sm:flex-row items-center gap-3.5"
          >
            <div className="flex -space-x-2 items-center py-1">
              {featuredTherapists.map((t, index) => {
                const stepDelay = 0.72;
                const pulseDuration = 0.9;
                const totalCycle = Math.max(featuredTherapists.length * stepDelay, 2.8);
                const repeatDelay = Math.max(totalCycle - pulseDuration, 0.6);

                return (
                  <motion.button
                    key={t.id}
                    type="button"
                    onClick={() => onSelectTherapist?.(t.id)}
                    title={`View ${t.name}`}
                    aria-label={`Scroll to ${t.name}`}
                    initial={{ opacity: 0, scale: 0.85, zIndex: index + 1 }}
                    animate={{
                      opacity: 1,
                      scale: [1, 1.24, 1],
                      y: [0, -3, 0],
                      zIndex: [index + 1, 20, index + 1],
                    }}
                    whileHover={{ y: -4, scale: 1.26, zIndex: 30 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{
                      opacity: { delay: 0.35 + index * 0.08, duration: 0.4, ease: SPA_EASE },
                      scale: {
                        delay: 0.6 + index * stepDelay,
                        duration: pulseDuration,
                        repeat: Infinity,
                        repeatDelay,
                        times: [0, 0.45, 1],
                        ease: 'easeInOut',
                      },
                      y: {
                        delay: 0.6 + index * stepDelay,
                        duration: pulseDuration,
                        repeat: Infinity,
                        repeatDelay,
                        times: [0, 0.45, 1],
                        ease: 'easeInOut',
                      },
                      zIndex: {
                        delay: 0.6 + index * stepDelay,
                        duration: pulseDuration,
                        repeat: Infinity,
                        repeatDelay,
                        times: [0, 0.45, 1],
                      },
                    }}
                    className="relative rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[#c4a470] origin-center will-change-transform"
                  >
                    <img
                      src={t.photo}
                      alt={t.name}
                      className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border-2 border-[#d8be92]/80 object-cover object-top shadow-[0_4px_14px_rgba(0,0,0,0.38)]"
                      referrerPolicy="no-referrer"
                    />
                  </motion.button>
                );
              })}
            </div>
            <p className="text-xs sm:text-sm text-white/80 font-light">
              {hero.socialProofText}
            </p>
          </motion.div>
        </motion.div>
      </div>

      {/* Clean Architectural Sanctuary Strip (Zero-Pill Metadata) */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, delay: 0.45, ease: SPA_EASE }}
        className="relative z-10 max-w-5xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-6 border-t border-white/15"
      >
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/75 font-light tracking-wide">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span className="text-[#d8be92] font-medium">DHA Karachi</span>
            <span aria-hidden="true" className="text-white/30">·</span>
            <span>{contact.workingHours}</span>
            <span aria-hidden="true" className="text-white/30">·</span>
            <span>{contact.displayPhone}</span>
          </div>

          <div className="flex items-center gap-4 text-white/70">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#d8be92] transition-colors text-xs"
              aria-label="Facebook"
            >
              Facebook
            </a>
            <span aria-hidden="true" className="text-white/25">/</span>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#d8be92] transition-colors text-xs"
              aria-label="Instagram"
            >
              Instagram
            </a>
            <span aria-hidden="true" className="text-white/25">/</span>
            <a
              href={contact.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#d8be92] transition-colors text-xs"
              aria-label="WhatsApp"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
