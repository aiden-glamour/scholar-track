import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import EditableTable from '../common/EditableTable';

const EndorsedFormViewer = ({ exportLogId, onClose, onApprove, onReturn }) => {
  const [tableData, setTableData] = useState([]);
  const [title, setTitle] = useState('Endorsed List of Applications');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (exportLogId) loadFromExportLog();
  }, [exportLogId]);

  const loadFromExportLog = async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch the Excel file via the export log download endpoint
      const response = await api.get(`/exports/${exportLogId}/download`, { 
        responseType: 'arraybuffer' 
      });

      const data = new Uint8Array(response.data);
      const XLSX = await import('xlsx');
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 });

      setTableData(jsonData);
      setTitle(sheetName || 'Endorsed List of Applications');
    } catch (err) {
      console.error('Load error:', err);
      
      if (err.response?.status === 401) {
        setError('Authentication failed. Please log in again.');
      } else if (err.response?.status === 404) {
        setError('File not found. It may have been deleted.');
      } else if (err.response?.status === 403) {
        setError('You do not have permission to view this file.');
      } else {
        setError('Failed to load file. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    try {
      import('xlsx').then(XLSX => {
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.aoa_to_sheet(tableData);
        XLSX.utils.book_append_sheet(wb, ws, title || 'Sheet1');
        XLSX.writeFile(wb, `${title}.xlsx`);
      });
    } catch (err) {
      console.error('Export failed', err);
      alert('Export failed. See console for details.');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col h-full">
        <div className="bg-gray-800 px-6 py-4 rounded-t-xl">
          <h2 className="text-xl font-semibold text-white">Loading Endorsed Form</h2>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div>
            <p className="text-gray-600">Loading endorsed form data...</p>
            <p className="text-sm text-gray-500 mt-2">Please wait, this may take a moment for large files</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col h-full">
        <div className="bg-red-600 px-6 py-4 rounded-t-xl">
          <h2 className="text-xl font-semibold text-white">Error Loading Form</h2>
        </div>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center">
            <div className="text-red-600 mb-4 text-lg">{error}</div>
            <button onClick={onClose} className="px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors">
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="bg-gray-800 px-6 py-4 rounded-t-xl shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-white">{title}</h2>
          <div className="flex gap-2">
            <button 
              onClick={handleExport} 
              className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors flex items-center gap-1"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export
            </button>
            {onReturn && (
              <button 
                onClick={onReturn} 
                className="px-3 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-sm transition-colors flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                </svg>
                Return
              </button>
            )}
            {onApprove && (
              <button 
                onClick={onApprove} 
                className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm transition-colors flex items-center gap-1"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Approve
              </button>
            )}
            <button 
              onClick={onClose} 
              className="px-3 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-sm transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      {/* Table Content with optimized scrolling */}
      <div className="flex-1 overflow-auto bg-gray-50 p-4">
        <div className="bg-white rounded-lg shadow-sm">
          <EditableTable
            initialData={tableData}
            onChange={() => {}} // read-only for director (no save)
            autosaveDelay={99999999} // effectively disable autosave
            maxCols={50}
          />
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-50 px-6 py-3 rounded-b-xl shrink-0 border-t border-gray-200">
        <p className="text-sm text-gray-600 italic">
          Director view: Review the endorsed list above and approve or return for revision.
        </p>
      </div>
    </div>
  );
};

export default EndorsedFormViewer;
