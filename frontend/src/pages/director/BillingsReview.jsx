import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import Modal from '../../components/common/Modal';
import EditableExcelModal from '../../components/common/EditableExcelModal';
import PDFViewer from '../../components/common/PDFViewer';
import { useToast } from '../../contexts/ToastContext';
import { X } from 'lucide-react';

const BillingsReview = () => {
  const toast = useToast();
  const [billings, setBillings] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState(null); // 'approve' | 'return'
  const [selectedBilling, setSelectedBilling] = useState(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewExportLogId, setPreviewExportLogId] = useState(null);
  const [pdfViewerOpen, setPdfViewerOpen] = useState(false);
  const [pdfBlob, setPdfBlob] = useState(null);
  const [currentBillingForApproval, setCurrentBillingForApproval] = useState(null);

  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const directorId = user?.id;

  const openPreview = async (billing) => {
    if (!billing.export_log_id) {
      toast.warning('No preview available for this file');
      return;
    }
    
    try {
      const res = await api.get(`/billings/${billing.id}/download`, { responseType: 'blob' });
      const blob = new Blob([res.data]);
      const isPDF = blob.type === 'application/pdf' || billing.filename?.toLowerCase().endsWith('.pdf');
      
      if (isPDF) {
        setPdfBlob(blob);
        setCurrentBillingForApproval(billing);
        setPdfViewerOpen(true);
      } else {
        setPreviewExportLogId(billing.export_log_id);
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
    setPdfViewerOpen(false);
    setPdfBlob(null);
    setCurrentBillingForApproval(null);
  };

  const handleDownload = async (id) => {
    try {
      const res = await api.get(`/billings/${id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `billing-${id}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      toast.error('✗ Download failed');
    }
  };

  const fetchBillings = async () => {
    try {
      const res = await api.get('/billings', { params: { role: 'director' } });
      setBillings(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBillings();
  }, []);

  const openModal = (action, billing) => {
    setModalAction(action);
    setSelectedBilling(billing);
    setComment('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedBilling(null);
    setComment('');
    setModalAction(null);
  };

  const submitAction = async () => {
    if (!selectedBilling) return;
    
    if (modalAction === 'return' && (!comment || comment.trim() === '')) {
      toast.warning('Comment is required when returning a billing');
      return;
    }
    
    setLoading(true);
    try {
      if (modalAction === 'approve') {
        await api.post(`/billings/${selectedBilling.id}/approve`, { director_id: directorId, comment });
        toast.success('✓ Billing approved! Staff can now proceed.');
      } else if (modalAction === 'return') {
        await api.post(`/billings/${selectedBilling.id}/return`, { director_id: directorId, comment });
        toast.success('✓ Billing returned to staff with your feedback');
      }
      await fetchBillings();
      closeModal();
    } catch (err) {
      console.error(err);
      toast.error('✗ Action failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[honeydew] p-6">
      <div className="max-w-6xl mx-auto bg-white shadow rounded p-6">
        <h1 className="text-xl font-bold mb-4">Billings Review</h1>
        {billings.length===0 && <p>No billings yet.</p>}
        <div className="space-y-4">
          {billings.map(b => (
            <div key={b.id} className="border p-4 rounded">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold">Billing #{b.id}</h3>
                  <p className="text-sm text-gray-600">Sent by user #{b.staff_id}  {new Date(b.created_at).toLocaleString()}</p>
                </div>
                <div className="flex gap-2">
                  <div className="flex items-center space-x-1">
                    <button
                      className={`flex items-center px-2.5 py-1.5 text-sm ${b.export_log_id ? 'bg-blue-500 hover:bg-blue-600' : 'bg-gray-400 cursor-not-allowed'} text-white rounded-l transition-colors`}
                      onClick={() => openPreview(b)}
                      disabled={!b.export_log_id}
                      title={b.export_log_id ? "Preview file" : "No preview available"}
                    >
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      View
                    </button>
                    <button
                      className={`flex items-center px-2.5 py-1.5 text-sm ${b.export_log_id ? 'bg-blue-500 hover:bg-blue-600' : 'bg-gray-400 cursor-not-allowed'} text-white rounded-r border-l border-blue-600 transition-colors`}
                      onClick={() => handleDownload(b.id)}
                      disabled={!b.export_log_id}
                      title={b.export_log_id ? "Download file" : "No file to download"}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                    </button>
                  </div>
                  <button 
                    onClick={() => openModal('approve', b)} 
                    className="flex items-center px-2.5 py-1.5 text-sm bg-emerald-500 hover:bg-emerald-600 text-white rounded transition-colors"
                    title="Approve billing"
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Approve
                  </button>
                  <button 
                    onClick={() => openModal('return', b)} 
                    className="flex items-center px-2.5 py-1.5 text-sm bg-amber-500 hover:bg-amber-600 text-white rounded transition-colors"
                    title="Request changes"
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                    </svg>
                    Return
                  </button>
                </div>
              </div>
              <div className="mt-3">
                <p className="font-medium">Included students:</p>
                <ul className="list-disc pl-6">
                  { (b.applications||[]).map(a=> <li key={a.id}>{a.name}  {a.student_id}</li>)}
                </ul>
              </div>
              {b.director_comment && <div className="mt-3 text-sm text-gray-700"><strong>Director note:</strong> {b.director_comment}</div>}
              <div className="mt-2 text-sm">Status: <span className="font-semibold">{b.status}</span></div>
            </div>
          ))}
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
              <h3 className="text-xl font-semibold text-gray-900">Approve Billing</h3>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-gray-600 mb-4">
              Are you sure you want to approve this billing?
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
              <h3 className="text-xl font-semibold text-gray-900">Return Billing</h3>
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
          fetchBillings();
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
                <h2 className="text-xl font-bold text-white">Billing Review - {currentBillingForApproval?.filename}</h2>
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
                src={URL.createObjectURL(pdfBlob)}
                className="w-full h-full border-0 rounded"
                title="PDF Preview"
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
                    openModal('return', currentBillingForApproval);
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
                    openModal('approve', currentBillingForApproval);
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

export default BillingsReview;
