import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, X } from 'lucide-react';
import { RoyalLogo } from './RoyalLogo.tsx';
import { useContent } from '../context/ContentContext.tsx';
import { SPA_EASE } from './MotionPrimitives.tsx';
import { buildGeneralBookingWhatsAppUrl } from '../utils/whatsapp.ts';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  time: string;
}

interface AiChatWidgetProps {
  onOpenBooking: () => void;
}

export const AiChatWidget: React.FC<AiChatWidgetProps> = ({ onOpenBooking }) => {
  const { content } = useContent();
  const [isOpen, setIsOpen] = useState(false);
  const [showBalloon, setShowBalloon] = useState(true);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'ai',
      text: 'Welcome to Royal Massage Spa. Ask about our treatments, pricing, or DHA Karachi hours.',
      time: 'Just now',
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const buildLocalReply = (text: string) => {
    const lower = text.toLowerCase();
    const { contact, services, therapists } = content;

    if (lower.includes('price') || lower.includes('cost') || lower.includes('rate') || lower.includes('pkr') || lower.includes('service')) {
      const list = services.map((s) => `${s.title} (${s.priceFormatted || `PKR ${s.price.toLocaleString()}`})`).join(', ');
      return `Our current treatments & rates: ${list}. Would you like to reserve a session?`;
    }
    if (lower.includes('where') || lower.includes('location') || lower.includes('address') || lower.includes('dha')) {
      return `We are located at ${contact.address}. Hours: ${contact.workingHours}.`;
    }
    if (lower.includes('hour') || lower.includes('time') || lower.includes('open')) {
      return `We are open ${contact.workingHours}. Reach us at ${contact.displayPhone}.`;
    }
    if (lower.includes('couple') || lower.includes('couples')) {
      const coupleSvc = services.find((s) => s.id === 'couples' || s.title.toLowerCase().includes('couple'));
      return coupleSvc
        ? `Our ${coupleSvc.title} is ${coupleSvc.priceFormatted} for ${coupleSvc.duration} in a calm private suite with two therapists.`
        : `We offer Couples Massage in a private suite. Message us on WhatsApp at ${contact.displayPhone} to reserve.`;
    }
    if (lower.includes('therapist') || lower.includes('team') || lower.includes('staff')) {
      const names = therapists.map((t) => t.name).join(', ');
      return `Our certified team includes ${names}. You can choose your preferred therapist during booking.`;
    }
    if (lower.includes('book') || lower.includes('appointment')) {
      return `Click "Book Your Massage" at the top of the page or reach us on WhatsApp at ${contact.displayPhone}.`;
    }
    return `Welcome to ${contact.name}. We offer ${services.length} massage therapies at ${contact.address}. Call or WhatsApp ${contact.displayPhone} to schedule.`;
  };

  const handleSendMessage = async (userText?: string) => {
    const textToSend = userText || input;
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: 'msg-' + Date.now(),
      sender: 'user',
      text: textToSend,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!userText) setInput('');
    setLoading(true);

    let replyText = '';
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (res.ok && contentType.includes('application/json')) {
        const data = await res.json();
        if (data?.reply) {
          replyText = data.reply;
        }
      }
    } catch {
      // Fallback to dynamic local concierge
    }

    if (!replyText) {
      replyText = buildLocalReply(textToSend);
    }

    const aiReply: ChatMessage = {
      id: 'ai-' + Date.now(),
      sender: 'ai',
      text: replyText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, aiReply]);
    setLoading(false);
  };

  const quickPrompts = [
    'Services & rates in PKR',
    'DHA Karachi address',
    'Couples suite details',
    'Opening hours',
  ];

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {/* Subtle Prompt Balloon */}
      <AnimatePresence>
        {!isOpen && showBalloon && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.25, delay: 0.8, ease: SPA_EASE }}
            className="mb-3 max-w-[260px] bg-white rounded-2xl p-3.5 shadow-xl border border-[#e5e1d8] text-xs text-[#16241f] relative hidden sm:block"
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowBalloon(false);
              }}
              className="absolute top-2 right-2 text-[#52635c] hover:text-[#0f211b] p-0.5 cursor-pointer"
              aria-label="Dismiss concierge hint"
            >
              <X className="w-3.5 h-3.5" />
            </button>
            <div
              onClick={() => {
                setShowBalloon(false);
                setIsOpen(true);
              }}
              className="cursor-pointer pr-4"
            >
              <p className="font-normal text-[#0f211b] leading-snug">
                Need help choosing a massage treatment?
              </p>
              <span className="text-[10px] text-[#9b7d4b] font-semibold uppercase tracking-wider mt-1 block">
                Spa Concierge
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Launcher Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0.88, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            whileHover={{ scale: 1.06, y: -2 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            onClick={() => {
              setShowBalloon(false);
              setIsOpen(true);
            }}
            className="w-13 h-13 rounded-2xl bg-[#0f211b] text-white flex items-center justify-center shadow-2xl hover:bg-[#19342b] transition-colors duration-200 cursor-pointer border border-[#c4a470]/40"
            aria-label="Open Spa Concierge"
          >
            <RoyalLogo variant="light" size="sm" showText={false} />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.95 }}
            transition={{ duration: 0.26, ease: SPA_EASE }}
            style={{ transformOrigin: 'bottom right' }}
            className="w-[92vw] sm:w-[380px] h-[510px] max-h-[82vh] bg-white rounded-3xl shadow-2xl border border-[#e5e1d8] flex flex-col overflow-hidden"
          >
            <div className="bg-[#0f211b] text-white px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <RoyalLogo variant="light" size="sm" showText={false} />
                <div>
                  <h4 className="text-sm font-medium tracking-wide text-[#f8f7f4]">
                    Spa Concierge
                  </h4>
                  <span className="text-[11px] text-[#d8be92] font-light block">
                    DHA Karachi Reception
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={buildGeneralBookingWhatsAppUrl(content.contact)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsOpen(false)}
                  className="text-[11px] font-semibold uppercase tracking-wider text-[#0f211b] bg-[#efeae0] hover:bg-white px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                >
                  Book
                </a>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
                  aria-label="Close chat"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f8f7f4]">
              {messages.map((msg) => {
                const isAi = msg.sender === 'ai';
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: SPA_EASE }}
                    className={`flex flex-col ${isAi ? 'items-start' : 'items-end'}`}
                  >
                    <div
                      className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                        isAi
                          ? 'bg-white text-[#0f211b] border border-[#e5e1d8] rounded-tl-sm'
                          : 'bg-[#0f211b] text-white rounded-tr-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[10px] text-[#7c8c85] mt-1 px-1 tabular-nums">
                      {msg.time}
                    </span>
                  </motion.div>
                );
              })}

              {loading && (
                <div className="text-xs text-[#5d7a6c] bg-white px-3.5 py-2.5 rounded-2xl border border-[#e5e1d8] self-start">
                  Replying...
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            <div className="px-3 py-2 bg-white border-t border-[#e5e1d8] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {quickPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(prompt)}
                  className="px-3 py-1.5 text-[11px] font-medium bg-[#f2efe9] hover:bg-[#e7e2d8] text-[#0f211b] rounded-lg whitespace-nowrap transition-colors cursor-pointer shrink-0"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <div className="p-3 bg-white border-t border-[#e5e1d8]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  placeholder="Ask about services or rates..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={loading}
                  className="flex-1 py-2.5 px-3.5 text-xs sm:text-sm bg-[#f8f7f4] border border-[#e5e1d8] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#0f211b] text-[#0f211b] placeholder-[#8e9b94]"
                />
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  type="submit"
                  disabled={loading || !input.trim()}
                  className="p-2.5 bg-[#0f211b] text-white rounded-xl hover:bg-[#19342b] disabled:opacity-50 transition-colors cursor-pointer"
                  aria-label="Send message"
                >
                  <Send className="w-4 h-4" />
                </motion.button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
