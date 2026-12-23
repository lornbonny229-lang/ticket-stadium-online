import React, { useState, useEffect } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import { FiMail, FiTrash2, FiRefreshCw, FiCheck, FiInbox } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../api/axios';

const ContactMessages = () => {
  const [messages, setMessages]       = useState([]);
  const [unread, setUnread]           = useState(0);
  const [expanded, setExpanded]       = useState(null);
  const [filter, setFilter]           = useState('all'); // all | unread | read
  const [loading, setLoading]         = useState(false);

  useEffect(() => { fetchMessages(); }, []);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/contact-messages');
      setMessages(res.data?.data?.messages || []);
      setUnread(res.data?.data?.unread || 0);
    } catch { toast.error('Failed to load messages'); }
    setLoading(false);
  };

  const handleMarkRead = async (id) => {
    try {
      await api.put(`/admin/contact-messages/${id}/read`);
      setMessages(prev => prev.map(m => m.id === id ? { ...m, is_read: 1 } : m));
      setUnread(prev => Math.max(0, prev - 1));
      toast.success('Marked as read');
    } catch { toast.error('Failed to update'); }
  };

  const handleMarkAllRead = async () => {
    try {
      const unreadMsgs = messages.filter(m => !m.is_read);
      await Promise.all(unreadMsgs.map(m => api.put(`/admin/contact-messages/${m.id}/read`)));
      setMessages(prev => prev.map(m => ({ ...m, is_read: 1 })));
      setUnread(0);
      toast.success('All messages marked as read');
    } catch { toast.error('Failed to update'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this message?')) return;
    try {
      await api.delete(`/admin/contact-messages/${id}`);
      const deleted = messages.find(m => m.id === id);
      setMessages(prev => prev.filter(m => m.id !== id));
      if (deleted && !deleted.is_read) setUnread(prev => Math.max(0, prev - 1));
      if (expanded === id) setExpanded(null);
      toast.success('Message deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const filtered = messages.filter(m => {
    if (filter === 'unread') return !m.is_read;
    if (filter === 'read')   return !!m.is_read;
    return true;
  });

  const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

  const SUBJECT_COLORS = {
    'Booking Issue':   { bg: '#ef444420', color: '#f87171' },
    'Payment Problem': { bg: '#f59e0b20', color: '#fbbf24' },
    'Ticket Question': { bg: '#3b82f620', color: '#60a5fa' },
    'Refund Request':  { bg: '#8b5cf620', color: '#a78bfa' },
    'Account Help':    { bg: '#10b98120', color: '#34d399' },
    'General':         { bg: '#6b728020', color: '#9ca3af' },
    'Other':           { bg: '#6b728020', color: '#9ca3af' },
  };

  return (
    <AdminLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
              <FiMail className="text-sky-500"/> Contact Messages
              {unread > 0 && (
                <span className="px-3 py-1 rounded-full text-sm font-black animate-pulse"
                  style={{ background: '#38bdf820', color: '#38bdf8', border: '1px solid #38bdf833' }}>
                  {unread} new
                </span>
              )}
            </h1>
            <p className="text-gray-500 mt-1 text-sm">Messages sent from the Contact Us page</p>
          </div>
          <div className="flex items-center gap-2">
            {unread > 0 && (
              <button onClick={handleMarkAllRead}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all hover:scale-105"
                style={{ background: '#0d7a5520', color: '#0d7a55', border: '1px solid #0d7a5540' }}>
                <FiCheck size={15}/> Mark all read
              </button>
            )}
            <button onClick={fetchMessages} disabled={loading}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all hover:scale-105"
              style={{ background: '#38bdf820', color: '#38bdf8', border: '1px solid #38bdf833' }}>
              <FiRefreshCw size={15} className={loading ? 'animate-spin' : ''}/> Refresh
            </button>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2">
          {[
            { key: 'all',    label: `All (${messages.length})` },
            { key: 'unread', label: `Unread (${unread})` },
            { key: 'read',   label: `Read (${messages.length - unread})` },
          ].map(({ key, label }) => (
            <button key={key} onClick={() => setFilter(key)}
              className="px-4 py-2 rounded-xl text-sm font-bold transition-all"
              style={{
                background: filter === key ? '#38bdf8' : '#38bdf810',
                color: filter === key ? '#0f172a' : '#38bdf8',
                border: '1px solid #38bdf833',
              }}>
              {label}
            </button>
          ))}
        </div>

        {/* Messages list */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <FiInbox size={48} className="mb-4 opacity-30"/>
              <p className="font-semibold">No messages</p>
              <p className="text-sm mt-1">{filter === 'unread' ? 'All messages have been read' : 'No messages received yet'}</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {filtered.map(msg => {
                const subjectStyle = SUBJECT_COLORS[msg.subject] || SUBJECT_COLORS['General'];
                const isExpanded = expanded === msg.id;
                return (
                  <div key={msg.id}
                    className="transition-colors"
                    style={{ background: !msg.is_read ? '#38bdf808' : 'transparent' }}>
                    <div className="px-6 py-4">
                      <div className="flex items-start gap-4">
                        {/* Avatar */}
                        <div className="w-11 h-11 rounded-2xl flex items-center justify-center font-black text-lg flex-shrink-0"
                          style={{ background: !msg.is_read ? '#38bdf820' : '#f3f4f6', color: !msg.is_read ? '#38bdf8' : '#6b7280' }}>
                          {msg.name?.[0]?.toUpperCase() || '?'}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="font-black text-gray-900 dark:text-white">{msg.name}</span>
                            {!msg.is_read && <span className="w-2 h-2 rounded-full bg-sky-400 flex-shrink-0"/>}
                            {msg.subject && msg.subject !== 'General' && (
                              <span className="text-xs px-2.5 py-0.5 rounded-full font-bold"
                                style={{ background: subjectStyle.bg, color: subjectStyle.color }}>
                                {msg.subject}
                              </span>
                            )}
                          </div>
                          <a href={`mailto:${msg.email}`}
                            className="text-sm text-sky-500 hover:underline">
                            {msg.email}
                          </a>
                          <p className="text-xs text-gray-400 mt-0.5">{fmtDate(msg.created_at)}</p>

                          {/* Message preview / full */}
                          <p className={`text-sm text-gray-600 dark:text-gray-300 mt-2 leading-relaxed ${isExpanded ? '' : 'line-clamp-2'}`}>
                            {msg.message}
                          </p>
                          {msg.message?.length > 150 && (
                            <button onClick={() => setExpanded(isExpanded ? null : msg.id)}
                              className="text-xs font-bold mt-1 hover:underline"
                              style={{ color: '#38bdf8' }}>
                              {isExpanded ? 'Show less ↑' : 'Read more ↓'}
                            </button>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col items-end gap-2 flex-shrink-0">
                          {!msg.is_read && (
                            <button onClick={() => handleMarkRead(msg.id)}
                              className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl transition-all hover:scale-105"
                              style={{ background: '#0d7a5515', color: '#0d7a55', border: '1px solid #0d7a5530' }}>
                              <FiCheck size={12}/> Mark read
                            </button>
                          )}
                          <a href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject || 'Your message to EasyTicket')}`}
                            className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl transition-all hover:scale-105"
                            style={{ background: '#38bdf815', color: '#38bdf8', border: '1px solid #38bdf833' }}>
                            <FiMail size={12}/> Reply
                          </a>
                          <button onClick={() => handleDelete(msg.id)}
                            className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl transition-all hover:scale-105"
                            style={{ background: '#ef444415', color: '#f87171', border: '1px solid #ef444430' }}>
                            <FiTrash2 size={12}/> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default ContactMessages;
