import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import EditableExcelModal from '../../components/common/EditableExcelModal';
import Annex5CertificationEditor from '../../components/forms/Annex5CertificationEditor';
import { useToast } from '../../contexts/ToastContext';
import { X } from 'lucide-react';

const Certifications = () => {
  const toast = useToast();
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedExportLogId, setSelectedExportLogId] = useState(null);
  const [showPDFEditor, setShowPDFEditor] = useState(false);
  const [showForReviewModal, setShowForReviewModal] = useState(false);
  const [selectedCertId, setSelectedCertId] = useState(null);

  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const staffId = user?.id;

  const fetchCertifications = async () => {
    if (!staffId) return;
    try {
      const res = await api.get(`/certifications`, { params: { staff_id: staffId } });
      setCertifications(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleNewCertification = () => {
    setShowPDFEditor(true);
    toast.success('Opening Certification form...');
  };

  useEffect(() => {
    fetchCertifications();
    // Poll every 30 seconds for updates
    const interval = setInterval(fetchCertifications, 30000);
    return () => clearInterval(interval);
  }, [staffId]);

  const handleSavePDFCertification = async (pdfBlob, formData) => {
    if (!staffId) {
      toast.error('User not authenticated. Please log in.');
      return;
    }
    setLoading(true);
    try {
      const filename = `certification-${Date.now()}.pdf`;
      const file = new File([pdfBlob], filename, { type: 'application/pdf' });
      
      const fd = new FormData();
      fd.append('file', file);
      fd.append('staff_id', staffId);
      
      const response = await api.post('/certifications', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      console.log('Save response:', response.data);
      setShowPDFEditor(false);
      await fetchCertifications();
      toast.success('Certification saved successfully!');
    } catch (err) {
      console.error('Save error:', err);
      console.error('Error response:', err.response?.data);
      const errorMsg = err.response?.data?.message || err.response?.data?.error || 'Failed to save certification';
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const openForReviewModal = (id) => {
    setSelectedCertId(id);
    setShowForReviewModal(true);
  };

  const sendForReview = async () => {
    try {
      await api.post(`/certifications/${selectedCertId}/review`);
      await fetchCertifications();
      setShowForReviewModal(false);
      toast.success('Certification sent for review successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to send for review');
    }
  };

  const download = async (id) => {
    try {
      const res = await api.get(`/certifications/${id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'certification.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error(err);
      alert('Download failed');
    }
  };

  return (
    <div className="min-h-screen p-6" style={{ background: 'linear-gradient(to bottom right, rgb(236, 253, 245), white, rgb(240, 253, 250))' }}>
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Certifications</h1>
              <p className="text-gray-600">Manage and track TDP grantee certifications</p>
            </div>
            <button
              onClick={handleNewCertification}
              className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Certification
            </button>
          </div>
        </div>

      {/* Certifications List */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="bg-emerald-700 text-white">
                <th className="px-3 sm:px-6 py-3 sm:py-4 text-left font-semibold text-sm sm:text-base">Filename</th>
                <th className="px-3 sm:px-6 py-3 sm:py-4 text-center font-semibold text-sm sm:text-base">Status</th>
                <th className="hidden md:table-cell px-3 sm:px-6 py-3 sm:py-4 text-center font-semibold text-sm sm:text-base">Sent At</th>
                <th className="hidden lg:table-cell px-3 sm:px-6 py-3 sm:py-4 text-center font-semibold text-sm sm:text-base">Reviewed At</th>
                <th className="hidden md:table-cell px-3 sm:px-6 py-3 sm:py-4 text-center font-semibold text-sm sm:text-base">Director Comment</th>
                <th className="px-3 sm:px-6 py-3 sm:py-4 text-center font-semibold text-sm sm:text-base">Actions</th>
              </tr>
            </thead>
            <tbody>
              {certifications.map((cert, index) => (
                <tr key={cert.id} className={`border-b hover:bg-emerald-50 transition-colors ${
                  index % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                }`}>
                  <td className="px-3 sm:px-6 py-3 sm:py-4">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 shrink-0" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                      </svg>
                      <span className="font-medium text-gray-700 text-xs sm:text-sm truncate max-w-[120px] sm:max-w-none">{cert.filename}</span>
                    </div>
                  </td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4 text-center">
                    <span className={`inline-flex items-center px-2 sm:px-3 py-1 text-[10px] sm:text-sm font-medium rounded-full whitespace-nowrap ${
                      cert.status === 'Pending' ? 'bg-gray-100 text-gray-800' :
                      cert.status === 'Under Review' ? 'bg-yellow-100 text-yellow-800' :
                      cert.status === 'Approved' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {cert.status}
                    </span>
                  </td>
                  <td className="hidden md:table-cell px-3 sm:px-6 py-3 sm:py-4 text-center text-xs sm:text-sm text-gray-600">{cert.sent_at ? new Date(cert.sent_at).toLocaleString() : '-'}</td>
                  <td className="hidden lg:table-cell px-3 sm:px-6 py-3 sm:py-4 text-center text-xs sm:text-sm text-gray-600">{cert.reviewed_at ? new Date(cert.reviewed_at).toLocaleString() : '-'}</td>
                  <td className="hidden md:table-cell px-3 sm:px-6 py-3 sm:py-4 text-center text-xs sm:text-sm text-gray-600 truncate max-w-[150px]" title={cert.director_comment}>{cert.director_comment || '-'}</td>
                  <td className="px-3 sm:px-6 py-3 sm:py-4">
                    <div className="flex flex-col sm:flex-row gap-1 sm:gap-2">
                      <button 
                        onClick={() => {
                          setSelectedExportLogId(cert.export_log_id || cert.id);
                          setViewModalOpen(true);
                        }} 
                        className="px-2 sm:px-3 py-1 bg-emerald-500 text-white rounded hover:bg-emerald-600 text-xs whitespace-nowrap"
                      >
                        View
                      </button>
                      <button 
                        onClick={() => download(cert.id)} 
                        className="px-2 sm:px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-xs whitespace-nowrap"
                      >
                        Download
                      </button>
                      {cert.status === 'Pending' && (
                        <button 
                          onClick={() => openForReviewModal(cert.id)} 
                          className="px-2 sm:px-3 py-1 bg-amber-500 text-white rounded hover:bg-amber-600 text-xs whitespace-nowrap"
                        >
                          Send
                        </button>
                      )}
                    </div>
                </td>
              </tr>
            ))}
            {certifications.length === 0 && (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center">
                  <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <h3 className="mt-2 text-sm font-medium text-gray-900">No certifications</h3>
                  <p className="mt-1 text-sm text-gray-500">Get started by creating a new certification.</p>
                  <div className="mt-6">
                    <button
                      onClick={handleNewCertification}
                      className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-emerald-600 hover:bg-emerald-700"
                    >
                      <svg className="-ml-1 mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      New Certification
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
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
            fetchCertifications();
          }}
        />
      </div>
      </div>

      {/* PDF Editor */}
      {showPDFEditor && (
        <Annex5CertificationEditor
          onSave={handleSavePDFCertification}
          onCancel={() => setShowPDFEditor(false)}
        />
      )}

      {/* For Review Confirmation Modal */}
      {showForReviewModal && (
        <div 
          className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-sm p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.2)' }}
        >
          <div className="bg-white rounded-xl shadow-2xl p-4 sm:p-6 max-w-md w-full mx-4 animate-in fade-in zoom-in duration-200">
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
              Are you sure you want to send this certification to the Director for review?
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

export default Certifications;