import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import Modal from '../../components/common/Modal';
import EditableExcelModal from '../../components/common/EditableExcelModal';
import { useToast } from '../../contexts/ToastContext';
import { X } from 'lucide-react';

const CertificationsReview = () => {
  const toast = useToast();
  const [certifications, setCertifications] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState(null); // 'approve' | 'return'
  const [selectedCert, setSelectedCert] = useState(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewExportLogId, setPreviewExportLogId] = useState(null);
  const [pdfViewerOpen, setPdfViewerOpen] = useState(false);
  const [pdfBlob, setPdfBlob] = useState(null);
  const [currentCertForApproval, setCurrentCertForApproval] = useState(null);

  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const directorId = user?.id;

  const fetchCertifications = async () => {
    try {
      const res = await api.get('/certifications', { params: { role: 'director' } });
      setCertifications(res.data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load certifications');
    } finally {
      setFetchLoading(false);
    }
  };

  useEffect(() => {
    fetchCertifications();
    // Poll every 30 seconds for updates
    const interval = setInterval(fetchCertifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const openPreview = async (cert) => {
    if (!cert.export_log_id) {
      toast.warning('No preview available for this file');
      return;
    }
    
    try {
      const res = await api.get(`/certifications/${cert.id}/download`, { responseType: 'blob' });
      const blob = res.data; // res.data is already a Blob
      const isPDF = blob.type === 'application/pdf' || cert.filename?.toLowerCase().endsWith('.pdf');
      
      if (isPDF) {
        // Create blob URL immediately
        const blobUrl = URL.createObjectURL(blob);
        setPdfBlob(blobUrl);
        setCurrentCertForApproval(cert);
        setPdfViewerOpen(true);
      } else {
        setPreviewExportLogId(cert.export_log_id);
        setPreviewOpen(true);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load file');
    }
  };

  const closePreview = () => {
    setPreviewOpen(false);
    setPreviewExportLogId(null);
  };

  const closePdfViewer = () => {
    // Clean up blob URL
    if (pdfBlob) {
      URL.revokeObjectURL(pdfBlob);
    }
    setPdfViewerOpen(false);
    setPdfBlob(null);
    setCurrentCertForApproval(null);
  };

  const openModal = (action, cert) => {
    setModalAction(action);
    setSelectedCert(cert);
    setComment('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedCert(null);
    setComment('');
    setModalAction(null);
  };

  const submitAction = async () => {
    if (!selectedCert || !directorId) return;
    
    if (modalAction === 'return' && (!comment || comment.trim() === '')) {
      toast.warning('Comment is required when returning a certification');
      return;
    }
    
    setLoading(true);
    try {
      if (modalAction === 'approve') {
        await api.post(`/certifications/${selectedCert.id}/approve`, {
          director_id: directorId,
          comment
        });
        toast.success('✓ Certification approved successfully!');
      } else if (modalAction === 'return') {
        await api.post(`/certifications/${selectedCert.id}/return`, {
          director_id: directorId,
          comment
        });
        toast.success('✓ Certification returned to staff with feedback');
      }
      await fetchCertifications();
      closeModal();
    } catch (err) {
      console.error(err);
      toast.error('✗ Action failed');
    } finally {
      setLoading(false);
    }
  };

  const download = async (cert) => {
    try {
      const res = await api.get(`/certifications/${cert.id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      // Use actual filename or fallback
      const filename = cert.filename || `certification-${cert.id}.${cert.filename?.split('.').pop() || 'xlsx'}`;
      link.setAttribute('download', filename);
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

  return (
    <div className="min-h-screen p-6" style={{ background: 'linear-gradient(to bottom right, rgb(236, 253, 245), white, rgb(240, 253, 250))' }}>
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-emerald-800">Certifications for Review</h2>
              <p className="text-gray-600 text-sm mt-1">Review and approve certification documents from staff</p>
            </div>
            <div className="text-sm text-gray-500">
              {certifications.length} pending {certifications.length === 1 ? 'certification' : 'certifications'}
            </div>
          </div>

          {fetchLoading ? (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div>
              <p className="text-gray-600">Loading certifications...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-emerald-100">
                    <th className="p-3 text-left font-semibold text-gray-700">Filename</th>
                    <th className="p-3 text-left font-semibold text-gray-700">Staff ID</th>
                    <th className="p-3 text-left font-semibold text-gray-700">Sent At</th>
                    <th className="p-3 text-left font-semibold text-gray-700">Status</th>
                    <th className="p-3 text-center font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {certifications.map((cert) => (
                    <tr key={cert.id} className="border-b border-gray-100 hover:bg-emerald-50 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          <span className="font-medium text-gray-900">{cert.filename}</span>
                        </div>
                      </td>
                      <td className="p-3 text-gray-600">Staff #{cert.staff_id}</td>
                      <td className="p-3 text-gray-600">
                        {cert.sent_at ? new Date(cert.sent_at).toLocaleString('en-US', { 
                          month: 'short', 
                          day: 'numeric', 
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : '-'}
                      </td>
                      <td className="p-3">
                        <span className="px-3 py-1 text-xs font-medium rounded-full bg-amber-100 text-amber-800">
                          Under Review
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex gap-2 justify-center">
                          <div className="flex items-center">
                            <button
                              className={`flex items-center px-3 py-2 text-sm ${cert.export_log_id ? 'bg-blue-500 hover:bg-blue-600' : 'bg-gray-400 cursor-not-allowed'} text-white rounded-l transition-colors`}
                              onClick={() => openPreview(cert)}
                              disabled={!cert.export_log_id}
                              title={cert.export_log_id ? "Preview file" : "No preview available"}
                            >
                              <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                              View
                            </button>
                            <button
                              className={`flex items-center px-3 py-2 text-sm ${cert.export_log_id ? 'bg-blue-500 hover:bg-blue-600' : 'bg-gray-400 cursor-not-allowed'} text-white rounded-r border-l border-blue-600 transition-colors`}
                              onClick={() => download(cert)}
                              disabled={!cert.export_log_id}
                              title={cert.export_log_id ? "Download file" : "No file to download"}
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                              </svg>
                            </button>
                          </div>
                          <button 
                            onClick={() => openModal('approve', cert)} 
                            className="flex items-center px-3 py-2 text-sm bg-emerald-500 hover:bg-emerald-600 text-white rounded transition-colors"
                            title="Approve certification"
                          >
                            <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            Approve
                          </button>
                          <button 
                            onClick={() => openModal('return', cert)} 
                            className="flex items-center px-3 py-2 text-sm bg-amber-500 hover:bg-amber-600 text-white rounded transition-colors"
                            title="Return to staff"
                          >
                            <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                            </svg>
                            Return
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {certifications.length === 0 && (
                    <tr>
                      <td colSpan="5" className="p-12 text-center">
                        <div className="flex flex-col items-center">
                          <svg className="w-16 h-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          <p className="text-gray-500 text-lg font-medium">No certifications pending review</p>
                          <p className="text-gray-400 text-sm mt-1">New certifications from staff will appear here</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Approve Modal */}
      {modalOpen && modalAction === 'approve' && (
        <div 
          className="fixed inset-0 flex items-center justify-center z-50"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}
        >
          <div className="bg-white rounded-lg shadow-2xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-gray-900">Approve Certification</h3>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-gray-600 mb-4">
              Are you sure you want to approve this certification?
            </p>
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2 text-gray-700">Comment (optional)</label>
              <textarea 
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                placeholder="Add any comments..."
              />
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={closeModal}
                disabled={loading}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={submitAction}
                disabled={loading}
                className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Approving...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Approve
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Return Modal */}
      {modalOpen && modalAction === 'return' && (
        <div 
          className="fixed inset-0 flex items-center justify-center z-50"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}
        >
          <div className="bg-white rounded-lg shadow-2xl p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold text-gray-900">Return Certification</h3>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-gray-600 mb-4">
              Please provide feedback for the staff member on what needs to be corrected.
            </p>
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2 text-gray-700">Comment <span className="text-red-500">*</span></label>
              <textarea 
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={4}
                className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                placeholder="Explain what needs to be changed..."
                required
              />
            </div>
            <div className="flex gap-3 justify-end">
              <button
                onClick={closeModal}
                disabled={loading}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={submitAction}
                disabled={loading}
                className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Returning...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                    </svg>
                    Return to Staff
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Editable Excel Modal */}
      <EditableExcelModal
        open={previewOpen}
        onClose={closePreview}
        exportLogId={previewExportLogId}
        userRole="director"
        onSave={() => {
          fetchCertifications();
          closePreview();
        }}
      />

      {/* PDF Viewer Modal with Approve/Return */}
      {pdfViewerOpen && pdfBlob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm" style={{ backgroundColor: 'rgba(0, 0, 0, 0.2)' }}>
          <div className="bg-white rounded-lg shadow-2xl w-full h-full max-w-[90vw] max-h-[95vh] flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b bg-gray-800">
              <div className="flex items-center gap-3">
                <div className="w-2 h-8 bg-white rounded"></div>
                <h2 className="text-xl font-bold text-white">Certification Review - {currentCertForApproval?.filename}</h2>
              </div>
              <button
                onClick={closePdfViewer}
                className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* PDF Content */}
            <div className="flex-1 overflow-auto bg-gray-100 p-4">
              <iframe
                src={pdfBlob}
                className="w-full h-full border-0 rounded"
                title="PDF Preview"
                onError={(e) => {
                  console.error('PDF iframe error:', e);
                  toast.error('Failed to display PDF');
                }}
              />
            </div>

            {/* Action Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t bg-gray-50">
              <div className="text-sm text-gray-600">
                Review the document and take action
              </div>
              <div className="flex gap-3">
                <button
                  onClick={closePdfViewer}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    closePdfViewer();
                    openModal('return', currentCertForApproval);
                  }}
                  className="flex items-center gap-2 px-6 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                  </svg>
                  Return to Staff
                </button>
                <button
                  onClick={() => {
                    closePdfViewer();
                    openModal('approve', currentCertForApproval);
                  }}
                  className="flex items-center gap-2 px-6 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Approve
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CertificationsReview;