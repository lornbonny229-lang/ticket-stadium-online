import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FiX, FiSend, FiMinus } from 'react-icons/fi';

const STORAGE_KEY = 'easyticket_chat';

/* ── Robot SVG icon ─────────────────────────────────────────────────────────── */
const RobotIcon = ({ size = 28, animate = false }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg"
    style={{ flexShrink: 0 }}>
    {/* Antenna */}
    <line x1="32" y1="4" x2="32" y2="14" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
    <circle cx="32" cy="4" r="3" fill={animate ? '#fbbf24' : '#86efac'}
      style={animate ? { animation: 'robotPulse 1.5s ease-in-out infinite' } : {}}/>
    {/* Head */}
    <rect x="14" y="14" width="36" height="26" rx="8" fill="white" fillOpacity="0.95"/>
    {/* Eyes */}
    <circle cx="24" cy="25" r="4.5" fill="#0d7a55"/>
    <circle cx="40" cy="25" r="4.5" fill="#0d7a55"/>
    <circle cx="25.5" cy="23.5" r="1.5" fill="white"/>
    <circle cx="41.5" cy="23.5" r="1.5" fill="white"/>
    {/* Mouth */}
    <rect x="22" y="32" width="20" height="4" rx="2" fill="#0d7a55" fillOpacity="0.7"/>
    <rect x="25" y="32" width="4" height="4" rx="1" fill="#12b87e"/>
    <rect x="31" y="32" width="4" height="4" rx="1" fill="#12b87e"/>
    <rect x="37" y="32" width="4" height="4" rx="1" fill="#12b87e"/>
    {/* Ears */}
    <rect x="8" y="20" width="6" height="10" rx="3" fill="white" fillOpacity="0.8"/>
    <rect x="50" y="20" width="6" height="10" rx="3" fill="white" fillOpacity="0.8"/>
    {/* Body */}
    <rect x="18" y="43" width="28" height="16" rx="6" fill="white" fillOpacity="0.7"/>
    <circle cx="27" cy="51" r="3" fill="#12b87e" fillOpacity="0.8"/>
    <circle cx="37" cy="51" r="3" fill="#fbbf24" fillOpacity="0.8"/>
  </svg>
);

const GREETING = {
  id: 1, role: 'assistant',
  text: "Hi! 👋 I'm EasyBot, your EasyTicket assistant. How can I help you today?",
  chips: ['Browse Events', 'How to book?', 'Payment methods'],
};

function getAIResponse(text) {
  const t = text.toLowerCase();
  if (t.includes('hello') || t.includes('hi') || t.includes('hey'))
    return { text: 'Hello! 👋 Welcome to EasyTicket! How can I help you?', chips: ['Browse Events', 'How to book?', 'Payment methods'] };
  if (t.includes('book') || t.includes('booking'))
    return { text: '📋 Booking is easy!\n1️⃣ Browse events at /events\n2️⃣ Select your seats\n3️⃣ Choose payment method\n4️⃣ Confirm & get your e-ticket!', chips: ['Payment methods', 'Ticket delivery', 'Cancel/Refund'] };
  if (t.includes('payment') || t.includes('pay') || t.includes('khqr') || t.includes('aba'))
    return { text: '💳 We accept:\n• KHQR — scan QR code\n• ABA Pay — mobile app\n• Wing — Wing Cash\n• Credit/Debit Card', chips: ['How to book?', 'Ticket delivery'] };
  if (t.includes('event') || t.includes('browse'))
    return { text: '🏟️ Browse all events at /events. We have football, athletics, SEA Games and more!', chips: ['How to book?', 'Payment methods'] };
  if (t.includes('ticket'))
    return { text: '🎫 After booking your e-ticket is emailed with a QR code. View tickets anytime in My Bookings.', chips: ['How to book?', 'Cancel/Refund'] };
  if (t.includes('cancel') || t.includes('refund'))
    return { text: '↩️ Cancellation Policy:\n• 24h before event: full refund\n• Same day: 50% refund\n• After event starts: no refund', chips: ['Contact support', 'How to book?'] };
  if (t.includes('price') || t.includes('cost') || t.includes('how much'))
    return { text: '💰 Prices vary by event:\n• VIP seats: from $50\n• Regular seats: from $20\nCheck the event page for exact pricing.', chips: ['Browse Events', 'How to book?'] };
  if (t.includes('stadium') || t.includes('venue'))
    return { text: '🏟️ Major Cambodia stadiums:\n• Morodok Techo National Stadium\n• Olympic Stadium (Phnom Penh)\n• National Olympic Stadium', chips: ['Browse Events', 'How to book?'] };
  if (t.includes('contact') || t.includes('help') || t.includes('support'))
    return { text: '📞 Contact us:\n• Email: support@easyticket.kh\n• Phone: +855 23 123 456\n• Facebook: EasyTicketKH\n• Visit: /contact', chips: ['How to book?', 'Cancel/Refund'] };
  return { text: "🤔 I'm not sure about that. Try asking about events, booking, payment, or tickets!", chips: ['Browse Events', 'How to book?', 'Payment methods'] };
}

function loadMessages() {
  try {
    const s = sessionStorage.getItem(STORAGE_KEY);
    if (s) { const p = JSON.parse(s); if (Array.isArray(p) && p.length > 0) return p; }
  } catch (_) {}
  return [GREETING];
}

const AiChat = () => {
  const [isOpen, setIsOpen]       = useState(false);
  const [isMin, setIsMin]         = useState(false);
  const [messages, setMessages]   = useState(loadMessages);
  const [input, setInput]         = useState('');
  const [isTyping, setIsTyping]   = useState(false);
  const [unread, setUnread]       = useState(0);

  /* ── Drag state ── */
  const [pos, setPos]             = useState({ x: null, y: null }); // null = default bottom-right
  const dragRef                   = useRef({ dragging: false, startX: 0, startY: 0, origX: 0, origY: 0 });
  const panelRef                  = useRef(null);
  const btnRef                    = useRef(null);

  const messagesEndRef = useRef(null);
  const inputRef       = useRef(null);
  const nextId         = useRef(messages.length + 1);

  useEffect(() => { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages)); }, [messages]);
  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isTyping]);
  useEffect(() => { if (isOpen) { setUnread(0); setTimeout(() => inputRef.current?.focus(), 150); } }, [isOpen]);

  /* ── Drag handlers ── */
  const onDragStart = useCallback((e, isPanel) => {
    e.preventDefault();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const el = isPanel ? panelRef.current : btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    dragRef.current = {
      dragging: false,  // only true if actually moved
      startX: clientX,
      startY: clientY,
      origX: rect.left,
      origY: rect.top,
      isPanel,
    };

    const onMove = (ev) => {
      const cx = ev.touches ? ev.touches[0].clientX : ev.clientX;
      const cy = ev.touches ? ev.touches[0].clientY : ev.clientY;
      const dx = cx - dragRef.current.startX;
      const dy = cy - dragRef.current.startY;
      // Only start dragging after moving more than 5px
      if (!dragRef.current.dragging && Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
      dragRef.current.dragging = true;
      const newX = Math.max(0, Math.min(window.innerWidth  - (isPanel ? 380 : 64), dragRef.current.origX + dx));
      const newY = Math.max(0, Math.min(window.innerHeight - (isPanel ? 60  : 64), dragRef.current.origY + dy));
      setPos({ x: newX, y: newY });
    };

    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onUp);
  }, []);

  const handleSend = (textOverride) => {
    const userText = (textOverride ?? input).trim();
    if (!userText) return;
    setMessages(prev => [...prev, { id: nextId.current++, role: 'user', text: userText }]);
    setInput('');
    setIsTyping(true);
    setTimeout(() => {
      const reply = getAIResponse(userText);
      setMessages(prev => [...prev, { id: nextId.current++, role: 'assistant', ...reply }]);
      setIsTyping(false);
      if (!isOpen) setUnread(c => c + 1);
    }, 700);
  };

  /* ── Panel position ── */
  const panelStyle = {
    position: 'fixed',
    zIndex: 9999,
    width: 380,
    ...(pos.x !== null
      ? { left: pos.x, top: pos.y }
      : { bottom: 96, right: 24 }),
    display: 'flex',
    flexDirection: 'column',
    borderRadius: '1.25rem',
    boxShadow: '0 32px 64px -12px rgba(0,0,0,0.4)',
    overflow: 'hidden',
    height: isMin ? 56 : 520,
    transform: isOpen ? 'scale(1)' : 'scale(0.9)',
    opacity: isOpen ? 1 : 0,
    pointerEvents: isOpen ? 'auto' : 'none',
    transition: pos.x === null ? 'transform 0.2s ease, opacity 0.2s ease, height 0.2s ease' : 'height 0.2s ease',
    willChange: 'transform',
  };

  /* ── Button position ── */
  const btnStyle = {
    position: 'fixed',
    zIndex: 9999,
    width: 64,
    height: 64,
    borderRadius: '9999px',
    background: 'linear-gradient(135deg,#0d7a55,#12b87e)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 8px 32px rgba(13,122,85,0.5)',
    border: '3px solid rgba(255,255,255,0.3)',
    cursor: 'grab',
    ...(pos.x !== null && isOpen
      ? { left: pos.x + 316, top: pos.y + 480 }
      : pos.x !== null
        ? { left: pos.x, top: pos.y }
        : { bottom: 24, right: 24 }),
    transition: 'box-shadow 0.15s ease',
  };

  return (
    <>
      <style>{`
        @keyframes chatDot { 0%,80%,100%{transform:scale(0.6);opacity:0.4} 40%{transform:scale(1);opacity:1} }
        @keyframes robotPulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.6;transform:scale(1.3)} }
        @keyframes robotBounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
        .chat-dot{animation:chatDot 1.2s infinite ease-in-out}
        .chat-dot:nth-child(2){animation-delay:.2s}
        .chat-dot:nth-child(3){animation-delay:.4s}
        .robot-bounce{animation:robotBounce 2s ease-in-out infinite}
      `}</style>

      {/* ── Chat panel ── */}
      {isOpen && (
        <div ref={panelRef} style={panelStyle} className="bg-white dark:bg-gray-900">

          {/* Header — drag handle */}
          <div
            onMouseDown={(e) => onDragStart(e, true)}
            onTouchStart={(e) => onDragStart(e, true)}
            style={{ background: 'linear-gradient(135deg,#0d7a55,#12b87e)', cursor: 'grab', userSelect: 'none' }}
            className="flex items-center justify-between px-4 py-3 flex-shrink-0"
          >
            <div className="flex items-center gap-2">
              <div className="robot-bounce">
                <RobotIcon size={32} animate />
              </div>
              <div>
                <p className="font-black text-white text-sm leading-tight">EasyBot 🤖</p>
                <p className="text-emerald-200 text-xs">EasyTicket Assistant • online</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => setIsMin(m => !m)}
                className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                title={isMin ? 'Expand' : 'Minimise'}>
                <FiMinus size={16}/>
              </button>
              <button onClick={() => setIsOpen(false)}
                className="text-white/70 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                title="Close">
                <FiX size={16}/>
              </button>
            </div>
          </div>

          {!isMin && (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ scrollbarWidth: 'thin' }}>
                {messages.map(msg => (
                  <div key={msg.id}>
                    <div className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      {msg.role === 'assistant' && (
                        <div className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center mt-0.5"
                          style={{ background: 'linear-gradient(135deg,#0d7a55,#12b87e)' }}>
                          <RobotIcon size={18}/>
                        </div>
                      )}
                      <div className={`rounded-2xl px-3.5 py-2.5 max-w-[78%] text-sm whitespace-pre-wrap leading-relaxed
                        ${msg.role === 'user'
                          ? 'rounded-br-sm text-white'
                          : 'rounded-bl-sm bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100'}`}
                        style={msg.role === 'user' ? { background: 'linear-gradient(135deg,#0d7a55,#12b87e)' } : {}}>
                        {msg.text}
                      </div>
                    </div>
                    {msg.role === 'assistant' && msg.chips?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2 ml-9">
                        {msg.chips.map(chip => (
                          <button key={chip} onClick={() => handleSend(chip)}
                            className="text-xs px-3 py-1.5 rounded-full font-semibold transition-all hover:scale-105 active:scale-95"
                            style={{ background: '#0d7a5515', color: '#0d7a55', border: '1px solid #0d7a5540' }}>
                            {chip}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {isTyping && (
                  <div className="flex gap-2 justify-start">
                    <div className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg,#0d7a55,#12b87e)' }}>
                      <RobotIcon size={18}/>
                    </div>
                    <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1">
                      <span className="chat-dot w-2 h-2 bg-gray-400 rounded-full inline-block"/>
                      <span className="chat-dot w-2 h-2 bg-gray-400 rounded-full inline-block"/>
                      <span className="chat-dot w-2 h-2 bg-gray-400 rounded-full inline-block"/>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef}/>
              </div>

              {/* Input */}
              <div className="flex items-center gap-2 px-3 py-3 border-t border-gray-100 dark:border-gray-700 flex-shrink-0">
                <input ref={inputRef} type="text" value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                  placeholder="Type a message…"
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm outline-none bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400"
                  style={{ border: '1.5px solid transparent', transition: 'border-color 0.1s' }}
                  onFocus={e => e.target.style.borderColor = '#0d7a55'}
                  onBlur={e => e.target.style.borderColor = 'transparent'}
                />
                <button onClick={() => handleSend()} disabled={!input.trim()}
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white disabled:opacity-40 transition-all hover:scale-105 active:scale-95 flex-shrink-0"
                  style={{ background: 'linear-gradient(135deg,#0d7a55,#12b87e)' }}>
                  <FiSend size={16}/>
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* ── Floating robot button ── */}
      <button
        ref={btnRef}
        style={btnStyle}
        onMouseDown={(e) => onDragStart(e, false)}
        onTouchStart={(e) => onDragStart(e, false)}
        onDoubleClick={() => setIsOpen(o => !o)}
        onClick={(e) => {
          // Single click only moves — don't open
          // Double click opens (handled by onDoubleClick)
        }}
        title="Double-click to open chat • Drag to move"
        aria-label="Open EasyBot chat"
      >
        <div className={isOpen ? '' : 'robot-bounce'}>
          <RobotIcon size={32} animate={!isOpen}/>
        </div>
        {unread > 0 && !isOpen && (
          <span style={{
            position: 'absolute', top: 2, right: 2,
            background: '#dc2626', color: '#fff',
            borderRadius: '9999px', fontSize: '10px', fontWeight: 800,
            minWidth: 18, height: 18, display: 'flex', alignItems: 'center',
            justifyContent: 'center', padding: '0 4px',
            border: '2px solid white',
          }}>
            {unread}
          </span>
        )}
        {/* Hint label */}
        {!isOpen && (
          <span style={{
            position: 'absolute', bottom: -22, left: '50%', transform: 'translateX(-50%)',
            background: 'rgba(0,0,0,0.7)', color: '#fff',
            fontSize: '9px', fontWeight: 700, whiteSpace: 'nowrap',
            padding: '2px 6px', borderRadius: 6, pointerEvents: 'none',
          }}>
            double-click to open
          </span>
        )}
      </button>
    </>
  );
};

export default AiChat;
