import React from 'react';
import { motion } from 'motion/react';
import { useContent } from '../context/ContentContext.tsx';
import { FadeUp, StaggerGrid, staggerItemVariants } from './MotionPrimitives.tsx';

export const WhyChooseUs: React.FC = () => {
  const { content } = useContent();
  const { whyChooseUs } = content;

  const icons = [
    (
      <svg key="1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-6 h-6 text-[#d8be92]">
        <path d="M3 13h18M3 17h18M5 13V8a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v5M3 17v3M21 17v3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    (
      <svg key="2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-6 h-6 text-[#d8be92]">
        <ellipse cx="12" cy="7" rx="6" ry="3" />
        <path d="M5 10c0 1.66 3.13 3 7 3s7-1.34 7-3" />
        <path d="M4 14c0 2 3.58 3.5 8 3.5s8-1.5 8-3.5" />
        <path d="M12 2v2" strokeLinecap="round" />
      </svg>
    ),
    (
      <svg key="3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-6 h-6 text-[#d8be92]">
        <circle cx="12" cy="6" r="3" />
        <path d="M6 18c0-3.3 2.7-6 6-6s6 2.7 6 6v3H6v-3z" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 2v1" strokeLinecap="round" />
      </svg>
    ),
    (
      <svg key="4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="w-6 h-6 text-[#d8be92]">
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        <rect x="3" y="11" width="18" height="11" rx="3" />
        <path d="M12 15v3" />
      </svg>
    ),
  ];

  return (
    <section className="py-24 bg-[#0f211b] text-white relative overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          background:
            'radial-gradient(ellipse 60% 45% at 50% 0%, rgba(196, 164, 112, 0.14), transparent 70%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeUp className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-3">
              <span className="h-[1px] w-7 bg-[#c4a470]" aria-hidden="true" />
              <span className="text-xs uppercase tracking-[0.24em] text-[#d8be92] font-semibold">
                {whyChooseUs.kicker}
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-normal text-[#f8f7f4] leading-[1.12] text-balance">
              {whyChooseUs.title}
            </h2>
          </div>

          <p className="text-sm sm:text-base text-white/75 font-light leading-relaxed max-w-md">
            {whyChooseUs.subtitle}
          </p>
        </FadeUp>

        {/* Architectural Feature Cards */}
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6" staggerDelay={0.08}>
          {whyChooseUs.items.map((feature, idx) => (
            <motion.div
              key={idx}
              variants={staggerItemVariants}
              whileHover={{ y: -5 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              className="bg-[#162d25] border border-white/10 hover:border-[#c4a470]/45 p-7 rounded-2xl flex flex-col justify-between transition-colors duration-300 group"
            >
              <div>
                <div className="flex items-center justify-between mb-8">
                  <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-white/10 transition-colors">
                    {icons[idx % icons.length]}
                  </div>
                  <span className="text-sm font-display italic text-[#c4a470]/80 tabular-nums">
                    0{idx + 1}
                  </span>
                </div>

                <h3 className="text-2xl font-display font-medium text-white mb-3 tracking-tight">
                  {feature.title}
                </h3>
                <p className="text-sm text-white/75 font-light leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
};
