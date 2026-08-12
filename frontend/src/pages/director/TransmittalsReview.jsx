import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import EndorsedFormViewer from '../../components/forms/EndorsedFormViewer';
import { useToast } from '../../contexts/ToastContext';

export default function TransmittalsReview(){
  const toast = useToast();
  const [transmittals, setTransmittals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewExportLogId, setPreviewExportLogId] = useState(null);
  const [modal, setModal] = useState({ open: false, title: '', message: '', type: 'info', onConfirm: null, input: false, inputValue: '' });

  const showModal = (title, message, type = 'info', onConfirm = null, input = false) => {
    setModal({ open: true, title, message, type, onConfirm, input, inputValue: '' });
  };

  const closeModal = () => {
    setModal({ open: false, title: '', message: '', type: 'info', onConfirm: null, input: false, inputValue: '' });
  };

  const fetch = async () => {
    try{
      // director role to get all transmittals
      const res = await api.get('/transmittals?role=director');
      console.log('Transmittals API response:', res.data);
      const transmittals = res.data?.data || [];
      console.log('Transmittals array:', transmittals);
      transmittals.forEach((t, idx) => {
        console.log(`Transmittal[${idx}]:`, {
          id: t.id,
          filename: t.filename,
          export_log_id: t.export_log_id,
          status: t.status
        });
      });
      setTransmittals(transmittals);
    }catch(err){
      console.error('Error fetching transmittals', err);
    }finally{setLoading(false)}
  };

  useEffect(()=>{fetch(); const i=setInterval(fetch,10000); return ()=>clearInterval(i);},[]);

  const handleApprove = async (id) => {
    const comment = prompt('Optional comment for this approval:');
    if (comment === null) return; // User cancelled
    
    toast.info('Approving transmittal...');
    try{
      const user = JSON.parse(localStorage.getItem('user')) || {};
      await api.post(`/transmittals/${id}/approve`, { comment, user_id: user.id });
      toast.success('✓ Transmittal approved successfully! Staff can now upload to Google Drive.');
      fetch();
    }catch(err){ 
      console.error(err); 
      toast.error('✗ Failed to approve transmittal');
    }
  };

  const handleReturn = async (id) => {
    const comment = prompt('Please describe the changes required:');
    if (comment === null) return; // User cancelled
    
    if (!comment || comment.trim() === '') {
      toast.warning('Please provide a comment when returning a transmittal');
      return;
    }
    
    toast.info('Returning transmittal to staff...');
    try{
      const user = JSON.parse(localStorage.getItem('user')) || {};
      await api.post(`/transmittals/${id}/return`, { comment, user_id: user.id });
      toast.success('✓ Transmittal returned to staff with your feedback');
      fetch();
    }catch(err){ 
      console.error(err); 
      toast.error('✗ Failed to return transmittal');
    }
  };

  if (loading) return <div className="p-6">Loading transmittals...</div>;

  const openPreview = (exportLogId) => {
    console.log('openPreview called with exportLogId:', exportLogId);
    if (!exportLogId) {
      showModal('Preview Unavailable', 'No preview available for this file (exportLogId missing)', 'warning');
      return;
    }
    setPreviewExportLogId(exportLogId);
    setPreviewOpen(true);
  };

  const closePreview = () => {
    setPreviewOpen(false);
    setPreviewExportLogId(null);
  };

  const handleDownload = async (id) => {
    try {
      const res = await api.get(`/transmittals/${id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `transmittal-${id}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download error:', err);
      const msg = err?.response?.data?.message || err?.message || 'Download failed';
      showModal('Download Error', `Download failed: ${msg}. Check console for details.`, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-[honeydew] p-6">
      <div className="max-w-6xl mx-auto bg-white shadow rounded p-6">
        <h1 className="text-xl font-bold mb-4">Transmittals Review</h1>
        {transmittals.length===0 && <p>No transmittals yet.</p>}
        <div className="space-y-4">
          {transmittals.map(t => (
            <div key={t.id} className="border p-4 rounded">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold">Transmittal #{t.id}</h3>
                  <p className="text-sm text-gray-600">Sent by user #{t.staff_id}  {new Date(t.created_at).toLocaleString()}</p>
                </div>
                <div className="flex gap-2">
                  <div className="flex items-center space-x-1">
                    <button
                      className={`flex items-center px-2.5 py-1.5 text-sm ${t.export_log_id ? 'bg-blue-500 hover:bg-blue-600' : 'bg-gray-400 cursor-not-allowed'} text-white rounded-l transition-colors`}
                      onClick={() => openPreview(t.export_log_id)}
                      disabled={!t.export_log_id}
                      title={t.export_log_id ? "Preview file" : "No preview available"}
                    >
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      View
                    </button>
                    <button
                      className={`flex items-center px-2.5 py-1.5 text-sm ${t.export_log_id ? 'bg-blue-500 hover:bg-blue-600' : 'bg-gray-400 cursor-not-allowed'} text-white rounded-r border-l border-blue-600 transition-colors`}
                      onClick={() => handleDownload(t.id)}
                      disabled={!t.export_log_id}
                      title={t.export_log_id ? "Download file" : "No file to download"}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                    </button>
                  </div>
                  <button 
                    onClick={()=>handleApprove(t.id)} 
                    className="flex items-center px-2.5 py-1.5 text-sm bg-emerald-500 hover:bg-emerald-600 text-white rounded transition-colors"
                    title="Approve transmittal"
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Approve
                  </button>
                  <button 
                    onClick={()=>handleReturn(t.id)} 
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
                  { (t.applications||[]).map(a=> <li key={a.id}>{a.name}  {a.student_id}</li>)}
                </ul>
              </div>
              {t.director_comment && <div className="mt-3 text-sm text-gray-700"><strong>Director note:</strong> {t.director_comment}</div>}
              <div className="mt-2 text-sm">Status: <span className="font-semibold">{t.status}</span></div>
            </div>
          ))}
        </div>
      </div>

      {/* Endorsed Form Viewer Modal */}
      {previewOpen && previewExportLogId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm" style={{ backgroundColor: 'rgba(0, 0, 0, 0.2)' }}>
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl h-[85vh] flex flex-col">
            <EndorsedFormViewer
              exportLogId={previewExportLogId}
              onClose={closePreview}
              onApprove={async () => {
                // find the transmittal by export_log_id
                const t = transmittals.find(tr => tr.export_log_id === previewExportLogId);
                if (t) {
                  await handleApprove(t.id);
                  closePreview();
                }
              }}
              onReturn={async () => {
                const t = transmittals.find(tr => tr.export_log_id === previewExportLogId);
                if (t) {
                  await handleReturn(t.id);
                  closePreview();
                }
              }}
            />
          </div>
        </div>
      )}
      
      {/* Modal Component */}
      {modal.open && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className={`px-6 py-4 ${
              modal.type === 'error' ? 'bg-red-50 border-b border-red-200' :
              modal.type === 'success' ? 'bg-green-50 border-b border-green-200' :
              modal.type === 'warning' ? 'bg-yellow-50 border-b border-yellow-200' :
              modal.type === 'confirm' ? 'bg-blue-50 border-b border-blue-200' :
              'bg-gray-50 border-b border-gray-200'
            }`}>
              <div className="flex items-center gap-3">
                {modal.type === 'error' && (
                  <div className="shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                )}
                {modal.type === 'success' && (
                  <div className="shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
                {modal.type === 'warning' && (
                  <div className="shrink-0 w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                )}
                {modal.type === 'confirm' && (
                  <div className="shrink-0 w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                )}
                {modal.type === 'info' && (
                  <div className="shrink-0 w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                )}
                <h3 className="text-lg font-semibold text-gray-900">{modal.title}</h3>
              </div>
            </div>
            <div className="px-6 py-4">
              <p className="text-gray-700 mb-3">{modal.message}</p>
              {modal.input && (
                <textarea
                  value={modal.inputValue}
                  onChange={(e) => setModal({ ...modal, inputValue: e.target.value })}
                  placeholder="Enter your comment here..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  rows="4"
                />
              )}
            </div>
            <div className="px-6 py-4 bg-gray-50 flex justify-end gap-3">
              {modal.type === 'confirm' ? (
                <>
                  <button
                    onClick={closeModal}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (modal.onConfirm) modal.onConfirm(modal.inputValue);
                      closeModal();
                    }}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Confirm
                  </button>
                </>
              ) : (
                <button
                  onClick={closeModal}
                  className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
                >
                  OK
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
