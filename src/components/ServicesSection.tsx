import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useContent } from '../context/ContentContext.tsx';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { FadeUp, SPA_EASE, VIEWPORT_CONFIG } from './MotionPrimitives.tsx';
import { buildServiceBookingWhatsAppUrl } from '../utils/whatsapp.ts';

interface ServicesSectionProps {
  onSelectService: (service: any) => void;
  onBookService: (service: any) => void;
  onExploreAll?: () => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  onSelectService,
  onBookService,
  onExploreAll,
}) => {
  const { content } = useContent();
  const services = content.services;
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const filteredServices =
    activeCategory === 'all'
      ? services
      : services.filter((s) => s.category === activeCategory);

  return (
    <section id="services" className="py-24 bg-white text-[#16241f]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeUp className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-3">
              <span className="h-[1px] w-7 bg-[#9b7d4b]" aria-hidden="true" />
              <span className="text-xs uppercase tracking-[0.24em] text-[#5d7a6c] font-semibold">
                Curated Therapies
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-normal text-[#0f211b] leading-[1.12] text-balance">
              Experience Professional Massage Care in Karachi
            </h2>
          </div>

          {onExploreAll && (
            <motion.button
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={onExploreAll}
              className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white bg-[#0f211b] hover:bg-[#19342b] rounded-xl shadow-sm transition-colors duration-200 self-start md:self-auto cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>View Full Menu</span>
              <ArrowRight className="w-4 h-4 text-[#d8be92]" />
            </motion.button>
          )}
        </FadeUp>

        {/* Segmented Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto p-1.5 bg-[#f2efe9] rounded-xl w-fit max-w-full mb-10 no-scrollbar">
          {[
            { id: 'all', label: 'All Therapies' },
            { id: 'relaxation', label: 'Relaxation' },
            { id: 'therapeutic', label: 'Therapeutic' },
            { id: 'specialty', label: 'Hot Stone & Special' },
            { id: 'couples', label: 'Couples Suites' },
          ].map((tab) => {
            const isActive = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveCategory(tab.id)}
                className={`relative px-4 py-2 rounded-lg text-xs font-medium tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-white'
                    : 'text-[#52635c] hover:text-[#0f211b]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="service-category-active"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 bg-[#0f211b] rounded-lg shadow-sm"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Modern Editorial Service Cards */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          <AnimatePresence mode="popLayout">
            {filteredServices.map((service, idx) => (
              <motion.article
                layout
                key={service.id}
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                viewport={VIEWPORT_CONFIG}
                whileHover={{ y: -5 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(idx * 0.05, 0.22),
                  ease: SPA_EASE,
                }}
                className="bg-[#faf9f6] rounded-3xl overflow-hidden border border-[#e5e1d8] hover:border-[#c4a470]/60 transition-colors duration-300 flex flex-col justify-between group"
              >
                <div>
                  {/* Clean Editorial Photography */}
                  <div
                    onClick={() => onSelectService(service)}
                    className="relative h-64 overflow-hidden bg-[#ece8df] cursor-pointer"
                  >
                    <img
                      src={service.image}
                      alt={service.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0b1914]/55 via-transparent to-transparent opacity-80" />
                    <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-white/90 font-light">
                      <span>{service.duration}</span>
                      <span className="inline-flex items-center gap-1 text-[#d8be92] font-medium">
                        Explore
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-6 sm:p-7">
                    {/* Zero-Pill Unboxed Metadata Line */}
                    <div className="flex items-center gap-2 text-xs text-[#5d7a6c] font-medium mb-2.5 truncate">
                      <span>{service.type}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{service.focusArea}</span>
                    </div>

                    <div className="flex items-baseline justify-between gap-4 mb-3">
                      <h3
                        onClick={() => onSelectService(service)}
                        className="text-2xl font-display font-medium text-[#0f211b] group-hover:text-[#5d7a6c] transition-colors cursor-pointer leading-snug"
                      >
                        {service.title}
                      </h3>
                      <span className="text-base font-semibold text-[#0f211b] tabular-nums whitespace-nowrap shrink-0">
                        {service.priceFormatted || `PKR ${service.price.toLocaleString()}`}
                      </span>
                    </div>

                    <p className="text-sm text-[#52635c] font-light leading-relaxed line-clamp-2">
                      {service.shortDesc}
                    </p>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="px-6 sm:px-7 pb-6 sm:pb-7 pt-4 border-t border-[#e8e4dc] flex items-center gap-3">
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onSelectService(service)}
                    className="py-2.5 px-4 text-xs font-medium text-[#0f211b] hover:bg-[#efece4] border border-[#d6d0c4] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Details
                  </motion.button>
                  <motion.a
                    whileTap={{ scale: 0.97 }}
                    href={buildServiceBookingWhatsAppUrl(content.contact, service)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-2.5 px-4 text-xs font-semibold tracking-wider uppercase text-white bg-[#0f211b] hover:bg-[#19342b] rounded-xl transition-colors cursor-pointer text-center whitespace-nowrap"
                  >
                    Book Session
                  </motion.a>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
};
