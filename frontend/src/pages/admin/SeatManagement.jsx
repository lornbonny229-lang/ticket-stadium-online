import React, { useState, useEffect, useCallback } from 'react';
import { FiGrid, FiEdit2, FiCheckSquare, FiSquare, FiRefreshCw } from 'react-icons/fi';
import toast from 'react-hot-toast';
import AdminLayout from '../../layouts/AdminLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Alert from '../../components/shared/Alert';
import {
  getStadiums,
  generateSeats,
  getSeats,
  updateSeat,
  bulkUpdateSeats,
} from '../../services/adminService';

const SECTIONS = ['A', 'B', 'C', 'D', 'E', 'F'];

const seatColor = (seat) => {
  if (seat.status === 'booked')    return 'bg-red-500 text-white border-red-600';
  if (seat.status === 'reserved')  return 'bg-gray-400 text-white border-gray-500';
  if (seat.seat_type === 'VIP')    return 'bg-cyan-500 text-white border-cyan-600';
  return 'bg-green-500 text-white border-green-600';
};

const SeatManagement = () => {
  const [stadiums, setStadiums]           = useState([]);
  const [selectedStadium, setSelectedStadium] = useState('');
  const [seats, setSeats]                 = useState([]);
  const [fetchLoading, setFetchLoading]   = useState(true);
  const [seatsLoading, setSeatsLoading]   = useState(false);
  const [error, setError]                 = useState(null);
  const [activeSection, setActiveSection] = useState('A');

  // Generate form
  const [showGenerate, setShowGenerate]   = useState(false);
  const [genForm, setGenForm]             = useState({
    sections: 6,
    rows: 10,
    seats_per_row: 20,
  });
  const [generatingSeats, setGeneratingSeats] = useState(false);

  // Edit modal
  const [editSeat, setEditSeat]           = useState(null);
  const [editForm, setEditForm]           = useState({ seat_type: '', price: '', status: '' });
  const [saving, setSaving]               = useState(false);

  // Bulk actions
  const [selectedIds, setSelectedIds]     = useState(new Set());
  const [bulkForm, setBulkForm]           = useState({ seat_type: '', price: '' });
  const [bulkSaving, setBulkSaving]       = useState(false);

  useEffect(() => {
    fetchStadiums();
  }, []);

  const fetchStadiums = async () => {
    setFetchLoading(true);
    try {
      const { data, error: err } = await getStadiums();
      if (err) { setError(err); setStadiums([]); }
      else {
        let list = [];
        if (data?.data && Array.isArray(data.data))         list = data.data;
        else if (data?.stadiums && Array.isArray(data.stadiums)) list = data.stadiums;
        else if (Array.isArray(data))                        list = data;
        setStadiums(list);
      }
    } catch (e) {
      setError('Failed to load stadiums');
    } finally {
      setFetchLoading(false);
    }
  };

  const fetchSeats = useCallback(async (stadiumId) => {
    setSeatsLoading(true);
    setSeats([]);
    setSelectedIds(new Set());
    try {
      const { data, error: err } = await getSeats(stadiumId);
      if (err) { toast.error(err); }
      else {
        const list = data?.data ?? data?.seats ?? (Array.isArray(data) ? data : []);
        setSeats(list);
        // Pick first section that has seats, or default to A
        if (list.length > 0) {
          const firstSection = SECTIONS.find(s => list.some(seat => seat.section === s)) ?? 'A';
          setActiveSection(firstSection);
        }
      }
    } catch (e) {
      toast.error('Failed to load seats');
    } finally {
      setSeatsLoading(false);
    }
  }, []);

  const handleStadiumChange = (e) => {
    const id = e.target.value;
    setSelectedStadium(id);
    setShowGenerate(false);
    if (id) fetchSeats(id);
    else setSeats([]);
  };

  // ---- Generate Seats ----
  const handleGenerateSeats = async (e) => {
    e.preventDefault();
    if (!selectedStadium) { toast.error('Select a stadium first'); return; }
    setGeneratingSeats(true);
    const sectionNames = SECTIONS.slice(0, Number(genForm.sections));
    const sections = sectionNames.map(name => ({
      name,
      type: 'Regular',
      rows: Number(genForm.rows),
      seats_per_row: Number(genForm.seats_per_row),
    }));
    const { data, error: err } = await generateSeats(selectedStadium, { sections });
    setGeneratingSeats(false);
    if (err) { toast.error(err); }
    else {
      const count = data?.data?.length ?? 0;
      toast.success(`Generated ${count} seats successfully`);
      setShowGenerate(false);
      await fetchSeats(selectedStadium);
    }
  };

  // ---- Edit modal ----
  const openEdit = (seat) => {
    setEditSeat(seat);
    setEditForm({ seat_type: seat.seat_type, price: seat.price ?? '', status: seat.status });
  };
  const closeEdit = () => setEditSeat(null);

  const handleSaveSeat = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      seat_type: editForm.seat_type,
      status:    editForm.status,
      price:     editForm.price !== '' ? Number(editForm.price) : null,
    };
    const { data, error: err } = await updateSeat(editSeat.id, payload);
    setSaving(false);
    if (err) { toast.error(err); }
    else {
      const updated = data?.data ?? data;
      setSeats(prev => prev.map(s => s.id === editSeat.id ? { ...s, ...updated } : s));
      toast.success('Seat updated');
      closeEdit();
    }
  };

  // ---- Bulk select ----
  const toggleSelect = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };
  const toggleSelectAll = () => {
    const sectionSeats = seats.filter(s => s.section === activeSection);
    if (sectionSeats.every(s => selectedIds.has(s.id))) {
      setSelectedIds(prev => { const n = new Set(prev); sectionSeats.forEach(s => n.delete(s.id)); return n; });
    } else {
      setSelectedIds(prev => { const n = new Set(prev); sectionSeats.forEach(s => n.add(s.id)); return n; });
    }
  };

  const handleBulkUpdate = async (e) => {
    e.preventDefault();
    if (selectedIds.size === 0) { toast.error('Select at least one seat'); return; }
    const payload = { seat_ids: [...selectedIds] };
    if (bulkForm.seat_type) payload.seat_type = bulkForm.seat_type;
    if (bulkForm.price !== '') payload.price = Number(bulkForm.price);
    if (!payload.seat_type && payload.price === undefined) { toast.error('Enter a type or price to update'); return; }
    setBulkSaving(true);
    const { data, error: err } = await bulkUpdateSeats(payload);
    setBulkSaving(false);
    if (err) { toast.error(err); }
    else {
      const updated = data?.data ?? [];
      const updatedMap = Object.fromEntries(updated.map(s => [s.id, s]));
      setSeats(prev => prev.map(s => updatedMap[s.id] ? { ...s, ...updatedMap[s.id] } : s));
      toast.success(`${selectedIds.size} seats updated`);
      setSelectedIds(new Set());
      setBulkForm({ seat_type: '', price: '' });
    }
  };

  // ---- Stats ----
  const stats = {
    total:     seats.length,
    available: seats.filter(s => s.status === 'available').length,
    booked:    seats.filter(s => s.status === 'booked').length,
    reserved:  seats.filter(s => s.status === 'reserved').length,
    vip:       seats.filter(s => s.seat_type === 'VIP').length,
    regular:   seats.filter(s => s.seat_type === 'Regular').length,
  };

  const sectionSeats = seats.filter(s => s.section === activeSection);
  const allSectionSelected = sectionSeats.length > 0 && sectionSeats.every(s => selectedIds.has(s.id));

  return (
    <ProtectedRoute adminOnly={true}>
      <AdminLayout>
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Seat Management</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">View, generate, and manage stadium seats</p>
          </div>

          {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

          {/* Stadium Selector */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <label htmlFor="stadium" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Select Stadium <span className="text-red-500">*</span>
            </label>
            {fetchLoading ? (
              <div className="flex items-center gap-2 text-gray-500"><LoadingSpinner size="sm" /> Loading stadiums…</div>
            ) : (
              <div className="flex items-center gap-4">
                <select
                  id="stadium"
                  value={selectedStadium}
                  onChange={handleStadiumChange}
                  className="input-field max-w-md"
                >
                  <option value="">Choose a stadium</option>
                  {stadiums.map(st => (
                    <option key={st.id} value={st.id}>{st.stadium_name} — {st.location}</option>
                  ))}
                </select>
                {selectedStadium && (
                  <button
                    type="button"
                    onClick={() => fetchSeats(selectedStadium)}
                    className="btn-secondary flex items-center gap-1"
                  >
                    <FiRefreshCw size={16} /> Refresh
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Stats bar */}
          {selectedStadium && seats.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
              {[
                { label: 'Total',     value: stats.total,     color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' },
                { label: 'Available', value: stats.available, color: 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300' },
                { label: 'Booked',    value: stats.booked,    color: 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300' },
                { label: 'Reserved',  value: stats.reserved,  color: 'bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300' },
                { label: 'VIP',       value: stats.vip,       color: 'bg-cyan-50 dark:bg-cyan-900/20 text-cyan-700 dark:text-cyan-300' },
                { label: 'Regular',   value: stats.regular,   color: 'bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300' },
              ].map(({ label, value, color }) => (
                <div key={label} className={`rounded-xl p-4 border border-transparent ${color} flex flex-col items-center`}>
                  <span className="text-2xl font-bold">{value}</span>
                  <span className="text-xs font-medium mt-1">{label}</span>
                </div>
              ))}
            </div>
          )}

          {/* Loading seats */}
          {seatsLoading && (
            <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
          )}

          {/* No seats — show generate button prominently */}
          {selectedStadium && !seatsLoading && seats.length === 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-10 border border-gray-200 dark:border-gray-700 text-center">
              <FiGrid size={48} className="mx-auto text-gray-400 mb-4" />
              <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">No seats yet</h2>
              <p className="text-gray-500 dark:text-gray-400 mb-6">This stadium has no seats. Generate them now.</p>
              <button
                className="btn-primary"
                onClick={() => setShowGenerate(true)}
              >
                <FiGrid className="inline mr-2" /> Generate Seats
              </button>
            </div>
          )}

          {/* Generate Seats Panel */}
          {selectedStadium && (showGenerate || seats.length === 0) && (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-blue-200 dark:border-blue-700">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
                <FiGrid size={22} /> Generate Seats
              </h2>
              <form onSubmit={handleGenerateSeats} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Sections (A–F)</label>
                    <input
                      type="number" min="1" max="6"
                      value={genForm.sections}
                      onChange={e => setGenForm(p => ({ ...p, sections: e.target.value }))}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rows per Section</label>
                    <input
                      type="number" min="1" max="50"
                      value={genForm.rows}
                      onChange={e => setGenForm(p => ({ ...p, rows: e.target.value }))}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Seats per Row</label>
                    <input
                      type="number" min="1" max="50"
                      value={genForm.seats_per_row}
                      onChange={e => setGenForm(p => ({ ...p, seats_per_row: e.target.value }))}
                      className="input-field"
                    />
                  </div>
                </div>
                <p className="text-sm text-gray-500">
                  Will generate {Number(genForm.sections) * Number(genForm.rows) * Number(genForm.seats_per_row)} seats across sections {SECTIONS.slice(0, Number(genForm.sections)).join(', ')}.
                </p>
                <div className="flex gap-3">
                  <button type="submit" className="btn-primary flex items-center gap-2" disabled={generatingSeats}>
                    {generatingSeats ? <><LoadingSpinner size="sm" /> Generating…</> : <><FiGrid size={18} /> Generate</>}
                  </button>
                  {seats.length > 0 && (
                    <button type="button" className="btn-secondary" onClick={() => setShowGenerate(false)}>Cancel</button>
                  )}
                </div>
              </form>
            </div>
          )}

          {/* Seats Grid */}
          {selectedStadium && !seatsLoading && seats.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Seat Grid</h2>
                <button
                  className="btn-secondary text-sm flex items-center gap-1"
                  onClick={() => setShowGenerate(v => !v)}
                >
                  <FiGrid size={16} /> {showGenerate ? 'Hide Generate' : 'Generate More'}
                </button>
              </div>

              {/* Legend */}
              <div className="flex flex-wrap gap-3 mb-4 text-xs">
                <span className="flex items-center gap-1"><span className="w-4 h-4 rounded bg-cyan-500 inline-block" /> VIP available</span>
                <span className="flex items-center gap-1"><span className="w-4 h-4 rounded bg-green-500 inline-block" /> Regular available</span>
                <span className="flex items-center gap-1"><span className="w-4 h-4 rounded bg-red-500 inline-block" /> Booked</span>
                <span className="flex items-center gap-1"><span className="w-4 h-4 rounded bg-gray-400 inline-block" /> Reserved</span>
              </div>

              {/* Section Tabs */}
              <div className="flex gap-1 mb-4 flex-wrap">
                {SECTIONS.filter(s => seats.some(seat => seat.section === s)).map(s => (
                  <button
                    key={s}
                    onClick={() => { setActiveSection(s); setSelectedIds(new Set()); }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeSection === s
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    Section {s} ({seats.filter(seat => seat.section === s).length})
                  </button>
                ))}
              </div>

              {/* Select all toggle */}
              <div className="flex items-center gap-2 mb-3">
                <button onClick={toggleSelectAll} className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700">
                  {allSectionSelected ? <FiCheckSquare size={18} /> : <FiSquare size={18} />}
                  {allSectionSelected ? 'Deselect all' : 'Select all'} in Section {activeSection}
                </button>
                {selectedIds.size > 0 && (
                  <span className="text-sm text-gray-500 ml-2">{selectedIds.size} selected</span>
                )}
              </div>

              {/* Seat grid */}
              <div className="flex flex-wrap gap-2">
                {sectionSeats.map(seat => (
                  <button
                    key={seat.id}
                    title={`${seat.seat_number} · ${seat.seat_type} · ${seat.status}${seat.price ? ` · $${seat.price}` : ''}`}
                    onClick={() => {
                      if (selectedIds.size > 0) { toggleSelect(seat.id); }
                      else { openEdit(seat); }
                    }}
                    onContextMenu={e => { e.preventDefault(); toggleSelect(seat.id); }}
                    className={`w-12 h-12 rounded-lg text-xs font-semibold border-2 transition-all relative ${
                      seatColor(seat)
                    } ${
                      selectedIds.has(seat.id) ? 'ring-4 ring-yellow-400 ring-offset-1' : ''
                    }`}
                  >
                    {seat.seat_number.split('-').slice(-1)[0]}
                    {selectedIds.has(seat.id) && (
                      <span className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Bulk Actions */}
          {selectedIds.size > 0 && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-6 border border-yellow-200 dark:border-yellow-700">
              <h3 className="text-lg font-semibold text-yellow-800 dark:text-yellow-200 mb-3">
                Bulk Edit — {selectedIds.size} seats selected
              </h3>
              <form onSubmit={handleBulkUpdate} className="flex flex-wrap items-end gap-4">
                <div>
                  <label className="block text-sm font-medium text-yellow-700 dark:text-yellow-300 mb-1">Seat Type</label>
                  <select
                    value={bulkForm.seat_type}
                    onChange={e => setBulkForm(p => ({ ...p, seat_type: e.target.value }))}
                    className="input-field"
                  >
                    <option value="">— no change —</option>
                    <option value="VIP">VIP</option>
                    <option value="Regular">Regular</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-yellow-700 dark:text-yellow-300 mb-1">Price</label>
                  <input
                    type="number" min="0" step="0.01"
                    placeholder="— no change —"
                    value={bulkForm.price}
                    onChange={e => setBulkForm(p => ({ ...p, price: e.target.value }))}
                    className="input-field w-36"
                  />
                </div>
                <div className="flex gap-2">
                  <button type="submit" className="btn-primary flex items-center gap-2" disabled={bulkSaving}>
                    {bulkSaving ? <><LoadingSpinner size="sm" /> Saving…</> : 'Apply to selected'}
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setSelectedIds(new Set())}
                  >
                    Clear selection
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Edit Modal */}
          {editSeat && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md p-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                  Edit Seat — {editSeat.seat_number}
                </h3>
                <form onSubmit={handleSaveSeat} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Seat Type</label>
                    <select
                      value={editForm.seat_type}
                      onChange={e => setEditForm(p => ({ ...p, seat_type: e.target.value }))}
                      className="input-field"
                    >
                      <option value="VIP">VIP</option>
                      <option value="Regular">Regular</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price</label>
                    <input
                      type="number" min="0" step="0.01"
                      value={editForm.price}
                      onChange={e => setEditForm(p => ({ ...p, price: e.target.value }))}
                      className="input-field"
                      placeholder="Leave blank for no price"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                    <select
                      value={editForm.status}
                      onChange={e => setEditForm(p => ({ ...p, status: e.target.value }))}
                      className="input-field"
                    >
                      <option value="available">Available</option>
                      <option value="reserved">Reserved</option>
                      <option value="booked">Booked</option>
                    </select>
                  </div>
                  <div className="flex gap-3 justify-end pt-2">
                    <button type="button" className="btn-secondary" onClick={closeEdit}>Cancel</button>
                    <button type="submit" className="btn-primary flex items-center gap-2" disabled={saving}>
                      {saving ? <><LoadingSpinner size="sm" /> Saving…</> : <><FiEdit2 size={16} /> Save</>}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
};

export default SeatManagement;
