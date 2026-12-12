import React from 'react';
import { motion } from 'motion/react';
import { useContent } from '../context/ContentContext.tsx';
import { ArrowRight } from 'lucide-react';
import { FadeUp } from './MotionPrimitives.tsx';
import { buildGeneralBookingWhatsAppUrl } from '../utils/whatsapp.ts';

interface CtaBannerProps {
  onOpenBooking: () => void;
}

export const CtaBanner: React.FC<CtaBannerProps> = ({ onOpenBooking }) => {
  const { content } = useContent();
  const { cta, contact } = content;

  return (
    <section className="relative py-28 bg-[#0f211b] text-white overflow-hidden text-center">
      <div className="absolute inset-0 z-0 overflow-hidden">
        <motion.img
          src={cta.backgroundImage || '/images/spa_room.webp?v=hd3'}
          alt="Royal Massage Spa DHA Karachi serene treatment suite"
          loading="lazy"
          decoding="async"
          animate={{ scale: [1.02, 1.08] }}
          transition={{ duration: 20, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
          className="w-full h-full object-cover opacity-35 filter brightness-75 will-change-transform"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1914] via-[#0f211b]/80 to-[#0b1914]" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 50% 50%, rgba(196, 164, 112, 0.14), transparent 70%)',
          }}
        />
      </div>

      <FadeUp className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center">
        <div className="flex items-center gap-3 mb-4">
          <span className="h-[1px] w-7 bg-[#c4a470]/70" aria-hidden="true" />
          <span className="text-xs uppercase tracking-[0.26em] text-[#d8be92] font-semibold">
            {cta.kicker}
          </span>
          <span className="h-[1px] w-7 bg-[#c4a470]/70" aria-hidden="true" />
        </div>

        <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-normal text-[#f8f7f4] mb-6 leading-[1.12] text-balance">
          {cta.title}
        </h2>

        <p className="text-base sm:text-lg text-white/80 font-light leading-relaxed mb-9 max-w-2xl">
          {cta.subtitle}
        </p>

        <motion.a
          href={buildGeneralBookingWhatsAppUrl(contact)}
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ y: -2, scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 360, damping: 24 }}
          className="inline-flex items-center gap-2.5 px-8 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#0f211b] bg-[#efeae0] hover:bg-white rounded-xl shadow-[0_14px_34px_rgba(0,0,0,0.3)] transition-colors duration-200 cursor-pointer whitespace-nowrap"
        >
          <span>{cta.buttonText || 'Book Your Massage'}</span>
          <ArrowRight className="w-4 h-4" />
        </motion.a>
      </FadeUp>
    </section>
  );
};
