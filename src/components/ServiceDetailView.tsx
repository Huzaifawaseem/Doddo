import React from 'react';
import { motion } from 'motion/react';
import { useContent } from '../context/ContentContext.tsx';
import { Clock, Flower, User, MapPin, Phone, Mail, Check, ArrowRight } from 'lucide-react';
import { FadeUp, StaggerGrid, staggerItemVariants, SPA_EASE } from './MotionPrimitives.tsx';
import { buildServiceBookingWhatsAppUrl } from '../utils/whatsapp.ts';

interface ServiceDetailViewProps {
  service: any;
  onNavigateHome: () => void;
  onSelectService: (service: any) => void;
  onBookService: (service: any) => void;
}

export const ServiceDetailView: React.FC<ServiceDetailViewProps> = ({
  service,
  onNavigateHome,
  onSelectService,
  onBookService,
}) => {
  const { content } = useContent();
  const { contact, services } = content;

  const currentService =
    services.find((s) => s.id === service.id || s.slug === service.slug) || service;
  const otherServices = services.filter((s) => s.id !== currentService.id);

  return (
    <div className="pt-20 pb-24 bg-[#f8f7f4] text-[#16241f]">
      {/* Editorial Banner */}
      <div className="relative bg-[#0f211b] text-white py-20 px-4 sm:px-6 lg:px-8 overflow-hidden text-center">
        <div className="absolute inset-0 opacity-25">
          <img
            src={currentService.image}
            alt={currentService.title}
            decoding="async"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0b1914]/85 via-[#0f211b]/80 to-[#0f211b]" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: SPA_EASE }}
          className="relative z-10 max-w-4xl mx-auto"
        >
          <span className="text-xs uppercase tracking-[0.25em] text-[#d8be92] font-medium block mb-3">
            {currentService.type} · {currentService.duration}
          </span>
          <h1 className="text-4xl sm:text-5xl font-display font-normal text-[#f8f7f4] mb-4">
            {currentService.title}
          </h1>

          <div className="flex items-center justify-center gap-2 text-xs text-white/75 font-light">
            <button
              onClick={onNavigateHome}
              className="hover:text-[#d8be92] transition-colors cursor-pointer"
            >
              Home
            </button>
            <span aria-hidden="true" className="text-white/35">·</span>
            <span className="text-[#d8be92]">{currentService.title}</span>
          </div>
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main Editorial Column */}
          <div className="lg:col-span-8 space-y-10">
            <FadeUp className="rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(15,33,27,0.1)] border border-[#e5e1d8] h-80 sm:h-[440px]">
              <img
                src={currentService.image}
                alt={currentService.title}
                decoding="async"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </FadeUp>

            <FadeUp delay={0.06}>
              <h2 className="text-3xl sm:text-4xl font-display font-normal text-[#0f211b] mb-4">
                Treatment Overview
              </h2>
              <p className="text-base text-[#52635c] leading-relaxed font-light">
                {currentService.fullDesc}
              </p>
            </FadeUp>

            <div className="pt-4 border-t border-[#e5e1d8]">
              <FadeUp>
                <h3 className="text-2xl font-display font-medium text-[#0f211b] mb-5">
                  Therapeutic Benefits
                </h3>
              </FadeUp>
              <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 gap-3.5" staggerDelay={0.05}>
                {(currentService.benefits || []).map((benefit: string, idx: number) => (
                  <motion.div
                    key={idx}
                    variants={staggerItemVariants}
                    className="flex items-center gap-3 text-sm text-[#16241f]"
                  >
                    <div className="w-6 h-6 rounded-full bg-[#ebe6dc] text-[#0f211b] flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 stroke-[2.2]" />
                    </div>
                    <span>{benefit}</span>
                  </motion.div>
                ))}
              </StaggerGrid>
            </div>

            <FadeUp delay={0.08} className="pt-4 border-t border-[#e5e1d8]">
              <h3 className="text-2xl font-display font-medium text-[#0f211b] mb-4">
                What to Expect
              </h3>
              <p className="text-base text-[#52635c] leading-relaxed font-light bg-white p-7 rounded-2xl border border-[#e5e1d8]">
                {currentService.whatToExpect}
              </p>
            </FadeUp>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <FadeUp delay={0.08} className="bg-[#0f211b] text-white p-7 rounded-3xl shadow-xl">
              <h3 className="text-xl font-display font-medium text-[#d8be92] mb-6 pb-3 border-b border-white/15">
                Session Summary
              </h3>

              <div className="space-y-4 text-sm text-white/85 font-light">
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-[#c4a470] shrink-0" />
                  <span>
                    <strong className="font-medium text-white">Duration:</strong> {currentService.duration}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <Flower className="w-4 h-4 text-[#c4a470] shrink-0" />
                  <span>
                    <strong className="font-medium text-white">Modality:</strong> {currentService.type}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <User className="w-4 h-4 text-[#c4a470] shrink-0" />
                  <span>
                    <strong className="font-medium text-white">Focus Area:</strong> {currentService.focusArea}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-[#c4a470] shrink-0" />
                  <span>
                    <strong className="font-medium text-white">Location:</strong> DHA Karachi
                  </span>
                </div>

                <div className="flex items-baseline justify-between pt-4 mt-2 border-t border-white/15">
                  <span className="text-xs uppercase tracking-wider text-white/65">Session Rate</span>
                  <span className="text-xl font-display font-semibold text-[#d8be92] tabular-nums">
                    {currentService.priceFormatted || `PKR ${currentService.price?.toLocaleString()}`}
                  </span>
                </div>
              </div>

              <motion.a
                whileHover={{ y: -1, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                href={buildServiceBookingWhatsAppUrl(contact, currentService)}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full mt-6 py-3.5 px-4 text-xs font-semibold uppercase tracking-[0.15em] text-[#0f211b] bg-[#efeae0] hover:bg-white rounded-xl shadow-md transition-colors cursor-pointer text-center"
              >
                Book This Treatment
              </motion.a>
            </FadeUp>

            <FadeUp delay={0.14} className="bg-white p-7 rounded-3xl border border-[#e5e1d8]">
              <h3 className="text-xl font-display font-medium text-[#0f211b] mb-4 pb-3 border-b border-[#e5e1d8]">
                Other Treatments
              </h3>
              <ul className="space-y-2 text-sm text-[#52635c]">
                {otherServices.map((other: any) => (
                  <li key={other.id}>
                    <button
                      onClick={() => onSelectService(other)}
                      className="flex items-center justify-between w-full py-1.5 text-left hover:text-[#0f211b] transition-colors cursor-pointer group"
                    >
                      <span>{other.title}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#9b7d4b] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                    </button>
                  </li>
                ))}
              </ul>
            </FadeUp>

            <FadeUp delay={0.18} className="bg-white p-7 rounded-3xl border border-[#e5e1d8]">
              <h3 className="text-xl font-display font-medium text-[#0f211b] mb-4 pb-3 border-b border-[#e5e1d8]">
                Concierge Desk
              </h3>
              <div className="space-y-3.5 text-xs text-[#52635c] font-light">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#9b7d4b] mt-0.5 shrink-0" />
                  <a href={`tel:${contact.phone}`} className="hover:text-[#0f211b] tabular-nums">
                    {contact.displayPhone}
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#9b7d4b] mt-0.5 shrink-0" />
                  <a href={`mailto:${contact.email}`} className="hover:text-[#0f211b] break-all">
                    {contact.email}
                  </a>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#9b7d4b] mt-0.5 shrink-0" />
                  <span>{contact.address}</span>
                </div>
              </div>
            </FadeUp>
          </div>
        </div>
      </div>
    </div>
  );
};
