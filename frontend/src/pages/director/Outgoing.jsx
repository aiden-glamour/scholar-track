import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useToast } from '../../contexts/ToastContext';
import { Package, Download, Eye, X, Plus, Truck, CheckCircle, XCircle } from 'lucide-react';

const Outgoing = () => {
  const toast = useToast();
  const [outgoingDocs, setOutgoingDocs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showReceivedModal, setShowReceivedModal] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [receivedFormData, setReceivedFormData] = useState({
    received_by: '',
    date_received: ''
  });
  
  // Form states
  const [formData, setFormData] = useState({
    document_type: '',
    tracking_number: '',
    recipient_name: '',
    recipient_address: '',
    date_sent: '',
    notes: ''
  });

  const [availableDocuments, setAvailableDocuments] = useState([]);
  const [selectedDocumentId, setSelectedDocumentId] = useState('');
  const [selectedDocumentType, setSelectedDocumentType] = useState('');

  const documentTypes = [
    { value: 'billing', label: 'Billing (Annex 3/4)', endpoint: '/billings' },
    { value: 'certification', label: 'Certification (Annex 5)', endpoint: '/certifications' },
    { value: 'fund_utilization', label: 'Fund Utilization (Annex 6)', endpoint: '/fund-utilizations' },
    { value: 'ada_report', label: 'ADA Report (Annex 7)', endpoint: '/ada-reports' },
    { value: 'transmittal', label: 'Transmittal (Annex 1)', endpoint: '/transmittals' }
  ];

  useEffect(() => {
    fetchOutgoingDocs();
  }, []);

  const fetchOutgoingDocs = async () => {
    setLoading(true);
    try {
      const res = await api.get('/outgoing-documents');
      setOutgoingDocs(res.data?.data || res.data || []);
    } catch (err) {
      console.error('Failed to fetch outgoing documents', err);
      toast.error('Failed to load outgoing documents');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableDocuments = async (docType) => {
    if (!docType) return;
    
    const docConfig = documentTypes.find(d => d.value === docType);
    if (!docConfig) return;

    try {
      const res = await api.get(docConfig.endpoint);
      const data = res.data?.data || res.data || [];
      // Filter only approved documents
      const approved = Array.isArray(data) ? data.filter(d => d.status === 'Approved') : [];
      setAvailableDocuments(approved);
    } catch (err) {
      console.error('Failed to fetch documents', err);
      toast.error('Failed to load documents');
    }
  };

  const handleDocumentTypeChange = (e) => {
    const docType = e.target.value;
    setSelectedDocumentType(docType);
    setSelectedDocumentId('');
    setAvailableDocuments([]);
    if (docType) {
      fetchAvailableDocuments(docType);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedDocumentType || !selectedDocumentId) {
      toast.warning('Please select a document type and document');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        document_type: selectedDocumentType,
        document_id: selectedDocumentId,
        tracking_number: formData.tracking_number,
        recipient_name: formData.recipient_name,
        recipient_address: formData.recipient_address,
        date_sent: formData.date_sent || new Date().toISOString().split('T')[0],
        notes: formData.notes
      };

      await api.post('/outgoing-documents', payload);
      toast.success('✓ Document added to outgoing tracking');
      
      setShowAddModal(false);
      resetForm();
      fetchOutgoingDocs();
    } catch (err) {
      console.error('Failed to add outgoing document', err);
      toast.error(err.response?.data?.message || 'Failed to add document');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      document_type: '',
      tracking_number: '',
      recipient_name: '',
      recipient_address: '',
      date_sent: '',
      notes: ''
    });
    setSelectedDocumentType('');
    setSelectedDocumentId('');
    setAvailableDocuments([]);
  };

  const handleView = (doc) => {
    setSelectedDoc(doc);
    setShowViewModal(true);
  };

  const handleDownload = async (doc) => {
    try {
      const docConfig = documentTypes.find(d => d.value === doc.document_type);
      if (!docConfig) {
        toast.error('Unknown document type');
        return;
      }

      const res = await api.get(`${docConfig.endpoint}/${doc.document_id}/download`, { 
        responseType: 'blob' 
      });
      
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', doc.filename || 'document');
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      toast.success('✓ Document downloaded');
    } catch (err) {
      console.error('Download failed', err);
      toast.error('Failed to download document');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this document from outgoing tracking?')) {
      return;
    }

    try {
      await api.delete(`/outgoing-documents/${id}`);
      toast.success('✓ Document removed from tracking');
      fetchOutgoingDocs();
    } catch (err) {
      console.error('Delete failed', err);
      toast.error('Failed to remove document');
    }
  };

  const openReceivedModal = (doc) => {
    setSelectedDoc(doc);
    setReceivedFormData({
      received_by: '',
      date_received: new Date().toISOString().split('T')[0]
    });
    setShowReceivedModal(true);
  };

  const handleMarkAsReceived = async () => {
    try {
      await api.post(`/outgoing-documents/${selectedDoc.id}/mark-received`, receivedFormData);
      toast.success('✓ Document marked as received');
      setShowReceivedModal(false);
      setSelectedDoc(null);
      fetchOutgoingDocs();
    } catch (err) {
      console.error('Mark as received failed', err);
      toast.error('Failed to mark as received');
    }
  };

  const handleMarkAsNotReceived = async (id) => {
    if (!window.confirm('Mark this document as not received?')) {
      return;
    }

    try {
      await api.post(`/outgoing-documents/${id}/mark-not-received`);
      toast.success('✓ Document marked as not received');
      fetchOutgoingDocs();
    } catch (err) {
      console.error('Mark as not received failed', err);
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="bg-white shadow-md rounded-xl p-6 border-l-4 border-indigo-600">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Package className="w-8 h-8 text-indigo-600" />
              Outgoing Documents (LBC Tracking)
            </h1>
            <p className="text-gray-600 mt-1">Track documents sent via LBC courier service</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-md hover:shadow-lg"
          >
            <Plus className="w-5 h-5" />
            Add Outgoing Document
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Sent</p>
              <p className="text-2xl font-bold text-gray-900">{outgoingDocs.length}</p>
            </div>
            <Truck className="w-8 h-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Received</p>
              <p className="text-2xl font-bold text-gray-900">
                {outgoingDocs.filter(d => d.is_received).length}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-gray-900">
                {outgoingDocs.filter(d => !d.is_received).length}
              </p>
            </div>
            <Truck className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-purple-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Billings</p>
              <p className="text-2xl font-bold text-gray-900">
                {outgoingDocs.filter(d => d.document_type === 'billing').length}
              </p>
            </div>
            <Package className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4 border-l-4 border-amber-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Reports</p>
              <p className="text-2xl font-bold text-gray-900">
                {outgoingDocs.filter(d => ['fund_utilization', 'ada_report'].includes(d.document_type)).length}
              </p>
            </div>
            <Package className="w-8 h-8 text-amber-500" />
          </div>
        </div>
      </div>

      {/* Documents Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead>
              <tr className="bg-gray-50">
                <th className="p-3 text-left text-xs font-semibold text-gray-700 uppercase">LBC Tracking #</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-700 uppercase">Document Type</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-700 uppercase">Status</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-700 uppercase">Recipient</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-700 uppercase">Address</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-700 uppercase">Date Sent</th>
                <th className="p-3 text-left text-xs font-semibold text-gray-700 uppercase">Notes</th>
                <th className="p-3 text-center text-xs font-semibold text-gray-700 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center">
                    <div className="flex items-center justify-center">
                      <svg className="animate-spin h-8 w-8 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    </div>
                  </td>
                </tr>
              ) : outgoingDocs.length === 0 ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-gray-500">
                    <Package className="w-16 h-16 mx-auto mb-3 text-gray-400" />
                    <p className="font-medium">No outgoing documents tracked yet</p>
                    <p className="text-sm text-gray-400 mt-1">Click "Add Outgoing Document" to start tracking</p>
                  </td>
                </tr>
              ) : (
                outgoingDocs.map((doc) => (
                  <tr key={doc.id} className="border-t hover:bg-gray-50">
                    <td className="p-3">
                      <span className="font-mono text-sm font-semibold text-indigo-600">
                        {doc.tracking_number || 'N/A'}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-1 text-xs rounded font-medium ${
                        doc.document_type === 'billing' ? 'bg-purple-100 text-purple-800' :
                        doc.document_type === 'certification' ? 'bg-blue-100 text-blue-800' :
                        doc.document_type === 'fund_utilization' ? 'bg-green-100 text-green-800' :
                        doc.document_type === 'ada_report' ? 'bg-amber-100 text-amber-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {documentTypes.find(d => d.value === doc.document_type)?.label || doc.document_type}
                      </span>
                    </td>
                    <td className="p-3">
                      {doc.is_received ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded bg-green-100 text-green-800">
                          <CheckCircle className="w-3 h-3" />
                          Received
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold rounded bg-yellow-100 text-yellow-800">
                          <Truck className="w-3 h-3" />
                          In Transit
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-sm text-gray-900">{doc.recipient_name}</td>
                    <td className="p-3 text-sm text-gray-600 max-w-[200px] truncate" title={doc.recipient_address}>
                      {doc.recipient_address}
                    </td>
                    <td className="p-3 text-sm text-gray-900">
                      {doc.date_sent ? new Date(doc.date_sent).toLocaleDateString() : '-'}
                    </td>
                    <td className="p-3 text-sm text-gray-600 max-w-[150px] truncate" title={doc.notes}>
                      {doc.notes || '-'}
                    </td>
                    <td className="p-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleView(doc)}
                          className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDownload(doc)}
                          className="p-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                          title="Download Document"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        {!doc.is_received ? (
                          <button
                            onClick={() => openReceivedModal(doc)}
                            className="p-2 bg-emerald-500 text-white rounded hover:bg-emerald-600 transition-colors"
                            title="Mark as Received"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleMarkAsNotReceived(doc.id)}
                            className="p-2 bg-amber-500 text-white rounded hover:bg-amber-600 transition-colors"
                            title="Mark as Not Received"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(doc.id)}
                          className="p-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                          title="Remove from Tracking"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Document Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-xl font-semibold text-gray-900">Add Outgoing Document</h3>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  resetForm();
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Document Type *
                </label>
                <select
                  value={selectedDocumentType}
                  onChange={handleDocumentTypeChange}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                >
                  <option value="">Select document type</option>
                  {documentTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              {selectedDocumentType && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Select Document *
                  </label>
                  <select
                    value={selectedDocumentId}
                    onChange={(e) => setSelectedDocumentId(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    required
                  >
                    <option value="">Select a document</option>
                    {availableDocuments.map(doc => (
                      <option key={doc.id} value={doc.id}>
                        {doc.filename || doc.title || `Document #${doc.id}`}
                      </option>
                    ))}
                  </select>
                  {availableDocuments.length === 0 && (
                    <p className="text-sm text-amber-600 mt-1">No approved documents available</p>
                  )}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  LBC Tracking Number
                </label>
                <input
                  type="text"
                  value={formData.tracking_number}
                  onChange={(e) => setFormData({ ...formData, tracking_number: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  placeholder="e.g., LBC123456789"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Recipient Name *
                </label>
                <input
                  type="text"
                  value={formData.recipient_name}
                  onChange={(e) => setFormData({ ...formData, recipient_name: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  required
                  placeholder="Enter recipient name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Recipient Address *
                </label>
                <textarea
                  value={formData.recipient_address}
                  onChange={(e) => setFormData({ ...formData, recipient_address: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  rows="3"
                  required
                  placeholder="Enter complete address"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date Sent
                </label>
                <input
                  type="date"
                  value={formData.date_sent}
                  onChange={(e) => setFormData({ ...formData, date_sent: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  rows="2"
                  placeholder="Add any additional notes..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    resetForm();
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Adding...' : 'Add Document'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {showViewModal && selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full">
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-xl font-semibold text-gray-900">Document Details</h3>
              <button
                onClick={() => {
                  setShowViewModal(false);
                  setSelectedDoc(null);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">LBC Tracking Number</label>
                  <p className="text-gray-900 font-mono font-semibold">{selectedDoc.tracking_number || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Document Type</label>
                  <p className="text-gray-900">
                    {documentTypes.find(d => d.value === selectedDoc.document_type)?.label || selectedDoc.document_type}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Recipient Name</label>
                <p className="text-gray-900">{selectedDoc.recipient_name}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Recipient Address</label>
                <p className="text-gray-900">{selectedDoc.recipient_address}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Date Sent</label>
                  <p className="text-gray-900">
                    {selectedDoc.date_sent ? new Date(selectedDoc.date_sent).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Added On</label>
                  <p className="text-gray-900">
                    {selectedDoc.created_at ? new Date(selectedDoc.created_at).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
              </div>

              {selectedDoc.notes && (
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Notes</label>
                  <p className="text-gray-900 bg-gray-50 p-3 rounded-lg">{selectedDoc.notes}</p>
                </div>
              )}

              <div className="border-t pt-4">
                <label className="block text-sm font-medium text-gray-600 mb-2">Delivery Status</label>
                {selectedDoc.is_received ? (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="font-semibold text-green-900">Document Received</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 mt-3 text-sm">
                      <div>
                        <span className="text-gray-600">Date Received:</span>
                        <p className="font-medium text-gray-900">
                          {selectedDoc.date_received ? new Date(selectedDoc.date_received).toLocaleDateString() : 'N/A'}
                        </p>
                      </div>
                      {selectedDoc.received_by && (
                        <div>
                          <span className="text-gray-600">Received By:</span>
                          <p className="font-medium text-gray-900">{selectedDoc.received_by}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-center gap-2">
                      <Truck className="w-5 h-5 text-yellow-600" />
                      <span className="font-semibold text-yellow-900">In Transit</span>
                    </div>
                    <p className="text-sm text-yellow-700 mt-1">Document has not been received yet</p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-3 p-6 border-t bg-gray-50">
              <button
                onClick={() => handleDownload(selectedDoc)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                Download Document
              </button>
              <button
                onClick={() => {
                  setShowViewModal(false);
                  setSelectedDoc(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mark as Received Modal */}
      {showReceivedModal && selectedDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-xl font-semibold text-gray-900">Mark as Received</h3>
              <button
                onClick={() => {
                  setShowReceivedModal(false);
                  setSelectedDoc(null);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                  <strong>Document:</strong> {documentTypes.find(d => d.value === selectedDoc.document_type)?.label}
                </p>
                <p className="text-sm text-blue-900 mt-1">
                  <strong>Tracking #:</strong> {selectedDoc.tracking_number || 'N/A'}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date Received
                </label>
                <input
                  type="date"
                  value={receivedFormData.date_received}
                  onChange={(e) => setReceivedFormData({ ...receivedFormData, date_received: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Received By (Optional)
                </label>
                <input
                  type="text"
                  value={receivedFormData.received_by}
                  onChange={(e) => setReceivedFormData({ ...receivedFormData, received_by: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Enter name of person who received"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 p-6 border-t bg-gray-50">
              <button
                onClick={() => {
                  setShowReceivedModal(false);
                  setSelectedDoc(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleMarkAsReceived}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <CheckCircle className="w-4 h-4" />
                Mark as Received
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Outgoing;
