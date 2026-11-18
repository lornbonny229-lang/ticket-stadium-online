import React, { useState, useEffect, useRef } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import { FiCreditCard, FiSave } from 'react-icons/fi';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';
import api from '../../api/axios';

const PaymentSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    bakong_merchant_name: '',
    bakong_merchant_id: '',
    bakong_account_number: '',
    bakong_bank_name: '',
    bakong_qr_description: '',
    telegram_chat_id: '',
  });

  const [previewString, setPreviewString] = useState('');
  const debounceRef = useRef(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  // Debounced preview update
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      buildPreview();
    }, 500);
    return () => clearTimeout(debounceRef.current);
  }, [form.bakong_account_number, form.bakong_merchant_name, form.bakong_merchant_id]);

  const buildPreview = () => {
    const { bakong_account_number, bakong_merchant_name, bakong_merchant_id } = form;
    if (!bakong_account_number || !bakong_merchant_name || !bakong_merchant_id) {
      setPreviewString('');
      return;
    }
    // Preview-only approximation of a KHQR string
    const str =
      '00020101021229' +
      bakong_account_number +
      '52047922' +
      '53084' +
      '0540510.00' +
      '5802KH59' +
      bakong_merchant_name +
      '6304ABCD';
    setPreviewString(str);
  };

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/payment-settings');
      const data = response.data?.data || response.data || {};
      setForm(prev => ({ ...prev, ...data }));
    } catch (err) {
      // Settings may not exist yet — start with empty form
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.post('/admin/payment-settings', form);
      toast.success('Payment settings saved!');
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to save settings';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex justify-center items-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-3">
              <FiCreditCard className="text-blue-600" />
              Payment Settings
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Configure Bakong/KHQR merchant details and Telegram alerts
            </p>
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="btn-primary flex items-center gap-2"
          >
            {saving ? (
              <>
                <LoadingSpinner size="sm" />
                Saving...
              </>
            ) : (
              <>
                <FiSave size={18} />
                Save Changes
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Form */}
          <div className="xl:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 space-y-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Bakong / KHQR Merchant Details
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Merchant Name
                  </label>
                  <input
                    type="text"
                    value={form.bakong_merchant_name}
                    onChange={handleChange('bakong_merchant_name')}
                    className="input-field"
                    placeholder="e.g. EasyTicket"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Merchant ID
                  </label>
                  <input
                    type="text"
                    value={form.bakong_merchant_id}
                    onChange={handleChange('bakong_merchant_id')}
                    className="input-field"
                    placeholder="e.g. 001234567890"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Account Number
                  </label>
                  <input
                    type="text"
                    value={form.bakong_account_number}
                    onChange={handleChange('bakong_account_number')}
                    className="input-field"
                    placeholder="e.g. yourname@aclb"
                  />
                  <p className="text-xs text-gray-500 mt-1">Format: yourname@aclb</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Bank Name
                  </label>
                  <input
                    type="text"
                    value={form.bakong_bank_name}
                    onChange={handleChange('bakong_bank_name')}
                    className="input-field"
                    placeholder="e.g. ACLEDA Bank"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    QR Description
                  </label>
                  <input
                    type="text"
                    value={form.bakong_qr_description}
                    onChange={handleChange('bakong_qr_description')}
                    className="input-field"
                    placeholder="e.g. EasyTicket Payment"
                  />
                </div>
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  Telegram Alerts
                </h2>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Telegram Chat ID
                  </label>
                  <input
                    type="text"
                    value={form.telegram_chat_id}
                    onChange={handleChange('telegram_chat_id')}
                    className="input-field"
                    placeholder="e.g. 123456789"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Numeric ID from Telegram @userinfobot
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Live QR Preview */}
          <div className="xl:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 sticky top-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                QR Preview
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                Preview updates automatically as you fill in merchant details. This is an approximation for display only.
              </p>
              <div className="flex flex-col items-center justify-center min-h-[220px]">
                {previewString ? (
                  <div className="flex flex-col items-center gap-3">
                    <QRCodeSVG value={previewString} size={200} />
                    <p className="text-xs text-gray-500 text-center">Preview only — not a valid payment QR</p>
                  </div>
                ) : (
                  <div className="text-center text-gray-400 dark:text-gray-500 text-sm px-4">
                    Fill in Merchant Name, Merchant ID, and Account Number to see a preview.
                    <br /><br />
                    Save settings then view a real booking to generate a valid QR.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default PaymentSettings;
