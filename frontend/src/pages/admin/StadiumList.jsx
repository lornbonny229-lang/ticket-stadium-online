import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiEdit, FiTrash2, FiMapPin, FiUsers, FiZap } from 'react-icons/fi';
import toast from 'react-hot-toast';
import AdminLayout from '../../layouts/AdminLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Alert from '../../components/shared/Alert';
import Modal from '../../components/shared/Modal';
import { getStadiums, deleteStadium } from '../../services/adminService';

/* Sport-type to emoji */
const sportIcon = (type = '') => {
  const t = type.toLowerCase();
  if (t.includes('athlet') || t.includes('track'))  return '🏃';
  if (t.includes('football') || t.includes('soccer')) return '⚽';
  if (t.includes('basketball'))                        return '🏀';
  if (t.includes('volleyball'))                        return '🏐';
  if (t.includes('boxing'))                            return '🥊';
  if (t.includes('concert') || t.includes('music'))   return '🎵';
  return '🏟️';
};

const StadiumList = () => {
  const [stadiums, setStadiums]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, stadium: null });
  const navigate = useNavigate();

  useEffect(() => { fetchStadiums(); }, []);

  const fetchStadiums = async () => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await getStadiums();
    if (err) {
      setError(err);
    } else {
      const list = data?.data || data?.stadiums || data || [];
      setStadiums(Array.isArray(list) ? list : []);
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!deleteModal.stadium) return;
    const { error: err } = await deleteStadium(deleteModal.stadium.id);
    if (err) toast.error(err);
    else { toast.success('Stadium deleted'); fetchStadiums(); }
    setDeleteModal({ isOpen: false, stadium: null });
  };

  if (loading) return (
    <ProtectedRoute adminOnly>
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <LoadingSpinner size="lg" />
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );

  return (
    <ProtectedRoute adminOnly>
      <AdminLayout>
        <div className="space-y-8">

          {/* ── PAGE HEADER ──────────────────────────────────────────── */}
          <div className="relative overflow-hidden rounded-3xl p-8 text-white shadow-2xl"
            style={{ background: 'linear-gradient(135deg, #052e16 0%, #0a1628 100%)' }}>
            {/* Decorative stadium arc */}
            <div className="absolute right-8 top-1/2 -translate-y-1/2 opacity-10 pointer-events-none w-48 h-48">
              <svg viewBox="0 0 200 200" fill="none">
                <ellipse cx="100" cy="100" rx="95" ry="60" stroke="#4ade80" strokeWidth="3"/>
                <ellipse cx="100" cy="100" rx="70" ry="43" stroke="#4ade80" strokeWidth="2"/>
                <ellipse cx="100" cy="100" rx="45" ry="28" fill="#4ade8033" stroke="#4ade80" strokeWidth="1.5"/>
                <line x1="100" y1="40" x2="100" y2="160" stroke="#4ade80" strokeWidth="1.5"/>
                <circle cx="100" cy="100" r="12" stroke="#4ade80" strokeWidth="1.5"/>
                <circle cx="28"  cy="28"  r="5" fill="#fbbf24"/>
                <circle cx="172" cy="28"  r="5" fill="#fbbf24"/>
                <circle cx="28"  cy="172" r="5" fill="#fbbf24"/>
                <circle cx="172" cy="172" r="5" fill="#fbbf24"/>
              </svg>
            </div>
            <div className="relative">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-3"
                style={{ background: '#fbbf2422', color: '#fbbf24', border: '1px solid #fbbf2444' }}>
                🏟️ Venue Management
              </div>
              <h1 className="text-3xl font-black tracking-tight mb-1">
                Cambodia <span style={{ color: '#4ade80' }}>Stadiums</span>
              </h1>
              <p className="text-gray-400 text-sm">
                {stadiums.length} venue{stadiums.length !== 1 ? 's' : ''} registered across Cambodia
              </p>
            </div>
            <button
              onClick={() => navigate('/admin/stadiums/create')}
              className="absolute right-8 bottom-8 flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all hover:scale-105"
              style={{ background: 'linear-gradient(135deg,#4ade80,#059669)', color: '#020c08' }}
            >
              <FiPlus size={18}/> Add Stadium
            </button>
          </div>

          {error && <Alert type="error" message={error} onClose={() => setError(null)}/>}

          {/* ── STADIUM CARDS ─────────────────────────────────────────── */}
          {stadiums.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7">
              {stadiums.map((s) => (
                <article key={s.id}
                  className="group overflow-hidden rounded-3xl shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
                  style={{ background: '#071a0f', border: '1px solid #1a4a2a' }}>

                  {/* ── Image ─────────────────────────────────────────── */}
                  <div className="relative h-52 overflow-hidden">
                    {s.image ? (
                      <img
                        src={s.image}
                        alt={s.stadium_name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                      />
                    ) : null}

                    {/* Fallback pitch art */}
                    <div className={`${s.image ? 'hidden' : 'flex'} w-full h-full items-center justify-center`}
                      style={{ background: 'linear-gradient(135deg,#052e16,#0a1628)' }}>
                      <svg viewBox="0 0 200 120" className="w-4/5 opacity-40" fill="none">
                        <rect x="5" y="5" width="190" height="110" rx="4" stroke="#4ade80" strokeWidth="2"/>
                        <line x1="100" y1="5" x2="100" y2="115" stroke="#4ade80" strokeWidth="1.5"/>
                        <circle cx="100" cy="60" r="18" stroke="#4ade80" strokeWidth="1.5"/>
                        <circle cx="100" cy="60" r="2" fill="#4ade80"/>
                        <rect x="5"   y="35" width="25" height="50" stroke="#4ade80" strokeWidth="1.5"/>
                        <rect x="170" y="35" width="25" height="50" stroke="#4ade80" strokeWidth="1.5"/>
                      </svg>
                    </div>

                    {/* Overlay gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"/>

                    {/* Sport type badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur-sm"
                      style={{ background: '#00000066', color: '#4ade80', border: '1px solid #4ade8044' }}>
                      <span>{sportIcon(s.sport_type)}</span>
                      <span className="truncate max-w-[140px]">{s.sport_type || 'Multi-sport'}</span>
                    </div>

                    {/* Capacity badge */}
                    <div className="absolute top-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur-sm"
                      style={{ background: '#00000066', color: '#fbbf24', border: '1px solid #fbbf2444' }}>
                      <FiUsers size={12}/>
                      {Number(s.capacity || 0).toLocaleString()}
                    </div>

                    {/* Name over image */}
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <h2 className="text-xl font-black text-white leading-tight drop-shadow-lg truncate">
                        {s.stadium_name}
                      </h2>
                      <p className="flex items-center gap-1.5 text-emerald-300 text-sm mt-0.5">
                        <FiMapPin size={13}/> {s.location}
                      </p>
                    </div>
                  </div>

                  {/* ── Body ──────────────────────────────────────────── */}
                  <div className="p-5">
                    {s.description && (
                      <p className="text-gray-400 text-sm leading-relaxed line-clamp-2 mb-4">
                        {s.description}
                      </p>
                    )}

                    {s.facilities && (
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {s.facilities.split(',').slice(0, 4).map((f, i) => (
                          <span key={i} className="text-xs px-2.5 py-1 rounded-full font-medium"
                            style={{ background: '#4ade8015', color: '#4ade80', border: '1px solid #4ade8033' }}>
                            {f.trim()}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Divider */}
                    <div className="h-px mb-4" style={{ background: '#1a4a2a' }}/>

                    {/* Actions */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-semibold"
                        style={{ color: '#4ade80' }}>
                        <FiZap size={13}/>
                        Stadium #{s.id}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/admin/stadiums/${s.id}/edit`)}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all hover:scale-105"
                          style={{ background: '#4ade8015', color: '#4ade80', border: '1px solid #4ade8033' }}
                          title="Edit">
                          <FiEdit size={14}/> Edit
                        </button>
                        <button
                          onClick={() => setDeleteModal({ isOpen: true, stadium: s })}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all hover:scale-105"
                          style={{ background: '#f8717115', color: '#f87171', border: '1px solid #f8717133' }}
                          title="Delete">
                          <FiTrash2 size={14}/> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border-2 border-dashed text-center py-20"
              style={{ borderColor: '#1a4a2a', background: '#071a0f' }}>
              <div className="text-6xl mb-4">🏟️</div>
              <p className="text-gray-400 mb-6 font-medium">No stadiums found</p>
              <button onClick={() => navigate('/admin/stadiums/create')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm"
                style={{ background: 'linear-gradient(135deg,#4ade80,#059669)', color: '#020c08' }}>
                <FiPlus size={18}/> Add First Stadium
              </button>
            </div>
          )}

        </div>

        {/* ── Delete Modal ──────────────────────────────────────────── */}
        <Modal isOpen={deleteModal.isOpen}
          onClose={() => setDeleteModal({ isOpen: false, stadium: null })}
          title="Delete Stadium">
          <div className="space-y-4">
            <p className="text-gray-700 dark:text-gray-300">
              Are you sure you want to delete <strong>{deleteModal.stadium?.stadium_name}</strong>?
              This will also delete all associated seats and cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setDeleteModal({ isOpen: false, stadium: null })}
                className="btn-secondary">Cancel</button>
              <button onClick={handleDelete}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors">
                Delete
              </button>
            </div>
          </div>
        </Modal>
      </AdminLayout>
    </ProtectedRoute>
  );
};

export default StadiumList;
