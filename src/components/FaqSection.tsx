import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useContent } from '../context/ContentContext.tsx';
import { Plus } from 'lucide-react';
import { FadeUp, SPA_EASE, VIEWPORT_CONFIG } from './MotionPrimitives.tsx';

export const FaqSection: React.FC = () => {
  const { content } = useContent();
  const { faq } = content;
  const [openId, setOpenId] = useState<string | null>(faq.items[0]?.id || null);

  const toggleFaq = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="py-24 bg-white text-[#16241f]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeUp className="text-center mb-14">
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="h-[1px] w-7 bg-[#9b7d4b]" aria-hidden="true" />
            <span className="text-xs uppercase tracking-[0.24em] text-[#5d7a6c] font-semibold">
              {faq.kicker}
            </span>
            <span className="h-[1px] w-7 bg-[#9b7d4b]" aria-hidden="true" />
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-normal text-[#0f211b] mb-4 leading-[1.12] text-balance">
            {faq.title}
          </h2>
          <p className="text-base text-[#52635c] font-light leading-relaxed max-w-2xl mx-auto">
            {faq.subtitle}
          </p>
        </FadeUp>

        {/* Minimalist Hairline Accordion */}
        <div className="border-t border-b border-[#e5e1d8] divide-y divide-[#e5e1d8]">
          {faq.items.map((item, idx) => {
            const isOpen = openId === item.id;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_CONFIG}
                transition={{ duration: 0.4, delay: idx * 0.04, ease: SPA_EASE }}
                className={`transition-colors duration-200 ${
                  isOpen ? 'bg-[#faf9f6]' : 'bg-white hover:bg-[#faf9f6]/60'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(item.id)}
                  className="w-full py-5 px-4 sm:px-6 text-left flex items-center justify-between gap-6 cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <span className="font-display font-medium text-xl sm:text-2xl text-[#0f211b]">
                    {item.question}
                  </span>
                  <motion.span
                    animate={{ rotate: isOpen ? 45 : 0 }}
                    transition={{ duration: 0.22, ease: SPA_EASE }}
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isOpen
                        ? 'bg-[#0f211b] text-white'
                        : 'bg-[#f2efe9] text-[#0f211b]'
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                  </motion.span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: SPA_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 sm:px-6 pb-6 pt-0 text-sm sm:text-base text-[#52635c] leading-relaxed font-light max-w-3xl">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
