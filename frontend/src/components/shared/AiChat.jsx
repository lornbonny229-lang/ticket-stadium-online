import React, { useState, useEffect, useRef } from 'react';
import { FiMessageSquare, FiX, FiSend } from 'react-icons/fi';

const STORAGE_KEY = 'easyticket_chat';

const GREETING = {
  id: 1,
  role: 'assistant',
  text: "Hi! 👋 I'm the EasyTicket Assistant. How can I help you today?",
  chips: ['Browse Events', 'How to book?', 'Payment methods'],
};

function getAIResponse(text) {
  const t = text.toLowerCase();
  if (t.includes('hello') || t.includes('hi') || t.includes('hey')) {
    return {
      text: 'Hello! 👋 Welcome to EasyTicket! How can I help you?',
      chips: ['Browse Events', 'How to book?', 'Payment methods'],
    };
  }
  if (t.includes('book') || t.includes('booking')) {
    return {
      text: '📋 Booking is easy!\n1. Browse events at /events\n2. Select your seats\n3. Choose payment method\n4. Confirm and receive your e-ticket by email!',
      chips: ['Payment methods', 'Ticket delivery', 'Cancel/Refund'],
    };
  }
  if (t.includes('payment') || t.includes('pay') || t.includes('khqr') || t.includes('aba')) {
    return {
      text: '💳 We accept multiple payment methods:\n• KHQR (scan QR code)\n• ABA Pay (ABA mobile)\n• Wing (Wing Cash)\n• Credit/Debit Card (Visa/Mastercard)',
      chips: ['How to book?', 'Ticket delivery'],
    };
  }
  if (t.includes('event') || t.includes('events') || t.includes('browse')) {
    return {
      text: '🏟️ You can browse all events at /events. We have football, athletics, SEA Games and more! New events are added regularly.',
      chips: ['How to book?', 'Payment methods'],
    };
  }
  if (t.includes('ticket') || t.includes('tickets')) {
    return {
      text: '🎫 After booking, your e-ticket is sent to your email. It includes a QR code for entry. You can also view tickets in My Bookings.',
      chips: ['How to book?', 'Cancel/Refund'],
    };
  }
  if (t.includes('cancel') || t.includes('refund')) {
    return {
      text: '↩️ Cancellation Policy:\n• Cancel 24h before event: full refund\n• Cancel same day: 50% refund\n• After event starts: no refund\nContact support for assistance.',
      chips: ['Contact support', 'How to book?'],
    };
  }
  if (t.includes('price') || t.includes('cost') || t.includes('how much')) {
    return {
      text: '💰 Ticket prices vary by event and seat type:\n• VIP seats: from $50\n• Regular seats: from $20\nCheck the event page for exact pricing.',
      chips: ['Browse Events', 'How to book?'],
    };
  }
  if (t.includes('stadium') || t.includes('venue')) {
    return {
      text: '🏟️ We cover major Cambodia stadiums:\n• Morodok Techo National Stadium\n• Olympic Stadium (Phnom Penh)\n• National Olympic Stadium\n• Provincial stadiums',
      chips: ['Browse Events', 'How to book?'],
    };
  }
  if (t.includes('contact') || t.includes('help') || t.includes('support')) {
    return {
      text: '📞 Need help? Contact us:\n• Email: support@easyticket.com.kh\n• Phone: +855 23 123 456\n• Facebook: @EasyTicketKH\nWe reply within 24 hours.',
      chips: ['How to book?', 'Cancel/Refund'],
    };
  }
  return {
    text: "🤔 I'm not sure about that. Try asking about events, booking, payment, or tickets! You can also contact our support team.",
    chips: ['Browse Events', 'How to book?', 'Payment methods'],
  };
}

function loadMessages() {
  try {
    const stored = sessionStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (_) {
    // ignore
  }
  return [GREETING];
}

const AiChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(loadMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const nextId = useRef(messages.length + 1);

  // Persist to sessionStorage whenever messages change
  useEffect(() => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  // Auto-scroll on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Reset unread when panel opens; focus input
  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  const handleSend = (textOverride) => {
    const userText = (textOverride ?? input).trim();
    if (!userText) return;

    const userMsg = { id: nextId.current++, role: 'user', text: userText };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const reply = getAIResponse(userText);
      const botMsg = { id: nextId.current++, role: 'assistant', ...reply };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
      if (!isOpen) {
        setUnreadCount((c) => c + 1);
      }
    }, 800);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Typing animation keyframes */}
      <style>{`
        @keyframes chatDot {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
        .chat-dot { animation: chatDot 1.2s infinite ease-in-out; }
        .chat-dot:nth-child(2) { animation-delay: 0.2s; }
        .chat-dot:nth-child(3) { animation-delay: 0.4s; }
      `}</style>

      {/* Chat panel */}
      <div
        style={{
          position: 'fixed',
          bottom: '96px',
          right: '24px',
          zIndex: 50,
          width: '380px',
          height: '520px',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '1rem',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.35)',
          overflow: 'hidden',
          transform: isOpen ? 'translateY(0)' : 'translateY(40px)',
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
          transition: 'transform 0.25s ease, opacity 0.2s ease',
          willChange: 'transform',
        }}
        className="bg-white dark:bg-gray-900"
      >
        {/* Header */}
        <div
          style={{ background: 'linear-gradient(135deg, #0d7a55, #12b87e)' }}
          className="flex items-center justify-between px-4 py-3 flex-shrink-0"
        >
          <div className="flex items-center gap-2">
            <span className="text-xl">🤖</span>
            <span className="font-bold text-white text-sm">EasyTicket Assistant 🤖</span>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="text-white hover:text-white/70 transition-colors"
            aria-label="Close chat"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg) => (
            <div key={msg.id}>
              <div className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={
                    msg.role === 'user'
                      ? 'bg-emerald-600 text-white rounded-2xl rounded-br-sm px-4 py-2 max-w-[80%] text-sm whitespace-pre-wrap'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-2xl rounded-bl-sm px-4 py-2 max-w-[80%] text-sm whitespace-pre-wrap'
                  }
                >
                  {msg.text}
                </div>
              </div>
              {/* Quick-reply chips */}
              {msg.role === 'assistant' && msg.chips && msg.chips.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2 justify-start">
                  {msg.chips.map((chip) => (
                    <button
                      key={chip}
                      onClick={() => handleSend(chip)}
                      className="bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-full px-3 py-1 text-sm cursor-pointer hover:bg-emerald-100 transition-colors"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1">
                <span className="chat-dot w-2 h-2 bg-gray-400 rounded-full inline-block" />
                <span className="chat-dot w-2 h-2 bg-gray-400 rounded-full inline-block" />
                <span className="chat-dot w-2 h-2 bg-gray-400 rounded-full inline-block" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className="flex items-center gap-2 px-3 py-3 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message…"
            className="input-field flex-1 py-2 text-sm"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim()}
            style={{ background: 'linear-gradient(135deg, #0d7a55, #12b87e)' }}
            className="rounded-xl p-2.5 text-white disabled:opacity-40 hover:opacity-90 transition-opacity flex-shrink-0"
            aria-label="Send"
          >
            <FiSend size={18} />
          </button>
        </div>
      </div>

      {/* Floating toggle button */}
      <button
        onClick={() => setIsOpen((o) => !o)}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 50,
          width: '56px',
          height: '56px',
          borderRadius: '9999px',
          background: 'linear-gradient(135deg, #0d7a55, #12b87e)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 24px rgba(13,122,85,0.45)',
          border: 'none',
          cursor: 'pointer',
          transition: 'transform 0.15s ease, box-shadow 0.15s ease',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.08)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
        aria-label="Open chat"
      >
        <FiMessageSquare size={24} color="white" />
        {unreadCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '4px',
              right: '4px',
              background: '#dc2626',
              color: '#fff',
              borderRadius: '9999px',
              fontSize: '10px',
              fontWeight: 800,
              minWidth: '18px',
              height: '18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 4px',
            }}
          >
            {unreadCount}
          </span>
        )}
      </button>
    </>
  );
};

export default AiChat;
