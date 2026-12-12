import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useContent } from '../context/ContentContext.tsx';
import { X, CheckCircle2, ShieldCheck } from 'lucide-react';
import { SPA_EASE } from './MotionPrimitives.tsx';
import { WhatsAppIcon } from './WhatsAppIcon.tsx';
import { buildWhatsAppUrl, divertToWhatsApp } from '../utils/whatsapp.ts';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialServiceId?: string;
  initialTherapistId?: string;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  initialServiceId,
  initialTherapistId,
}) => {
  const { content, saveBooking } = useContent();
  const { services, therapists, contact } = content;

  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    initialServiceId || services[0]?.id || ''
  );
  const [selectedTherapistId, setSelectedTherapistId] = useState<string>(
    initialTherapistId || 'any'
  );
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('01:30 PM');
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [bookingSuccess, setBookingSuccess] = useState<any>(null);

  useEffect(() => {
    if (initialServiceId) {
      setSelectedServiceId(initialServiceId);
    } else if (services.length > 0 && !selectedServiceId) {
      setSelectedServiceId(services[0].id);
    }
  }, [initialServiceId, services]);

  useEffect(() => {
    if (initialTherapistId) {
      setSelectedTherapistId(initialTherapistId);
    }
  }, [initialTherapistId]);

  useEffect(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    setSelectedDate(`${yyyy}-${mm}-${dd}`);
  }, []);

  const currentService = services.find((s) => s.id === selectedServiceId) || services[0];
  const currentTherapist = therapists.find((t) => t.id === selectedTherapistId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !selectedDate || !currentService) return;

    setLoading(true);
    const therapistName = currentTherapist ? currentTherapist.name : 'Any Available Specialist';
    const fallbackId = 'RMS-' + Math.floor(100000 + Math.random() * 900000);
    const fallbackWhatsappUrl = buildWhatsAppUrl(
      contact,
      `Hello ${contact.name || 'Royal Massage Spa'}! I booked an appointment via your website:\n` +
        `• Booking ID: ${fallbackId}\n` +
        `• Name: ${name}\n` +
        `• Service: ${currentService.title}\n` +
        `• Therapist: ${therapistName}\n` +
        `• Date & Time: ${selectedDate} at ${selectedTime}\n` +
        `• Phone: ${phone}\n` +
        (message ? `• Note: ${message}\n` : '') +
        `Please confirm my slot. Thank you!`
    );

    try {
      const res = await fetch('/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          email,
          service: currentService.title,
          therapist: therapistName,
          date: selectedDate,
          time: selectedTime,
          message,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = await res.json();
        if (data.success) {
          saveBooking(
            data.booking || {
              id: data.bookingId,
              name,
              phone,
              email,
              service: currentService.title,
              therapist: therapistName,
              date: selectedDate,
              time: selectedTime,
              message,
              status: 'Pending',
              createdAt: new Date().toISOString(),
            }
          );
          const targetUrl = data.whatsappUrl || fallbackWhatsappUrl;
          setBookingSuccess({ ...data, whatsappUrl: targetUrl });
          divertToWhatsApp(targetUrl);
          return;
        }
      }
    } catch {
      // Pure Vite client fallback below
    } finally {
      setLoading(false);
    }

    const localBooking = {
      id: fallbackId,
      name,
      phone,
      email,
      service: currentService.title,
      therapist: therapistName,
      date: selectedDate,
      time: selectedTime,
      message,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    saveBooking(localBooking);
    setBookingSuccess({
      success: true,
      bookingId: fallbackId,
      booking: localBooking,
      whatsappUrl: fallbackWhatsappUrl,
    });
    divertToWhatsApp(fallbackWhatsappUrl);
  };

  const timeSlots = [
    '12:00 PM',
    '01:30 PM',
    '03:00 PM',
    '04:30 PM',
    '06:00 PM',
    '07:30 PM',
    '09:00 PM',
    '10:00 PM',
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0b1914]/75 backdrop-blur-md overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 14 }}
            transition={{ duration: 0.3, ease: SPA_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-xl w-full my-8 overflow-hidden shadow-2xl border border-[#e5e1d8] flex flex-col max-h-[90vh]"
          >
            {/* Modal Header */}
            <div className="bg-[#0f211b] text-white px-7 py-5 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-sans uppercase tracking-[0.22em] text-[#d8be92]">
                  {contact.name} · DHA Karachi
                </span>
                <h3 className="text-2xl font-display font-medium text-[#f8f7f4] mt-0.5">
                  {bookingSuccess ? 'Reservation Confirmed' : 'Book Your Session'}
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-colors cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-7 overflow-y-auto flex-1 bg-white">
              <AnimatePresence mode="wait">
                {bookingSuccess ? (
                  <motion.div
                    key="booking-success"
                    initial={{ opacity: 0, scale: 0.96, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.32, ease: SPA_EASE }}
                    className="text-center py-6 space-y-5"
                  >
                    <motion.div
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                      className="w-16 h-16 rounded-full bg-[#f2efe9] text-[#0f211b] flex items-center justify-center mx-auto"
                    >
                      <CheckCircle2 className="w-9 h-9 text-[#0f211b]" />
                    </motion.div>

                    <div>
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#9b7d4b]">
                        Appointment Request Received
                      </span>
                      <h4 className="text-3xl font-display font-medium text-[#0f211b] mt-1 tabular-nums">
                        Reference #{bookingSuccess.bookingId}
                      </h4>
                      <p className="text-sm text-[#52635c] font-light mt-2 max-w-md mx-auto">
                        Thank you, <strong className="font-semibold text-[#0f211b]">{name}</strong>. Your reservation for <strong className="font-semibold text-[#0f211b]">{currentService?.title}</strong> on <strong className="font-semibold text-[#0f211b]">{selectedDate}</strong> at <strong className="font-semibold text-[#0f211b]">{selectedTime}</strong> is recorded.
                      </p>
                    </div>

                    <div className="bg-[#f8f7f4] p-5 rounded-2xl border border-[#e5e1d8] text-left text-xs space-y-2.5 max-w-md mx-auto">
                      <div className="flex justify-between">
                        <span className="text-[#52635c]">Treatment:</span>
                        <span className="font-medium text-[#0f211b]">{currentService?.title} ({currentService?.duration})</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#52635c]">Specialist:</span>
                        <span className="font-medium text-[#0f211b]">{currentTherapist?.name || 'Any Available Specialist'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#52635c]">Location:</span>
                        <span className="font-medium text-[#0f211b]">{contact.address}</span>
                      </div>
                      <div className="flex justify-between pt-2.5 border-t border-[#e5e1d8] font-semibold text-sm text-[#0f211b] tabular-nums">
                        <span>Total Due at Spa:</span>
                        <span>{currentService?.priceFormatted || `PKR ${currentService?.price?.toLocaleString()}`}</span>
                      </div>
                    </div>

                    <div className="pt-2 space-y-3 max-w-md mx-auto">
                      <a
                        href={bookingSuccess.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 bg-[#25D366] hover:bg-[#20ba5a] text-white font-semibold rounded-xl text-sm shadow-md transition-colors"
                      >
                        <WhatsAppIcon className="w-5 h-5 shrink-0" />
                        Instant WhatsApp Confirmation
                      </a>
                      <button
                        onClick={onClose}
                        className="w-full py-2.5 px-4 text-xs font-medium text-[#52635c] hover:text-[#0f211b] transition-colors cursor-pointer"
                      >
                        Close Window
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="booking-form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#52635c] mb-1.5">
                        Select Treatment
                      </label>
                      <select
                        value={selectedServiceId}
                        onChange={(e) => setSelectedServiceId(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#f8f7f4] border border-[#e5e1d8] rounded-xl text-[#0f211b] focus:outline-none focus:ring-2 focus:ring-[#0f211b]"
                      >
                        {services.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.title} — {s.duration} ({s.priceFormatted || `PKR ${s.price?.toLocaleString()}`})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#52635c] mb-1.5">
                        Preferred Specialist
                      </label>
                      <select
                        value={selectedTherapistId}
                        onChange={(e) => setSelectedTherapistId(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#f8f7f4] border border-[#e5e1d8] rounded-xl text-[#0f211b] focus:outline-none focus:ring-2 focus:ring-[#0f211b]"
                      >
                        <option value="any">Any Available Certified Therapist</option>
                        {therapists.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.specialty})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#52635c] mb-1.5">
                          Date
                        </label>
                        <input
                          type="date"
                          required
                          value={selectedDate}
                          onChange={(e) => setSelectedDate(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm bg-[#f8f7f4] border border-[#e5e1d8] rounded-xl text-[#0f211b] focus:outline-none focus:ring-2 focus:ring-[#0f211b]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#52635c] mb-1.5">
                          Time Slot
                        </label>
                        <select
                          value={selectedTime}
                          onChange={(e) => setSelectedTime(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm bg-[#f8f7f4] border border-[#e5e1d8] rounded-xl text-[#0f211b] focus:outline-none focus:ring-2 focus:ring-[#0f211b]"
                        >
                          {timeSlots.map((time) => (
                            <option key={time} value={time}>
                              {time}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#52635c] mb-1.5">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="Enter your name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm bg-[#f8f7f4] border border-[#e5e1d8] rounded-xl text-[#0f211b] placeholder-[#8e9b94] focus:outline-none focus:ring-2 focus:ring-[#0f211b]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#52635c] mb-1.5">
                          Phone / WhatsApp *
                        </label>
                        <input
                          type="tel"
                          required
                          placeholder="0322 xxxxxxx"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm bg-[#f8f7f4] border border-[#e5e1d8] rounded-xl text-[#0f211b] placeholder-[#8e9b94] focus:outline-none focus:ring-2 focus:ring-[#0f211b]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#52635c] mb-1.5">
                        Email (Optional)
                      </label>
                      <input
                        type="email"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#f8f7f4] border border-[#e5e1d8] rounded-xl text-[#0f211b] placeholder-[#8e9b94] focus:outline-none focus:ring-2 focus:ring-[#0f211b]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#52635c] mb-1.5">
                        Pressure or Health Notes
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Any tension focus areas or pressure preferences?"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm bg-[#f8f7f4] border border-[#e5e1d8] rounded-xl text-[#0f211b] placeholder-[#8e9b94] focus:outline-none focus:ring-2 focus:ring-[#0f211b]"
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-[#f8f7f4] rounded-2xl border border-[#e5e1d8]">
                      <div className="flex items-center gap-2 text-xs text-[#52635c]">
                        <ShieldCheck className="w-4 h-4 text-[#9b7d4b] shrink-0" />
                        <span>Pay upon arrival. No prepayment needed.</span>
                      </div>
                      <div className="text-right tabular-nums">
                        <span className="text-[11px] text-[#5d7a6c] block">Total</span>
                        <span className="text-base font-semibold text-[#0f211b]">
                          {currentService?.priceFormatted || `PKR ${currentService?.price?.toLocaleString()}`}
                        </span>
                      </div>
                    </div>

                    <motion.button
                      whileTap={{ scale: 0.98 }}
                      type="submit"
                      disabled={loading}
                      className="w-full py-3.5 px-4 text-xs font-semibold uppercase tracking-[0.16em] text-white bg-[#0f211b] hover:bg-[#19342b] rounded-xl shadow-md transition-colors cursor-pointer"
                    >
                      {loading ? 'Confirming...' : 'Confirm Reservation'}
                    </motion.button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
