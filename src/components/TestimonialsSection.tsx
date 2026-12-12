import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useContent } from '../context/ContentContext.tsx';
import { Quote, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { FadeUp, SPA_EASE, VIEWPORT_CONFIG } from './MotionPrimitives.tsx';

interface TestimonialsSectionProps {
  onExploreServices?: () => void;
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({ onExploreServices }) => {
  const { content } = useContent();
  const { testimonials, therapists } = content;
  const items = testimonials.items;

  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const prevTestimonial = () => {
    setDirection(-1);
    setCurrentIndex((prev) => (prev === 0 ? items.length - 1 : prev - 1));
  };

  const nextTestimonial = () => {
    setDirection(1);
    setCurrentIndex((prev) => (prev === items.length - 1 ? 0 : prev + 1));
  };

  const current = items[currentIndex] || items[0];

  if (!current) return null;

  return (
    <section className="py-24 bg-white text-[#16241f]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeUp className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-3">
              <span className="h-[1px] w-7 bg-[#9b7d4b]" aria-hidden="true" />
              <span className="text-xs uppercase tracking-[0.24em] text-[#5d7a6c] font-semibold">
                {testimonials.kicker}
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-normal text-[#0f211b] leading-[1.12] text-balance">
              {testimonials.title}
            </h2>
          </div>

          {onExploreServices && (
            <motion.button
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={onExploreServices}
              className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white bg-[#0f211b] hover:bg-[#19342b] rounded-xl shadow-sm transition-colors duration-200 self-start md:self-auto cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Explore Treatments</span>
              <ArrowRight className="w-4 h-4 text-[#d8be92]" />
            </motion.button>
          )}
        </FadeUp>

        {/* Split Editorial Proof Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_CONFIG}
            transition={{ duration: 0.65, ease: SPA_EASE }}
            className="lg:col-span-5 relative rounded-3xl overflow-hidden border border-[#e5e1d8] min-h-[360px] sm:min-h-[420px] group"
          >
            <img
              src={testimonials.image || '/images/testimonial_clients.webp?v=hd3'}
              alt="Relaxed guests enjoying hospitality at Royal Massage Spa Karachi"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b1914]/50 via-transparent to-transparent" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_CONFIG}
            transition={{ duration: 0.65, delay: 0.1, ease: SPA_EASE }}
            className="lg:col-span-7 flex flex-col justify-between bg-[#0f211b] text-white p-8 sm:p-12 rounded-3xl shadow-[0_24px_60px_rgba(15,33,27,0.16)] overflow-hidden"
          >
            <div>
              <div className="flex items-center justify-between mb-8">
                <span className="text-xs text-[#d8be92] uppercase tracking-[0.2em] font-medium tabular-nums">
                  Guest Review · 0{currentIndex + 1} / 0{items.length}
                </span>
                <Quote className="w-10 h-10 text-[#c4a470]/35 rotate-180" />
              </div>

              <AnimatePresence mode="wait" custom={direction}>
                <motion.blockquote
                  key={currentIndex}
                  custom={direction}
                  initial={{ opacity: 0, x: direction * 22 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction * -22 }}
                  transition={{ duration: 0.3, ease: SPA_EASE }}
                  className="text-xl sm:text-2xl font-display font-normal leading-relaxed mb-8 text-[#f8f7f4]"
                >
                  “{current.quote}”
                </motion.blockquote>
              </AnimatePresence>
            </div>

            <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`author-${currentIndex}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: SPA_EASE }}
                >
                  <div className="text-xl font-display font-medium text-white">
                    {current.author}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-white/65 mt-0.5">
                    <span>Verified Guest</span>
                    <span aria-hidden="true">·</span>
                    <span>{current.location}</span>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center gap-2.5">
                <motion.button
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={prevTestimonial}
                  className="w-10 h-10 rounded-xl border border-white/20 flex items-center justify-center hover:bg-white/10 hover:border-[#c4a470]/60 transition-colors cursor-pointer"
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft className="w-4 h-4" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={nextTestimonial}
                  className="w-10 h-10 rounded-xl border border-white/20 flex items-center justify-center hover:bg-white/10 hover:border-[#c4a470]/60 transition-colors cursor-pointer"
                  aria-label="Next testimonial"
                >
                  <ChevronRight className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Clean Proof Bar */}
        <FadeUp delay={0.12} className="mt-14 pt-8 border-t border-[#e5e1d8] flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
          <div className="flex -space-x-2.5">
            {therapists.slice(0, 4).map((t) => (
              <img
                key={t.id}
                src={t.photo}
                alt={t.name}
                loading="lazy"
                decoding="async"
                className="w-9 h-9 rounded-full border-2 border-white object-cover shadow-sm"
                referrerPolicy="no-referrer"
              />
            ))}
          </div>
          <p className="text-sm font-medium text-[#19342b]">
            {testimonials.tagline}
          </p>
        </FadeUp>
      </div>
    </section>
  );
};
