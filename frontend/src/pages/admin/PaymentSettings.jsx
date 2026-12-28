import React, { useState, useEffect, useRef } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import { FiCreditCard, FiSave, FiUpload, FiTrash2, FiPlus, FiImage } from 'react-icons/fi';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';
import api from '../../api/axios';

const BACKEND = import.meta.env.VITE_BACKEND_URL || (import.meta.env.DEV ? 'http://localhost:8000' : '');

const BANK_OPTIONS = [
  'ABA Bank', 'ACLEDA Bank', 'Bakong / KHQR', 'Wing Bank',
  'Canadia Bank', 'Cambodian Public Bank', 'Prince Bank',
  'TrueMoney', 'Pi Pay', 'Other',
];

const PaymentSettings = () => {
  const [saving, setSaving]       = useState(false);
  const [form, setForm]           = useState({
    bakong_merchant_name:  '',
    bakong_merchant_id:    '',
    bakong_account_number: '',
    bakong_bank_name:      '',
    bakong_qr_description: '',
    telegram_chat_id:      '',
  });
  const [previewString, setPreviewString] = useState('');
  const debounceRef = useRef(null);

  // ── Extra QR banks ──
  const [extraQRs, setExtraQRs]   = useState([]); // [{id, bank_name, account_name, account_number, image_url, is_active}]
  const [addingQR, setAddingQR]   = useState(false);
  const [newQR, setNewQR]         = useState({ bank_name: 'ABA Bank', account_name: '', account_number: '', image: null, preview: null });
  const fileInputRef              = useRef(null);

  useEffect(() => { fetchSettings(); fetchExtraQRs(); }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(buildPreview, 500);
    return () => clearTimeout(debounceRef.current);
  }, [form.bakong_account_number, form.bakong_merchant_name, form.bakong_merchant_id]);

  const buildPreview = () => {
    const { bakong_account_number, bakong_merchant_name, bakong_merchant_id } = form;
    if (!bakong_account_number || !bakong_merchant_name) { setPreviewString(''); return; }
    setPreviewString(`00020101021229${bakong_account_number}52047922530845405${bakong_merchant_id}5802KH59${bakong_merchant_name}6304ABCD`);
  };

  const fetchSettings = async () => {
    try {
      const res = await api.get('/admin/payment-settings');
      setForm(prev => ({ ...prev, ...(res.data?.data || res.data || {}) }));
    } catch (_) {}
  };

  const fetchExtraQRs = async () => {
    try {
      const res = await api.get('/admin/extra-qr-codes');
      setExtraQRs(res.data?.data || []);
    } catch (_) {
      // Table may not exist yet — ignore
      setExtraQRs([]);
    }
  };

  const handleChange = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.post('/admin/payment-settings', form);
      toast.success('Payment settings saved!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  // ── New QR handlers ──
  const handleQRImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error('Image must be under 2MB'); return; }
    setNewQR(prev => ({ ...prev, image: file, preview: URL.createObjectURL(file) }));
  };

  const handleAddQR = async () => {
    if (!newQR.bank_name || !newQR.account_name) { toast.error('Bank name and account name are required'); return; }
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('bank_name',      newQR.bank_name);
      fd.append('account_name',   newQR.account_name);
      fd.append('account_number', newQR.account_number);
      if (newQR.image) fd.append('qr_image', newQR.image);
      const res = await api.post('/admin/extra-qr-codes', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setExtraQRs(prev => [...prev, res.data?.data]);
      setNewQR({ bank_name: 'ABA Bank', account_name: '', account_number: '', image: null, preview: null });
      setAddingQR(false);
      toast.success('QR code added!');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to add QR');
    } finally { setSaving(false); }
  };

  const handleDeleteQR = async (id) => {
    if (!confirm('Delete this QR code?')) return;
    try {
      await api.delete(`/admin/extra-qr-codes/${id}`);
      setExtraQRs(prev => prev.filter(q => q.id !== id));
      toast.success('Deleted');
    } catch (_) { toast.error('Failed to delete'); }
  };

  const handleToggleQR = async (id, current) => {
    try {
      await api.put(`/admin/extra-qr-codes/${id}/toggle`);
      setExtraQRs(prev => prev.map(q => q.id === id ? { ...q, is_active: !current } : q));
    } catch (_) { toast.error('Failed to update'); }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
              <FiCreditCard className="text-blue-600" /> Payment Settings
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Configure KHQR, bank QR codes and Telegram alerts</p>
          </div>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
            {saving ? <><LoadingSpinner size="sm"/>Saving…</> : <><FiSave size={18}/>Save Changes</>}
          </button>
        </div>

        {/* ── SECTION 1: Bakong / KHQR ── */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-5">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg flex items-center justify-center text-sm" style={{ background: '#0d7a5520' }}>🏦</span>
              Bakong / KHQR Merchant Details
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {[
                { label: 'Merchant Name',   field: 'bakong_merchant_name',  placeholder: 'EasyTicket' },
                { label: 'Merchant ID',     field: 'bakong_merchant_id',    placeholder: 'MERCHANT001' },
                { label: 'Account Number',  field: 'bakong_account_number', placeholder: 'yourname@aclb', hint: 'Format: yourname@bankcode' },
                { label: 'Bank Name',       field: 'bakong_bank_name',      placeholder: 'ABA Bank' },
              ].map(({ label, field, placeholder, hint }) => (
                <div key={field}>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">{label}</label>
                  <input type="text" value={form[field]} onChange={handleChange(field)}
                    className="input-field" placeholder={placeholder}/>
                  {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
                </div>
              ))}
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">QR Description</label>
                <input type="text" value={form.bakong_qr_description} onChange={handleChange('bakong_qr_description')}
                  className="input-field" placeholder="EasyTicket Payment"/>
              </div>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 pt-5">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                <span className="text-lg">📱</span> Telegram Alerts
              </h2>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Telegram Chat ID</label>
                <input type="text" value={form.telegram_chat_id} onChange={handleChange('telegram_chat_id')}
                  className="input-field" placeholder="5757680229"/>
                <p className="text-xs text-gray-400 mt-1">Get from @userinfobot on Telegram</p>
              </div>
            </div>
          </div>

          {/* Live QR Preview */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 sticky top-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1">KHQR Preview</h2>
            <p className="text-xs text-gray-400 mb-4">Auto-updates as you type</p>
            <div className="flex flex-col items-center justify-center min-h-[220px]">
              {previewString ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="p-3 bg-white rounded-2xl shadow-sm border">
                    <QRCodeSVG value={previewString} size={180}/>
                  </div>
                  <p className="text-xs text-gray-400 text-center font-semibold">{form.bakong_merchant_name}</p>
                  <p className="text-xs text-gray-400 text-center">{form.bakong_account_number}</p>
                  <p className="text-xs text-orange-500">Preview only — not scannable</p>
                </div>
              ) : (
                <div className="text-center text-gray-400 text-sm">
                  <FiImage size={40} className="mx-auto mb-3 opacity-30"/>
                  Fill in Merchant Name + Account Number to preview
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── SECTION 2: Extra Bank QR Codes ── */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <span className="text-lg">🏧</span> Other Bank QR Codes
              </h2>
              <p className="text-sm text-gray-500 mt-0.5">Upload static QR code images from ABA, Wing, ACLEDA or any other bank</p>
            </div>
            <button onClick={() => setAddingQR(true)}
              className="btn-primary flex items-center gap-2">
              <FiPlus size={16}/> Add Bank QR
            </button>
          </div>

          {/* Add new QR form */}
          {addingQR && (
            <div className="mb-6 p-5 rounded-2xl border-2 border-dashed border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/20 space-y-4">
              <h3 className="font-bold text-gray-900 dark:text-white">Add New Bank QR Code</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Bank Name *</label>
                  <select value={newQR.bank_name} onChange={e => setNewQR(p => ({ ...p, bank_name: e.target.value }))} className="input-field">
                    {BANK_OPTIONS.map(b => <option key={b}>{b}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Account Name *</label>
                  <input type="text" value={newQR.account_name}
                    onChange={e => setNewQR(p => ({ ...p, account_name: e.target.value }))}
                    className="input-field" placeholder="e.g. Lorn Bonny"/>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">Account Number</label>
                  <input type="text" value={newQR.account_number}
                    onChange={e => setNewQR(p => ({ ...p, account_number: e.target.value }))}
                    className="input-field" placeholder="e.g. 012 345 678"/>
                </div>
              </div>

              {/* QR Image upload */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">QR Code Image</label>
                <div className="flex items-start gap-4">
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="w-32 h-32 rounded-2xl border-2 border-dashed border-gray-300 dark:border-gray-600 flex flex-col items-center justify-center cursor-pointer hover:border-emerald-500 transition-colors"
                    style={{ background: newQR.preview ? 'transparent' : '#f9fafb' }}>
                    {newQR.preview
                      ? <img src={newQR.preview} alt="QR" className="w-full h-full object-contain rounded-2xl"/>
                      : <><FiUpload size={24} className="text-gray-400 mb-2"/><p className="text-xs text-gray-400 text-center">Click to upload<br/>PNG/JPG, max 2MB</p></>
                    }
                  </div>
                  <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleQRImageChange}/>
                  <div className="flex-1 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                    <p className="font-semibold text-gray-700 dark:text-gray-300 mb-1">How to get your QR image:</p>
                    <ol className="list-decimal list-inside space-y-1 text-xs">
                      <li>Open your ABA / Wing / ACLEDA app</li>
                      <li>Go to Receive Money / My QR Code</li>
                      <li>Screenshot or download the QR image</li>
                      <li>Upload it here</li>
                    </ol>
                    <p className="mt-2 text-xs text-orange-500">⚠️ Make sure QR is from your merchant/receive account</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button onClick={handleAddQR} disabled={saving}
                  className="btn-primary flex items-center gap-2">
                  {saving ? <LoadingSpinner size="sm"/> : <FiSave size={16}/>} Save QR Code
                </button>
                <button onClick={() => { setAddingQR(false); setNewQR({ bank_name: 'ABA Bank', account_name: '', account_number: '', image: null, preview: null }); }}
                  className="btn-secondary">Cancel</button>
              </div>
            </div>
          )}

          {/* Existing QR codes */}
          {extraQRs.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <FiImage size={40} className="mx-auto mb-3 opacity-30"/>
              <p className="font-semibold">No bank QR codes added yet</p>
              <p className="text-sm mt-1">Click "Add Bank QR" to upload QR codes from ABA, Wing, ACLEDA etc.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {extraQRs.map(qr => (
                <div key={qr.id}
                  className="relative rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden group"
                  style={{ opacity: qr.is_active ? 1 : 0.5 }}>
                  {/* QR Image */}
                  <div className="bg-white flex items-center justify-center p-4 h-44">
                    {qr.image_url
                      ? <img src={`${BACKEND}${qr.image_url}`} alt={qr.bank_name} className="max-h-full max-w-full object-contain"/>
                      : <div className="text-center text-gray-300"><FiImage size={40}/><p className="text-xs mt-1">No image</p></div>
                    }
                  </div>
                  {/* Info */}
                  <div className="p-3 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800">
                    <p className="font-black text-gray-900 dark:text-white text-sm">{qr.bank_name}</p>
                    <p className="text-xs text-gray-500">{qr.account_name}</p>
                    {qr.account_number && <p className="text-xs text-gray-400">{qr.account_number}</p>}
                  </div>
                  {/* Actions overlay */}
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleToggleQR(qr.id, qr.is_active)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold"
                      style={{ background: qr.is_active ? '#10b98120' : '#6b728020', color: qr.is_active ? '#10b981' : '#6b7280' }}
                      title={qr.is_active ? 'Disable' : 'Enable'}>
                      {qr.is_active ? '✓' : '○'}
                    </button>
                    <button onClick={() => handleDeleteQR(qr.id)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center"
                      style={{ background: '#ef444420', color: '#ef4444' }}
                      title="Delete">
                      <FiTrash2 size={12}/>
                    </button>
                  </div>
                  {/* Disabled badge */}
                  {!qr.is_active && (
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-bold bg-gray-200 text-gray-500">
                      Hidden
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </AdminLayout>
  );
};

export default PaymentSettings;
