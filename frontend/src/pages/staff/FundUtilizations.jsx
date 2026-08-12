import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import Annex6FundUtilizationEditor from '../../components/forms/Annex6FundUtilizationEditor';
import { useToast } from '../../contexts/ToastContext';
import { X, FileText, Send, Download, Calendar, CheckCircle } from 'lucide-react';

const FundUtilizations = () => {
  const toast = useToast();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showPDFEditor, setShowPDFEditor] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [selectedReportId, setSelectedReportId] = useState(null);
  const [comment, setComment] = useState('');

  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const staffId = user?.id;

  const fetchReports = async () => {
    if (!staffId) return;
    try {
      const res = await api.get(`/fund-utilizations`, { params: { staff_id: staffId } });
      setReports(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to fetch reports');
    }
  };

  useEffect(() => {
    fetchReports();
    // Poll every 30 seconds for updates
    const interval = setInterval(fetchReports, 30000);
    return () => clearInterval(interval);
  }, [staffId]);

  const handleNewReport = () => {
    setShowPDFEditor(true);
    toast.success('Opening Fund Utilization Report form...');
  };

  const handleSavePDFReport = async (pdfBlob, formData) => {
    if (!staffId) {
      toast.error('User not authenticated. Please log in.');
      return;
    }
    setLoading(true);
    try {
      const filename = `fund-utilization-${Date.now()}.pdf`;
      const file = new File([pdfBlob], filename, { type: 'application/pdf' });
      
      const fd = new FormData();
      fd.append('file', file);
      fd.append('staff_id', staffId);
      
      const response = await api.post('/fund-utilizations', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      console.log('Save response:', response.data);
      setShowPDFEditor(false);
      await fetchReports();
      toast.success('Fund Utilization Report saved successfully!');
    } catch (err) {
      console.error('Save error:', err);
      const errorMsg = err.response?.data?.message || err.response?.data?.error || 'Failed to save report';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const openSendModal = (id) => {
    setSelectedReportId(id);
    setComment('');
    setShowSendModal(true);
  };

  const sendToAccounting = async () => {
    if (!comment.trim()) {
      toast.error('Please provide a comment');
      return;
    }
    try {
      await api.post(`/fund-utilizations/${selectedReportId}/send-to-accounting`, {
        staff_id: staffId,
        comment: comment
      });
      await fetchReports();
      setShowSendModal(false);
      setComment('');
      toast.success('Report sent to accounting successfully');
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to send to accounting');
    }
  };

  const download = async (report) => {
    try {
      const res = await api.get(`/fund-utilizations/${report.id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', report.filename || 'fund-utilization.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Download started');
    } catch (err) {
      console.error(err);
      toast.error('Download failed');
    }
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      'Pending': 'bg-yellow-100 text-yellow-800',
      'Under Accounting Review': 'bg-blue-100 text-blue-800',
      'Under Director Review': 'bg-purple-100 text-purple-800',
      'Completed': 'bg-green-100 text-green-800',
      'Returned to Staff': 'bg-red-100 text-red-800'
    };
    const shortStatus = {
      'Under Accounting Review': 'Accounting',
      'Under Director Review': 'Director',
      'Returned to Staff': 'Returned'
    };
    return (
      <span className={`px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-semibold whitespace-nowrap ${statusColors[status] || 'bg-gray-100 text-gray-800'}`}>
        <span className="hidden sm:inline">{status}</span>
        <span className="sm:hidden">{shortStatus[status] || status}</span>
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen p-6" style={{ background: 'linear-gradient(to bottom right, rgb(236, 253, 245), white, rgb(240, 253, 250))' }}>
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Fund Utilization Reports</h1>
              <p className="text-gray-600">Create and track fund utilization reports for TDP grants</p>
              <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                <CheckCircle className="w-4 h-4" />
                <span>{reports.length} report{reports.length !== 1 ? 's' : ''} total</span>
              </div>
            </div>
            <button
              onClick={handleNewReport}
              className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
            >
              <FileText className="w-5 h-5" />
              New Report
            </button>
          </div>
        </div>

        {/* Reports List */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="bg-emerald-700 text-white">
                  <th className="px-3 sm:px-6 py-3 sm:py-4 text-left font-semibold text-sm sm:text-base">Filename</th>
                  <th className="px-3 sm:px-6 py-3 sm:py-4 text-center font-semibold text-sm sm:text-base">Status</th>
                  <th className="hidden md:table-cell px-3 sm:px-6 py-3 sm:py-4 text-center font-semibold text-sm sm:text-base">Sent to Accounting</th>
                  <th className="hidden lg:table-cell px-3 sm:px-6 py-3 sm:py-4 text-center font-semibold text-sm sm:text-base">Sent to Director</th>
                  <th className="hidden lg:table-cell px-3 sm:px-6 py-3 sm:py-4 text-center font-semibold text-sm sm:text-base">Reviewed</th>
                  <th className="hidden md:table-cell px-3 sm:px-6 py-3 sm:py-4 text-center font-semibold text-sm sm:text-base">Comments</th>
                  <th className="px-3 sm:px-6 py-3 sm:py-4 text-center font-semibold text-sm sm:text-base">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                      <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                      <p className="text-lg font-medium">No reports yet</p>
                      <p className="text-sm">Click "New Report" to create your first fund utilization report</p>
                    </td>
                  </tr>
                ) : (
                  reports.map((report, index) => (
                    <tr key={report.id} className={`border-b hover:bg-emerald-50 transition-colors ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                    }`}>
                      <td className="px-3 sm:px-6 py-3 sm:py-4">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 shrink-0" />
                          <span className="font-medium text-gray-700 text-xs sm:text-sm truncate max-w-[120px] sm:max-w-none">{report.filename}</span>
                        </div>
                      </td>
                      <td className="px-3 sm:px-6 py-3 sm:py-4 text-center">
                        {getStatusBadge(report.status)}
                      </td>
                      <td className="hidden md:table-cell px-3 sm:px-6 py-3 sm:py-4 text-center text-xs sm:text-sm text-gray-600">
                        <div className="flex items-center justify-center gap-1">
                          <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
                          <span className="hidden lg:inline">{formatDate(report.sent_to_accounting_at)}</span>
                          <span className="lg:hidden">{formatDate(report.sent_to_accounting_at).split(',')[0]}</span>
                        </div>
                      </td>
                      <td className="hidden lg:table-cell px-3 sm:px-6 py-3 sm:py-4 text-center text-xs sm:text-sm text-gray-600">
                        <div className="flex items-center justify-center gap-1">
                          <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
                          {formatDate(report.sent_to_director_at)}
                        </div>
                      </td>
                      <td className="hidden lg:table-cell px-3 sm:px-6 py-3 sm:py-4 text-center text-xs sm:text-sm text-gray-600">
                        <div className="flex items-center justify-center gap-1">
                          <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
                          {formatDate(report.reviewed_at)}
                        </div>
                      </td>
                      <td className="hidden md:table-cell px-3 sm:px-6 py-3 sm:py-4 text-center">
                        <div className="space-y-1 text-xs">
                          {report.accounting_comment && (
                            <div className="text-blue-600 truncate max-w-[150px] mx-auto" title={report.accounting_comment}>
                              <strong>Acct:</strong> {report.accounting_comment.substring(0, 20)}{report.accounting_comment.length > 20 ? '...' : ''}
                            </div>
                          )}
                          {report.director_comment && (
                            <div className="text-purple-600 truncate max-w-[150px] mx-auto" title={report.director_comment}>
                              <strong>Dir:</strong> {report.director_comment.substring(0, 20)}{report.director_comment.length > 20 ? '...' : ''}
                            </div>
                          )}
                          {!report.accounting_comment && !report.director_comment && (
                            <span className="text-gray-400">None</span>
                          )}
                        </div>
                      </td>
                      <td className="px-3 sm:px-6 py-3 sm:py-4">
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-1 sm:gap-2">
                          <button
                            onClick={() => download(report)}
                            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors flex items-center justify-center"
                            title="Download"
                          >
                            <Download className="w-4 h-4 sm:w-5 sm:h-5" />
                          </button>
                          {report.status === 'Pending' && (
                            <button
                              onClick={() => openSendModal(report.id)}
                              className="flex items-center justify-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors text-xs sm:text-sm font-medium whitespace-nowrap"
                              title="Send to Accounting"
                            >
                              <Send className="w-3 h-3 sm:w-4 sm:h-4" />
                              <span>Send</span>
                            </button>
                          )}
                          {report.status === 'Returned to Staff' && (
                            <button
                              onClick={() => openSendModal(report.id)}
                              className="flex items-center justify-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors text-xs sm:text-sm font-medium whitespace-nowrap"
                              title="Resubmit to Accounting"
                            >
                              <Send className="w-3 h-3 sm:w-4 sm:h-4" />
                              <span>Resubmit</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* PDF Editor Modal */}
      {showPDFEditor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2 sm:p-4">
          <div className="bg-white rounded-lg w-full h-full max-w-7xl max-h-[98vh] sm:max-h-[95vh] flex flex-col">
            <Annex6FundUtilizationEditor
              onSave={handleSavePDFReport}
              onCancel={() => setShowPDFEditor(false)}
            />
          </div>
        </div>
      )}

      {/* Send to Accounting Modal */}
      {showSendModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-4 sm:p-6 max-w-md w-full shadow-xl mx-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">Send to Accounting</h2>
              <button
                onClick={() => setShowSendModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <p className="text-gray-600 mb-4">
              Add a comment before sending this report to the accounting office.
            </p>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Enter your comment here..."
              rows="4"
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => setShowSendModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={sendToAccounting}
                disabled={!comment.trim()}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Send to Accounting
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 shadow-xl">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
            <p className="text-gray-700 font-medium">Saving report...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default FundUtilizations;
