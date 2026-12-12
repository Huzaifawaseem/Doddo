import React from 'react';
import { motion } from 'motion/react';
import { useContent } from '../context/ContentContext.tsx';
import { ArrowRight } from 'lucide-react';
import { FadeUp, SPA_EASE, VIEWPORT_CONFIG } from './MotionPrimitives.tsx';

interface AboutSectionProps {
  onLearnMore?: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onLearnMore }) => {
  const { content } = useContent();
  const { about } = content;

  return (
    <section id="about" className="py-24 bg-[#f8f7f4] text-[#16241f] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          {/* Left Column: Editorial Narrative & Hairline Metrics */}
          <FadeUp className="lg:col-span-7 flex flex-col justify-between space-y-8">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-7 bg-[#9b7d4b]" aria-hidden="true" />
                <span className="text-xs uppercase tracking-[0.24em] text-[#5d7a6c] font-semibold">
                  {about.kicker}
                </span>
              </div>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-normal text-[#0f211b] leading-[1.12] text-balance">
                {about.title}
              </h2>

              <p className="text-base sm:text-lg text-[#52635c] leading-relaxed font-light max-w-2xl">
                {about.description}
              </p>

              {onLearnMore && (
                <div className="pt-1">
                  <motion.button
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={onLearnMore}
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#0f211b] hover:text-[#5d7a6c] transition-colors cursor-pointer"
                  >
                    <span>Discover Our Sanctuary</span>
                    <ArrowRight className="w-4 h-4 text-[#9b7d4b]" />
                  </motion.button>
                </div>
              )}
            </div>

            {/* Clean Hairline Metrics Strip (No Box-Within-Box Clutter) */}
            <div className="pt-8 border-t border-[#e2ddd3] grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#e2ddd3]">
              {about.stats.map((s, idx) => (
                <div
                  key={idx}
                  className={`${idx === 0 ? 'pb-4 sm:pb-0 sm:pr-6' : idx === 1 ? 'py-4 sm:py-0 sm:px-6' : 'pt-4 sm:pt-0 sm:pl-6'}`}
                >
                  <div className="text-3xl sm:text-4xl font-display font-medium text-[#0f211b] tabular-nums tracking-tight">
                    {s.value}
                  </div>
                  <div className="text-xs text-[#52635c] font-medium mt-1.5 tracking-wide">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </FadeUp>

          {/* Right Column: Full-Height Editorial Frame with Dark Glass Stat Card */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_CONFIG}
            transition={{ duration: 0.7, delay: 0.1, ease: SPA_EASE }}
            className="lg:col-span-5 relative flex flex-col"
          >
            <div className="relative flex-1 rounded-3xl overflow-hidden shadow-[0_24px_60px_rgba(15,33,27,0.12)] border border-[#e5e1d8] min-h-[380px] sm:min-h-[460px] group">
              <motion.img
                src={about.image || '/images/service_about.webp?v=hd3'}
                alt="Professional massage therapist caring for guest at Royal Massage Spa Karachi"
                loading="lazy"
                decoding="async"
                whileHover={{ scale: 1.04 }}
                transition={{ duration: 0.65, ease: SPA_EASE }}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b1914]/65 via-transparent to-transparent pointer-events-none" />

              {/* Sleek Architectural Overlay Card */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_CONFIG}
                transition={{ duration: 0.6, delay: 0.25, ease: SPA_EASE }}
                className="absolute bottom-4 left-4 right-4 sm:left-6 sm:right-6 bg-[#0f211b]/90 backdrop-blur-xl p-5 sm:p-6 rounded-2xl border border-white/15 text-white shadow-xl"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-3xl font-display font-medium text-[#d8be92] tabular-nums">
                    {about.badgeNumber}
                  </span>
                  <span className="text-[11px] uppercase tracking-[0.2em] text-white/60">
                    DHA Karachi
                  </span>
                </div>
                <div className="text-base font-display font-medium text-white mt-1">
                  {about.badgeTitle}
                </div>
                <p className="text-xs text-white/75 mt-1.5 leading-relaxed font-light">
                  {about.badgeDesc}
                </p>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
