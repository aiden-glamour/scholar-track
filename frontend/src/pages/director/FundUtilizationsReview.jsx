import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useToast } from '../../contexts/ToastContext';
import { X, FileText, CheckCircle, ArrowLeft, Calendar } from 'lucide-react';

const FundUtilizationsReview = () => {
  const toast = useToast();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [pdfViewerOpen, setPdfViewerOpen] = useState(false);
  const [pdfBlob, setPdfBlob] = useState(null);
  const [currentReport, setCurrentReport] = useState(null);
  const [showActionModal, setShowActionModal] = useState(false);
  const [actionType, setActionType] = useState(null); // 'approve' | 'return'
  const [comment, setComment] = useState('');

  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const directorId = user?.id;

  const fetchReports = async () => {
    try {
      const res = await api.get('/fund-utilizations', { params: { role: 'director' } });
      setReports(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load reports');
    } finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
    // Poll every 30 seconds for updates
    const interval = setInterval(fetchReports, 30000);
    return () => clearInterval(interval);
  }, []);

  const openPdfViewer = async (report) => {
    try {
      const res = await api.get(`/fund-utilizations/${report.id}/download`, { responseType: 'blob' });
      const blob = res.data;
      const blobUrl = URL.createObjectURL(blob);
      setPdfBlob(blobUrl);
      setCurrentReport(report);
      setPdfViewerOpen(true);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load PDF');
    }
  };

  const closePdfViewer = () => {
    if (pdfBlob) {
      URL.revokeObjectURL(pdfBlob);
    }
    setPdfViewerOpen(false);
    setPdfBlob(null);
    setCurrentReport(null);
  };

  const openActionModal = (type, report) => {
    setActionType(type);
    setCurrentReport(report);
    setComment('');
    setShowActionModal(true);
  };

  const closeActionModal = () => {
    setShowActionModal(false);
    setActionType(null);
    setCurrentReport(null);
    setComment('');
  };

  const submitAction = async () => {
    if (!currentReport || !directorId) return;
    
    if (actionType === 'return' && (!comment || comment.trim() === '')) {
      toast.warning('Comment is required when returning a report');
      return;
    }
    
    setLoading(true);
    try {
      if (actionType === 'approve') {
        await api.post(`/fund-utilizations/${currentReport.id}/approve`, {
          director_id: directorId,
          comment: comment || undefined
        });
        toast.success('✓ Report approved successfully!');
      } else if (actionType === 'return') {
        await api.post(`/fund-utilizations/${currentReport.id}/return`, {
          director_id: directorId,
          comment: comment
        });
        toast.success('✓ Report returned to staff with feedback');
      }
      await fetchReports();
      closeActionModal();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || '✗ Action failed');
    } finally {
      setLoading(false);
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
      toast.success('✓ File downloaded successfully');
    } catch (err) {
      console.error(err);
      toast.error('✗ Download failed');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('en-US', {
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
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-emerald-800">Fund Utilization Reports - Director Approval</h2>
              <p className="text-gray-600 text-sm mt-1">Review and approve fund utilization reports forwarded by accounting</p>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <CheckCircle className="w-4 h-4" />
              <span>{reports.length} report{reports.length !== 1 ? 's' : ''} pending approval</span>
            </div>
          </div>

          {fetchLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div>
              <p className="text-gray-600">Loading reports...</p>
            </div>
          ) : reports.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-600 text-lg font-medium">No reports to review</p>
              <p className="text-gray-500 text-sm">Reports forwarded by accounting will appear here</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-emerald-100">
                    <th className="p-3 text-left font-semibold text-gray-700">Filename</th>
                    <th className="p-3 text-left font-semibold text-gray-700">Staff</th>
                    <th className="p-3 text-left font-semibold text-gray-700">Accounting</th>
                    <th className="p-3 text-left font-semibold text-gray-700">Sent to Director</th>
                    <th className="p-3 text-left font-semibold text-gray-700">Comments</th>
                    <th className="p-3 text-center font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((report) => (
                    <tr key={report.id} className="border-b border-gray-100 hover:bg-emerald-50 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <FileText className="w-5 h-5 text-emerald-600" />
                          <span className="font-medium text-gray-900">{report.filename}</span>
                        </div>
                      </td>
                      <td className="p-3 text-gray-600">Staff #{report.staff_id}</td>
                      <td className="p-3 text-gray-600">Acc #{report.accounting_id || 'N/A'}</td>
                      <td className="p-3 text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {formatDate(report.sent_to_director_at)}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="space-y-1 text-xs max-w-xs">
                          {report.staff_comment && (
                            <div className="text-blue-600">
                              <strong>Staff:</strong> <span className="truncate" title={report.staff_comment}>{report.staff_comment.substring(0, 30)}{report.staff_comment.length > 30 ? '...' : ''}</span>
                            </div>
                          )}
                          {report.accounting_comment && (
                            <div className="text-purple-600">
                              <strong>Accounting:</strong> <span className="truncate" title={report.accounting_comment}>{report.accounting_comment.substring(0, 30)}{report.accounting_comment.length > 30 ? '...' : ''}</span>
                            </div>
                          )}
                          {!report.staff_comment && !report.accounting_comment && (
                            <span className="text-gray-400">No comments</span>
                          )}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => openPdfViewer(report)}
                            className="px-3 py-1.5 bg-blue-50 text-blue-700 rounded hover:bg-blue-100 transition-colors text-sm font-medium"
                          >
                            View
                          </button>
                          <button
                            onClick={() => download(report)}
                            className="px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded hover:bg-emerald-100 transition-colors text-sm font-medium"
                          >
                            Download
                          </button>
                          <button
                            onClick={() => openActionModal('approve', report)}
                            className="px-3 py-1.5 bg-green-50 text-green-700 rounded hover:bg-green-100 transition-colors text-sm font-medium flex items-center gap-1"
                          >
                            <CheckCircle className="w-4 h-4" />
                            Approve
                          </button>
                          <button
                            onClick={() => openActionModal('return', report)}
                            className="px-3 py-1.5 bg-orange-50 text-orange-700 rounded hover:bg-orange-100 transition-colors text-sm font-medium flex items-center gap-1"
                          >
                            <ArrowLeft className="w-4 h-4" />
                            Return
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* PDF Viewer Modal */}
      {pdfViewerOpen && pdfBlob && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg w-[90vw] h-[95vh] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="text-lg font-semibold text-gray-800">{currentReport?.filename}</h3>
              <button
                onClick={closePdfViewer}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden" style={{ backgroundColor: 'rgba(0,0,0,0.02)' }}>
              <iframe
                src={pdfBlob}
                className="w-full h-full"
                title="PDF Viewer"
                onError={() => toast.error('Failed to load PDF')}
              />
            </div>
          </div>
        </div>
      )}

      {/* Action Modal */}
      {showActionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">
                {actionType === 'approve' ? 'Approve Report' : 'Return to Staff'}
              </h2>
              <button
                onClick={closeActionModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <p className="text-gray-600 mb-4">
              {actionType === 'approve' 
                ? 'You can add an optional comment before approving this report.'
                : 'Provide feedback explaining why this report is being returned to staff.'
              }
            </p>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={actionType === 'approve' ? 'Optional comment...' : 'Enter your comment here...'}
              rows="4"
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
            {actionType === 'return' && !comment.trim() && (
              <p className="text-red-500 text-sm mt-1">Comment is required for returns</p>
            )}
            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={closeActionModal}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={submitAction}
                disabled={loading || (actionType === 'return' && !comment.trim())}
                className={`px-4 py-2 ${
                  actionType === 'approve' 
                    ? 'bg-green-600 hover:bg-green-700' 
                    : 'bg-orange-600 hover:bg-orange-700'
                } text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors`}
              >
                {loading ? 'Processing...' : (actionType === 'approve' ? 'Approve Report' : 'Return to Staff')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FundUtilizationsReview;
