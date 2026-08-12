import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import EditableExcelModal from '../../components/common/EditableExcelModal';
import Annex3BillingEditor from '../../components/forms/Annex3BillingEditor';
import Annex4BillingEditor from '../../components/forms/Annex4BillingEditor';
import { useToast } from '../../contexts/ToastContext';
import { X } from 'lucide-react';

const Billings = () => {
  const toast = useToast();
  const [file, setFile] = useState(null);
  const [billings, setBillings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [billingType, setBillingType] = useState('New');
  const [filterType, setFilterType] = useState('All');
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedExportLogId, setSelectedExportLogId] = useState(null);
  const [showPDFEditor, setShowPDFEditor] = useState(false);
  const [currentPDFUrl, setCurrentPDFUrl] = useState('');
  const [currentBillingType, setCurrentBillingType] = useState('');
  const [showForReviewModal, setShowForReviewModal] = useState(false);
  const [selectedBillingId, setSelectedBillingId] = useState(null);

  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const staffId = user?.id;

  const fetchBillings = async () => {
    if (!staffId) return;
    try {
      const res = await api.get(`/billings`, { params: { staff_id: staffId } });
      setBillings(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBillings();
  }, [staffId]);

  const upload = async (e) => {
    e.preventDefault();
    if (!file || !staffId) return alert('Select a file and ensure you are logged in.');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('staff_id', staffId);
      fd.append('billing_type', billingType);
      const res = await api.post('/billings', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setFile(null);
      await fetchBillings();
      alert('Billing uploaded (saved as Draft). Use For Review to send to Director.');
    } catch (err) {
      console.error(err);
      alert('Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const openForReviewModal = (id) => {
    setSelectedBillingId(id);
    setShowForReviewModal(true);
  };

  const sendForReview = async () => {
    try {
      await api.post(`/billings/${selectedBillingId}/for-review`);
      await fetchBillings();
      setShowForReviewModal(false);
      toast.success('Billing sent for review successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to send for review');
    }
  };

  const download = async (id) => {
    try {
      const res = await api.get(`/billings/${id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      // name will be provided by server with Content-Disposition but fallback:
      link.setAttribute('download', 'billing.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error(err);
      alert('Download failed');
    }
  };

  const handleNewBilling = (type) => {
    setCurrentBillingType(type);
    setShowPDFEditor(true);
    toast.success(`Opening ${type} Billing form...`);
  };

  const handleSavePDFBilling = async (pdfBlob, formData) => {
    try {
      // Create file from blob
      const file = new File([pdfBlob], `${currentBillingType}_Billing_${Date.now()}.pdf`, {
        type: 'application/pdf'
      });
      
      // Upload to backend
      const fd = new FormData();
      fd.append('file', file);
      fd.append('staff_id', staffId);
      fd.append('billing_type', currentBillingType);
      
      await api.post('/billings', fd, { 
        headers: { 'Content-Type': 'multipart/form-data' } 
      });
      
      setShowPDFEditor(false);
      setCurrentPDFUrl('');
      setCurrentBillingType('');
      await fetchBillings();
      
      toast.success(`✓ ${currentBillingType} Billing created successfully!`);
    } catch (err) {
      console.error('Save failed', err);
      toast.error('✗ Failed to save billing');
    }
  };

  const filteredBillings = billings.filter(b => 
    filterType === 'All' || b.billing_type === filterType
  );

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Billings Management</h2>

      {/* Quick Actions - Create New Billing */}
      <div className="bg-white shadow-md rounded-xl p-4 sm:p-6">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Create New Billing</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <button
            onClick={() => handleNewBilling('Continuing')}
            className="flex items-center justify-center gap-2 sm:gap-3 p-3 sm:p-4 bg-linear-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 sm:h-6 sm:w-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <div className="text-left">
              <div className="font-semibold text-sm sm:text-base">New Continuing Billing</div>
              <div className="text-[10px] sm:text-xs text-purple-100">Open Annex 3 form</div>
            </div>
          </button>

          <button
            onClick={() => handleNewBilling('New')}
            className="flex items-center justify-center gap-2 sm:gap-3 p-3 sm:p-4 bg-linear-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 sm:h-6 sm:w-6 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <div className="text-left">
              <div className="font-semibold text-sm sm:text-base">New Billing</div>
              <div className="text-[10px] sm:text-xs text-blue-100">Open Annex 1 form</div>
            </div>
          </button>
        </div>
      </div>

      {/* Traditional Upload (Optional) */}
      <div className="bg-white shadow-md rounded-xl p-4 sm:p-6">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 sm:mb-4">Or Upload Excel File</h3>
        <form onSubmit={upload} className="space-y-3 sm:space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 items-end">
            <div>
              <label className="block text-xs sm:text-sm font-medium mb-1">Billing Type</label>
              <select 
                value={billingType} 
                onChange={(e) => setBillingType(e.target.value)}
                className="w-full border rounded p-2 text-sm"
              >
                <option value="New">New Billing</option>
                <option value="Continuing">Continuing Billing</option>
              </select>
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-medium mb-1">Excel File</label>
              <input 
                type="file" 
                accept=".xls,.xlsx,.csv" 
                onChange={(e) => setFile(e.target.files[0])} 
                className="w-full text-xs sm:text-sm"
              />
            </div>
            <div>
              <button 
                disabled={loading} 
                className="px-3 sm:px-4 py-2 bg-emerald-600 text-white rounded w-full hover:bg-emerald-700 disabled:opacity-50 text-sm"
              >
                {loading ? 'Uploading...' : 'Upload'}
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="mb-3 sm:mb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <h3 className="font-medium text-sm sm:text-base">My Billings</h3>
        <div className="flex items-center gap-2">
          <label className="text-xs sm:text-sm">Filter:</label>
          <select 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)}
            className="border rounded p-1 text-xs sm:text-sm"
          >
            <option value="All">All Types</option>
            <option value="New">New</option>
            <option value="Continuing">Continuing</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead>
              <tr className="bg-gray-50">
                <th className="p-2 text-left text-xs sm:text-sm">Filename</th>
                <th className="p-2 text-xs sm:text-sm">Type</th>
                <th className="p-2 text-xs sm:text-sm">Status</th>
                <th className="hidden md:table-cell p-2 text-xs sm:text-sm">Sent At</th>
                <th className="hidden lg:table-cell p-2 text-xs sm:text-sm">Reviewed At</th>
                <th className="hidden md:table-cell p-2 text-xs sm:text-sm">Director Comment</th>
                <th className="p-2 text-xs sm:text-sm">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBillings.map((b) => (
                <tr key={b.id} className="border-t hover:bg-gray-50">
                  <td className="p-2 text-xs sm:text-sm">{b.filename}</td>
                  <td className="p-2">
                    <span className={`px-2 py-1 text-[10px] sm:text-xs rounded ${
                      b.billing_type === 'New' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-purple-100 text-purple-800'
                    }`}>
                      {b.billing_type}
                    </span>
                  </td>
                  <td className="p-2">
                    <span className={`px-2 py-1 text-[10px] sm:text-xs rounded whitespace-nowrap ${
                      b.status === 'Draft' ? 'bg-gray-100 text-gray-800' :
                      b.status === 'For Review' ? 'bg-yellow-100 text-yellow-800' :
                      b.status === 'Approved' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="hidden md:table-cell p-2 text-xs sm:text-sm">{b.sent_at ? new Date(b.sent_at).toLocaleString() : '-'}</td>
                  <td className="hidden lg:table-cell p-2 text-xs sm:text-sm">{b.reviewed_at ? new Date(b.reviewed_at).toLocaleString() : '-'}</td>
                  <td className="hidden md:table-cell p-2 text-xs sm:text-sm truncate max-w-[150px]" title={b.director_comment}>{b.director_comment || '-'}</td>
                  <td className="p-2">
                    <div className="flex flex-col sm:flex-row gap-1 sm:gap-2">
                      <button 
                        onClick={() => {
                          setSelectedExportLogId(b.export_log_id || b.id);
                          setViewModalOpen(true);
                        }} 
                        className="px-2 sm:px-3 py-1 bg-emerald-500 text-white rounded hover:bg-emerald-600 text-xs whitespace-nowrap"
                      >
                        View
                      </button>
                      <button onClick={() => download(b.id)} className="px-2 sm:px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-xs whitespace-nowrap">Download</button>
                      {b.status !== 'For Review' && b.status !== 'Approved' && (
                        <button onClick={() => openForReviewModal(b.id)} className="px-2 sm:px-3 py-1 bg-amber-500 text-white rounded hover:bg-amber-600 text-xs whitespace-nowrap">Review</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Editable Excel Modal - Staff can only view */}
      <EditableExcelModal
        open={viewModalOpen}
        onClose={() => {
          setViewModalOpen(false);
          setSelectedExportLogId(null);
        }}
        exportLogId={selectedExportLogId}
        userRole="staff"
        onSave={() => {
          fetchBillings();
        }}
      />

      {/* PDF Form Editor - Both Continuing and New use pre-configured editors */}
      {showPDFEditor && currentBillingType === 'Continuing' && (
        <Annex3BillingEditor
          onSave={handleSavePDFBilling}
          onCancel={() => {
            setShowPDFEditor(false);
            setCurrentPDFUrl('');
            setCurrentBillingType('');
          }}
        />
      )}
      
      {showPDFEditor && currentBillingType === 'New' && (
        <Annex4BillingEditor
          onSave={handleSavePDFBilling}
          onCancel={() => {
            setShowPDFEditor(false);
            setCurrentPDFUrl('');
            setCurrentBillingType('');
          }}
        />
      )}

      {/* For Review Confirmation Modal */}
      {showForReviewModal && (
        <div 
          className="fixed inset-0 flex items-center justify-center z-50 p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }}
        >
          <div className="bg-white rounded-lg shadow-2xl p-4 sm:p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-3 sm:mb-4">
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900">Send for Review</h3>
              <button
                onClick={() => setShowForReviewModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-gray-600 mb-6">
              Are you sure you want to send this billing to the Director for review?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowForReviewModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={sendForReview}
                className="px-4 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
              >
                Send for Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Billings;
