import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useContent } from '../context/ContentContext.tsx';
import { DEFAULT_SITE_CONTENT } from '../data/defaultContent.ts';
import {
  Heart,
  MapPin,
  Star,
  Flame,
  Eye,
  Calendar,
  X,
} from 'lucide-react';
import { FadeUp, SPA_EASE } from './MotionPrimitives.tsx';
import { WhatsAppIcon } from './WhatsAppIcon.tsx';
import { buildTherapistBookingWhatsAppUrl, buildWhatsAppUrl } from '../utils/whatsapp.ts';

interface TeamSectionProps {
  onSelectTherapist: (therapist: any) => void;
  highlightedTherapistId?: string | null;
}

const LIKES_STORAGE_KEY = 'royal_therapist_likes';

export const TeamSection: React.FC<TeamSectionProps> = ({
  onSelectTherapist,
  highlightedTherapistId = null,
}) => {
  const { content } = useContent();
  const therapists = content.therapists;
  const contact = content.contact;

  const [selectedBioTherapist, setSelectedBioTherapist] = useState<any | null>(null);
  const [unblurredIds, setUnblurredIds] = useState<Record<string, boolean>>({});
  const inViewRef = useRef<Record<string, boolean>>({});
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>(() => {
    try {
      const saved =
        localStorage.getItem(LIKES_STORAGE_KEY) ||
        localStorage.getItem('saba_therapist_likes');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(likedIds));
    } catch {
      // Ignore storage errors
    }
  }, [likedIds]);

  const toggleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getWhatsAppLink = (therapistName: string) => {
    return buildWhatsAppUrl(
      contact,
      `Hello ${contact.name || 'Royal Massage Spa'}! I saw ${therapistName}'s profile on your website and would like to ask about availability & today's special deal.`
    );
  };

  return (
    <section id="team" className="py-24 bg-[#f8f7f4] text-[#16241f] border-t border-[#e5e1d8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeUp className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-3">
              <span className="h-[1px] w-7 bg-[#9b7d4b]" aria-hidden="true" />
              <span className="text-xs uppercase tracking-[0.24em] text-[#5d7a6c] font-semibold">
                Our Specialists
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-normal text-[#0f211b] leading-[1.12] text-balance">
              Meet Our Certified Massage Therapists
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#52635c] font-light leading-relaxed max-w-md">
            Dedicated practitioners trained in restorative bodywork, clinical tension release, and calm hospitality in DHA Karachi.
          </p>
        </FadeUp>

        {/* Therapist Cards Grid matching dark luxury card aesthetic in existing forest & champagne palette */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {therapists.map((rawTherapist, idx) => {
            const fallbackDefaults =
              DEFAULT_SITE_CONTENT.therapists.find((d) => d.id === rawTherapist.id) ||
              DEFAULT_SITE_CONTENT.therapists[idx % DEFAULT_SITE_CONTENT.therapists.length];

            const therapist = {
              ...rawTherapist,
              age: rawTherapist.age ?? fallbackDefaults?.age ?? 23,
              location: rawTherapist.location || fallbackDefaults?.location || 'DHA Phase 5, Karachi',
              serviceMode: rawTherapist.serviceMode || fallbackDefaults?.serviceMode || 'Incall / Out',
              available: rawTherapist.available ?? fallbackDefaults?.available ?? true,
              isTopRated: rawTherapist.isTopRated ?? fallbackDefaults?.isTopRated ?? true,
              isNew: rawTherapist.isNew ?? fallbackDefaults?.isNew ?? false,
              isSpecialDeal: rawTherapist.isSpecialDeal ?? fallbackDefaults?.isSpecialDeal ?? true,
            };

            const isLiked = !!likedIds[therapist.id];

            const isHighlighted = highlightedTherapistId === therapist.id;

            return (
              <motion.article
                id={`therapist-card-${therapist.id}`}
                key={therapist.id}
                initial={{ opacity: 0.25, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.12 }}
                transition={{ duration: 0.55, delay: Math.min(idx * 0.05, 0.2), ease: SPA_EASE }}
                whileHover={{ y: -5 }}
                className={`scroll-mt-24 bg-[#0f211b] text-white rounded-3xl overflow-hidden border transition-all duration-500 flex flex-col justify-between group ${
                  isHighlighted
                    ? 'border-[#e6c993] ring-2 ring-[#d8be92]/70 shadow-[0_0_38px_rgba(216,190,146,0.35)]'
                    : 'border-[#264439] hover:border-[#c4a470]/65 shadow-[0_22px_50px_rgba(15,33,27,0.16)]'
                }`}
              >
                <div>
                  {/* Portrait Photo with Slow Scroll-Triggered Unblur Animation settling to pure crisp HD */}
                  <div className="relative aspect-[3/4] max-h-[420px] w-full overflow-hidden bg-[#132922]">
                    <motion.img
                      src={therapist.photo}
                      alt={`${therapist.name}, ${therapist.age}`}
                      loading="eager"
                      decoding="async"
                      initial={{ filter: 'blur(18px)', scale: 1.06, opacity: 0.85 }}
                      whileInView={{ filter: 'blur(0px)', scale: 1, opacity: 1 }}
                      viewport={{ once: false, amount: 0.28 }}
                      transition={{ duration: 1.35, ease: SPA_EASE }}
                      onViewportEnter={() => {
                        inViewRef.current[therapist.id] = true;
                      }}
                      onViewportLeave={() => {
                        inViewRef.current[therapist.id] = false;
                        setUnblurredIds((prev) =>
                          prev[therapist.id] ? { ...prev, [therapist.id]: false } : prev
                        );
                      }}
                      onAnimationComplete={() => {
                        if (inViewRef.current[therapist.id]) {
                          setUnblurredIds((prev) =>
                            prev[therapist.id] ? prev : { ...prev, [therapist.id]: true }
                          );
                        }
                      }}
                      style={
                        unblurredIds[therapist.id]
                          ? { filter: 'none', willChange: 'auto' }
                          : { willChange: 'filter, transform' }
                      }
                      className="w-full h-full object-cover object-top"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0f211b] via-[#0f211b]/10 to-black/15 pointer-events-none" />

                    {/* Top Left: Animated Live Green Available Badge */}
                    <motion.div
                      animate={
                        therapist.available
                          ? {
                              boxShadow: [
                                '0 4px 14px rgba(16, 185, 129, 0.14)',
                                '0 4px 18px rgba(52, 211, 153, 0.34)',
                                '0 4px 14px rgba(16, 185, 129, 0.14)',
                              ],
                            }
                          : undefined
                      }
                      transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                      className={`absolute top-4 left-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-semibold tracking-wide backdrop-blur-md shadow-md ${
                        therapist.available
                          ? 'bg-[#091812]/85 border border-emerald-400/55 text-emerald-300'
                          : 'bg-[#091812]/80 border border-white/20 text-white/60'
                      }`}
                    >
                      {therapist.available ? (
                        <span className="relative flex h-2.5 w-2.5 items-center justify-center shrink-0" aria-hidden="true">
                          <motion.span
                            animate={{ scale: [1, 2.3], opacity: [0.85, 0] }}
                            transition={{ duration: 1.55, repeat: Infinity, ease: 'easeOut' }}
                            className="absolute inset-0 rounded-full bg-emerald-400"
                          />
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.95)]" />
                        </span>
                      ) : (
                        <span className="h-2 w-2 rounded-full bg-white/45 shrink-0" aria-hidden="true" />
                      )}
                      <span>{therapist.available ? 'Available' : 'Busy'}</span>
                    </motion.div>

                    {/* Top Right: Interactive Heart Like Button */}
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.12 }}
                      whileTap={{ scale: 0.82 }}
                      animate={isLiked ? { scale: [1, 1.12, 1] } : undefined}
                      transition={{ duration: 0.4 }}
                      onClick={(e) => toggleLike(therapist.id, e)}
                      aria-label={isLiked ? `Unlike ${therapist.name}` : `Like ${therapist.name}`}
                      aria-pressed={isLiked}
                      className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-md border transition-colors cursor-pointer shadow-md ${
                        isLiked
                          ? 'bg-rose-500/20 border-rose-400/70 text-rose-400'
                          : 'bg-[#091812]/75 border-white/20 text-white/85 hover:text-white hover:border-white/40'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 transition-transform duration-200 ${
                          isLiked ? 'fill-rose-500 text-rose-500 scale-110' : ''
                        }`}
                      />
                    </motion.button>
                  </div>

                  {/* Card Info Body */}
                  <div className="px-6 pt-2 pb-5">
                    {/* Name with Age & Status Tags (Top Rated / New) */}
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="text-2xl sm:text-[1.65rem] font-display font-medium text-[#f8f7f4] leading-tight tabular-nums">
                        {therapist.name}
                        {therapist.age ? `, ${therapist.age}` : ''}
                      </h3>

                      <div className="flex items-center gap-1.5 shrink-0 pt-1">
                        {therapist.isTopRated && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#c4a470]/15 border border-[#c4a470]/45 text-[#d8be92] whitespace-nowrap">
                            <motion.span
                              animate={{ rotate: [0, 14, -10, 0], scale: [1, 1.18, 1] }}
                              transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 3.2, ease: 'easeInOut' }}
                              className="inline-flex"
                            >
                              <Star className="w-3 h-3 fill-[#d8be92] text-[#d8be92]" />
                            </motion.span>
                            Top Rated
                          </span>
                        )}
                        {therapist.isNew && (
                          <motion.span
                            animate={{ opacity: [0.78, 1, 0.78] }}
                            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500/15 border border-rose-400/45 text-rose-300 whitespace-nowrap"
                          >
                            New
                          </motion.span>
                        )}
                      </div>
                    </div>

                    {/* Location */}
                    <div className="flex items-center gap-1.5 text-xs text-white/75 mb-2">
                      <MapPin className="w-3.5 h-3.5 text-[#c4a470] shrink-0" />
                      <span className="truncate">{therapist.location}</span>
                    </div>

                    {/* Role Tagline */}
                    <p className="text-xs sm:text-[13px] italic text-[#b9c7c0] font-light mb-5 line-clamp-1">
                      “{therapist.role}”
                    </p>

                    {/* 3-Column Spec Strip */}
                    <div className="grid grid-cols-3 divide-x divide-white/10 bg-[#162d25] border border-white/10 rounded-2xl py-2.5 text-center">
                      <div className="px-2">
                        <span className="block text-[10px] uppercase tracking-wider text-white/50 mb-0.5">
                          Therapy
                        </span>
                        <span className="block text-xs font-semibold text-[#f8f7f4]">
                          Massage
                        </span>
                      </div>
                      <div className="px-2">
                        <span className="block text-[10px] uppercase tracking-wider text-white/50 mb-0.5">
                          Training
                        </span>
                        <span className="block text-xs font-semibold text-[#f8f7f4]">
                          Certified
                        </span>
                      </div>
                      <div className="px-2">
                        <span className="block text-[10px] uppercase tracking-wider text-white/50 mb-0.5">
                          Service
                        </span>
                        <span className="block text-xs font-semibold text-[#f8f7f4] truncate">
                          {therapist.serviceMode}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Special Deal Today + Actions Row */}
                <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-3.5 border-t border-white/10 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    {therapist.isSpecialDeal ? (
                      <>
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#e5b55c]">
                          <motion.span
                            animate={{ scale: [1, 1.2, 0.96, 1.14, 1], y: [0, -1, 0] }}
                            transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
                            className="inline-flex shrink-0"
                          >
                            <Flame className="w-3.5 h-3.5 fill-[#e5b55c]/40 text-[#e5b55c]" />
                          </motion.span>
                          <span>Special Deal Today</span>
                        </div>
                        <span className="text-xs font-medium text-white/85 whitespace-nowrap">
                          Ask on WhatsApp
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#d8be92]">
                          {therapist.experience}
                        </span>
                        <span className="text-xs font-medium text-white/85 whitespace-nowrap">
                          Private Suite Care
                        </span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <motion.button
                      type="button"
                      whileHover={{ y: -2, scale: 1.04 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => setSelectedBioTherapist(therapist)}
                      className="w-10 h-10 shrink-0 rounded-xl bg-[#162d25] hover:bg-[#203f34] border border-white/15 text-white/90 flex items-center justify-center transition-colors cursor-pointer"
                      title={`View ${therapist.name} Bio`}
                      aria-label={`View ${therapist.name} Bio`}
                    >
                      <Eye className="w-4 h-4" />
                    </motion.button>

                    <motion.a
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.95 }}
                      href={buildTherapistBookingWhatsAppUrl(contact, therapist)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 h-10 px-3 rounded-xl bg-[#efeae0] hover:bg-white text-[#0f211b] text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shadow-sm"
                      title={`Book appointment with ${therapist.name} on WhatsApp`}
                    >
                      <Calendar className="w-3.5 h-3.5 shrink-0" />
                      <span>Book</span>
                    </motion.a>

                    <motion.a
                      whileHover={{ y: -2, scale: 1.02 }}
                      whileTap={{ scale: 0.95 }}
                      href={getWhatsAppLink(therapist.name)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 h-10 px-3 rounded-xl bg-gradient-to-r from-[#16a34a] to-[#15803d] hover:brightness-110 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shadow-[0_6px_18px_rgba(22,163,74,0.28)] transition-all whitespace-nowrap"
                      title={`WhatsApp ${therapist.name}`}
                    >
                      <WhatsAppIcon className="w-4 h-4 shrink-0" />
                      <span>WhatsApp</span>
                    </motion.a>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Bio Modal */}
      <AnimatePresence>
        {selectedBioTherapist && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setSelectedBioTherapist(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0b1914]/75 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.28, ease: SPA_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#f8f7f4] rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-[#e5e1d8]"
            >
              <div className="relative h-64 bg-[#ece8df]">
                <img
                  src={selectedBioTherapist.photo}
                  alt={selectedBioTherapist.name}
                  className="w-full h-full object-cover object-top"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b1914]/60 via-transparent to-transparent" />
                <button
                  onClick={() => setSelectedBioTherapist(null)}
                  className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-[#0f211b]/75 text-white flex items-center justify-center hover:bg-[#0f211b] transition-colors cursor-pointer"
                  aria-label="Close therapist bio"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-7">
                <div className="flex items-center gap-2 text-xs text-[#9b7d4b] font-semibold uppercase tracking-wider">
                  <span>{selectedBioTherapist.experience} Experience</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedBioTherapist.location}</span>
                </div>
                <h3 className="text-3xl font-display font-medium text-[#0f211b] mt-1.5 mb-2 tabular-nums">
                  {selectedBioTherapist.name}
                  {selectedBioTherapist.age ? `, ${selectedBioTherapist.age}` : ''}
                </h3>
                <p className="text-xs font-medium text-[#5d7a6c] mb-4">
                  {selectedBioTherapist.role} · {selectedBioTherapist.specialty}
                </p>
                <p className="text-sm text-[#52635c] leading-relaxed font-light mb-6">
                  {selectedBioTherapist.bio}
                </p>
                <div className="flex items-center gap-2.5">
                  <motion.a
                    whileTap={{ scale: 0.98 }}
                    href={buildTherapistBookingWhatsAppUrl(contact, selectedBioTherapist)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setSelectedBioTherapist(null)}
                    className="flex-1 py-3.5 px-4 text-xs font-semibold uppercase tracking-[0.14em] text-white bg-[#0f211b] hover:bg-[#19342b] rounded-xl transition-colors cursor-pointer text-center"
                  >
                    Book With {selectedBioTherapist.name.split(' ')[0]}
                  </motion.a>
                  <a
                    href={getWhatsAppLink(selectedBioTherapist.name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3.5 px-4 text-xs font-semibold uppercase tracking-wider text-white bg-[#16a34a] hover:bg-[#15803d] rounded-xl transition-colors inline-flex items-center gap-1.5"
                  >
                    <WhatsAppIcon className="w-4 h-4 shrink-0" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
