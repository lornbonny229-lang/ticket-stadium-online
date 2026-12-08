import React, { useState, useEffect } from 'react';
import { FiBarChart2, FiDownload } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import AdminLayout from '../../layouts/AdminLayout';
import ProtectedRoute from '../../layouts/ProtectedRoute';
import LoadingSpinner from '../../components/shared/LoadingSpinner';
import Alert from '../../components/shared/Alert';
import { getReports } from '../../services/adminService';

const today = new Date().toISOString().split('T')[0];
const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

const Reports = () => {
  const [reportType, setReportType] = useState('daily');
  const [fromDate, setFromDate] = useState(thirtyDaysAgo);
  const [toDate, setToDate] = useState(today);
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Auto-load report on mount
  useEffect(() => {
    const loadInitial = async () => {
      setLoading(true);
      setError(null);
      const { data, error: err } = await getReports('daily', { from: thirtyDaysAgo, to: today });
      setLoading(false);
      if (err) { setError(err); setReportData(null); }
      else { setReportData(data?.data || data); }
    };
    loadInitial();
  }, []);

  const fetchReport = async (type, from, to) => {
    setLoading(true);
    setError(null);
    const { data, error: err } = await getReports(type, { from, to });
    setLoading(false);
    if (err) { setError(err); setReportData(null); }
    else { setReportData(data?.data || data); }  // unwrap { success, data: { data, summary } }
  };

  const handleGenerateReport = async () => {
    if (!fromDate || !toDate) { toast.error('Please select both from and to dates'); return; }
    if (new Date(fromDate) > new Date(toDate)) { toast.error('From date must be before to date'); return; }
    await fetchReport(reportType, fromDate, toDate);
    toast.success('Report generated successfully');
  };

  const handleExportPDF = () => {
    if (!reportData) {
      toast.error('No report data to export');
      return;
    }

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    // Title
    doc.setFontSize(20);
    doc.text('EasyTicket – Online Ticket Booking System', pageWidth / 2, 20, { align: 'center' });

    // Report Info
    doc.setFontSize(12);
    doc.text(`Report Type: ${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Revenue`, 20, 35);
    doc.text(`Period: ${fromDate} to ${toDate}`, 20, 42);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 20, 49);

    // Prepare table data based on report type
    let tableData = [];
    let headers = [];

    if (reportType === 'daily' || reportType === 'monthly') {
      headers = [['Date/Month', 'Revenue', 'Bookings']];
      tableData = (reportData.data || []).map(item => [
        item.date || item.month || '',
        `$${item.revenue || 0}`,
        item.bookings || 0
      ]);
    } else if (reportType === 'event') {
      headers = [['Event Name', 'Total Bookings', 'Total Revenue']];
      tableData = (reportData.data || []).map(item => [
        item.event_name || '',
        item.total_bookings || 0,
        `$${item.total_revenue || 0}`
      ]);
    }

    // Add table
    let finalY = 100;
    autoTable(doc, {
      startY: 60,
      head: headers,
      body: tableData,
      theme: 'grid',
      headStyles: {
        fillColor: [59, 130, 246],
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      },
      styles: {
        fontSize: 10,
        cellPadding: 5
      },
      didDrawPage: (d) => { finalY = d.cursor.y; }
    });

    // Summary
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    
    if (reportData.summary) {
      doc.text('Summary', 20, finalY + 15);
      doc.setFontSize(12);
      doc.setFont(undefined, 'normal');
      doc.text(`Total Revenue: $${reportData.summary.total_revenue || 0}`, 20, finalY + 25);
      doc.text(`Total Bookings: ${reportData.summary.total_bookings || 0}`, 20, finalY + 32);
    }

    // Save
    const fileName = `${reportType}_report_${fromDate}_to_${toDate}.pdf`;
    doc.save(fileName);
    toast.success('PDF exported successfully');
  };

  const getChartData = () => {
    if (!reportData || !reportData.data) return [];

    if (reportType === 'daily' || reportType === 'monthly') {
      return reportData.data.map(item => ({
        name: item.date || item.month,
        revenue: item.revenue || 0,
        bookings: item.bookings || 0
      }));
    } else if (reportType === 'event') {
      return reportData.data.map(item => ({
        name: item.event_name?.substring(0, 20) || 'Unknown',
        bookings: item.total_bookings || 0,
        revenue: item.total_revenue || 0
      }));
    }

    return [];
  };

  const renderTable = () => {
    if (!reportData || !reportData.data || reportData.data.length === 0) {
      return null;
    }

    if (reportType === 'daily' || reportType === 'monthly') {
      return (
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                {reportType === 'daily' ? 'Date' : 'Month'}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Revenue
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Bookings
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {reportData.data.map((item, index) => (
              <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                  {item.date || item.month}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 dark:text-gray-100">
                  ${item.revenue || 0}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                  {item.bookings || 0}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    } else if (reportType === 'event') {
      return (
        <table className="w-full">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Event Name
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Total Bookings
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                Total Revenue
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {reportData.data.map((item, index) => (
              <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">
                  {item.event_name}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                  {item.total_bookings || 0}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900 dark:text-gray-100">
                  ${item.total_revenue || 0}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    }

    return null;
  };

  return (
    <ProtectedRoute adminOnly={true}>
      <AdminLayout>
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Reports & Analytics</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Generate revenue and performance reports</p>
          </div>

          {error && (
            <Alert type="error" message={error} onClose={() => setError(null)} />
          )}

          {/* Report Configuration */}
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Report Configuration
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Report Type */}
              <div>
                <label htmlFor="reportType" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Report Type
                </label>
                <select
                  id="reportType"
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="input-field"
                >
                  <option value="daily">Daily Revenue</option>
                  <option value="monthly">Monthly Revenue</option>
                  <option value="event">Event Performance</option>
                </select>
              </div>

              {/* From Date */}
              <div>
                <label htmlFor="fromDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  From Date
                </label>
                <input
                  type="date"
                  id="fromDate"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="input-field"
                />
              </div>

              {/* To Date */}
              <div>
                <label htmlFor="toDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  To Date
                </label>
                <input
                  type="date"
                  id="toDate"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="input-field"
                />
              </div>

              {/* Generate Button */}
              <div className="flex items-end">
                <button
                  onClick={handleGenerateReport}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <LoadingSpinner size="sm" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <FiBarChart2 size={20} />
                      Generate Report
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Report Results */}
          {reportData && (
            <>
              {/* Summary Cards */}
              {reportData.summary && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Revenue</p>
                    <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                      ${reportData.summary.total_revenue || 0}
                    </p>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total Bookings</p>
                    <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                      {reportData.summary.total_bookings || 0}
                    </p>
                  </div>
                  <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Average per Booking</p>
                    <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                      ${reportData.summary.total_bookings > 0 
                        ? (reportData.summary.total_revenue / reportData.summary.total_bookings).toFixed(2)
                        : 0}
                    </p>
                  </div>
                </div>
              )}

              {/* Chart */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                    Visual Report
                  </h2>
                  <button
                    onClick={handleExportPDF}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <FiDownload size={18} />
                    Export PDF
                  </button>
                </div>
                
                {getChartData().length > 0 ? (
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={getChartData()}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis dataKey="name" stroke="#9CA3AF" />
                      <YAxis stroke="#9CA3AF" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1F2937',
                          border: '1px solid #374151',
                          borderRadius: '8px',
                          color: '#F3F4F6'
                        }}
                      />
                      <Legend />
                      {reportType === 'event' ? (
                        <>
                          <Bar dataKey="bookings" fill="#3B82F6" radius={[8, 8, 0, 0]} name="Bookings" />
                          <Bar dataKey="revenue" fill="#10B981" radius={[8, 8, 0, 0]} name="Revenue ($)" />
                        </>
                      ) : (
                        <>
                          <Bar dataKey="revenue" fill="#3B82F6" radius={[8, 8, 0, 0]} name="Revenue ($)" />
                          <Bar dataKey="bookings" fill="#10B981" radius={[8, 8, 0, 0]} name="Bookings" />
                        </>
                      )}
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[400px] text-gray-500 dark:text-gray-400">
                    No data available for the selected period
                  </div>
                )}
              </div>

              {/* Data Table */}
              <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                    Detailed Data
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  {renderTable()}
                </div>
              </div>
            </>
          )}

          {!reportData && !loading && (
            <div className="bg-white dark:bg-gray-800 rounded-xl p-12 border border-gray-200 dark:border-gray-700 text-center">
              <FiBarChart2 className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-500 dark:text-gray-400">
                Select a report type and date range, then click "Generate Report" to view analytics
              </p>
            </div>
          )}
        </div>
      </AdminLayout>
    </ProtectedRoute>
  );
};

export default Reports;
