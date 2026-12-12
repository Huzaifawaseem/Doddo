import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, X } from 'lucide-react';
import { useContent } from '../context/ContentContext.tsx';
import { SPA_EASE } from './MotionPrimitives.tsx';
import { WhatsAppIcon } from './WhatsAppIcon.tsx';

interface WhatsAppFloatingWidgetProps {
  onContactClick: () => void;
}

export const WhatsAppFloatingWidget: React.FC<WhatsAppFloatingWidgetProps> = ({
  onContactClick,
}) => {
  const { content } = useContent();
  const { contact } = content;
  const [showQuickCard, setShowQuickCard] = useState(false);

  return (
    <div className="fixed bottom-5 left-5 z-40 flex items-center gap-2">
      <motion.a
        whileHover={{ scale: 1.09, y: -3 }}
        whileTap={{ scale: 0.92 }}
        transition={{ type: 'spring', stiffness: 380, damping: 20 }}
        href={contact.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="relative w-14 h-14 rounded-full bg-gradient-to-br from-[#25D366] via-[#20c45d] to-[#128C7E] text-white flex items-center justify-center shadow-[0_10px_28px_rgba(37,211,102,0.42)] ring-2 ring-white/30 hover:brightness-105 transition-all duration-200 cursor-pointer group"
        aria-label="Chat on WhatsApp"
      >
        <motion.span
          aria-hidden="true"
          animate={{ scale: [1, 1.4], opacity: [0.55, 0] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut' }}
          className="absolute inset-0 rounded-full bg-[#25D366] -z-10 pointer-events-none"
        />
        <motion.span
          animate={{ rotate: [0, -6, 6, -3, 3, 0], scale: [1, 1.06, 1] }}
          transition={{ duration: 0.9, repeat: Infinity, repeatDelay: 3.4, ease: 'easeInOut' }}
          className="flex items-center justify-center"
        >
          <WhatsAppIcon className="w-8 h-8 drop-shadow-sm" />
        </motion.span>
      </motion.a>

      <motion.button
        type="button"
        whileHover={{ y: -2, scale: 1.02 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setShowQuickCard(!showQuickCard)}
        className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#0f211b]/95 backdrop-blur-md text-[#f8f7f4] text-xs font-medium rounded-xl shadow-lg border border-white/15 hover:bg-[#19342b] transition-colors cursor-pointer"
      >
        <span>Quick Contact</span>
      </motion.button>

      <AnimatePresence>
        {showQuickCard && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.24, ease: SPA_EASE }}
            style={{ transformOrigin: 'bottom left' }}
            className="absolute bottom-16 left-0 w-72 bg-white rounded-2xl p-5 shadow-2xl border border-[#e5e1d8] text-[#16241f]"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#e5e1d8] mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#5d7a6c]">
                Concierge Desk
              </span>
              <button
                onClick={() => setShowQuickCard(false)}
                className="p-1 text-[#52635c] hover:text-[#0f211b] rounded-lg cursor-pointer"
                aria-label="Close contact menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <a
                href={`tel:${contact.phone}`}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-[#f8f7f4] hover:bg-[#efece4] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#0f211b]" />
                <div>
                  <span className="font-semibold block text-[#0f211b]">Call Reception</span>
                  <span className="text-[#52635c] tabular-nums">{contact.displayPhone}</span>
                </div>
              </a>

              <a
                href={contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-2.5 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 transition-colors"
              >
                <WhatsAppIcon className="w-5 h-5 text-[#1fa851] shrink-0" />
                <div>
                  <span className="font-semibold block text-[#0f211b]">WhatsApp Chat</span>
                  <span className="text-[#1fa851] font-medium">Fast Booking Desk</span>
                </div>
              </a>

              <button
                onClick={() => {
                  setShowQuickCard(false);
                  onContactClick();
                }}
                className="w-full py-2.5 px-3 text-center text-xs font-semibold text-white bg-[#0f211b] hover:bg-[#19342b] rounded-xl transition-colors cursor-pointer"
              >
                Open Contact &amp; Directions
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
