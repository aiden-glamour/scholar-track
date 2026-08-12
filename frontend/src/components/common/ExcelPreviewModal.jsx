import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import './ExcelPreviewModal.css';

export default function ExcelPreviewModal({ open, onClose, exportLogId }) {
  const [html, setHtml] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !exportLogId) {
      setError('');
      setHtml('');
      return;
    }
    
    setLoading(true);
    setError('');
    setHtml('');
    
    fetch(`/api/exports/${exportLogId}/download`, {
      credentials: 'include',
    })
      .then(res => {
        if (!res.ok) {
          throw new Error(res.status === 404 ? 'File not found' : 
            res.status === 403 ? 'You do not have permission to view this file' : 
            'Failed to load file');
        }
        return res.arrayBuffer();
      })
      .then(buffer => {
        try {
          const data = new Uint8Array(buffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const sheet = workbook.Sheets[sheetName];
          const html = XLSX.utils.sheet_to_html(sheet, {
            header: '<table class="min-w-full divide-y divide-gray-200">',
            footer: '</table>',
          });
          setHtml(html);
        } catch (err) {
          console.error('Excel parsing error:', err);
          throw new Error('Unable to parse Excel file. The file might be corrupted or in an unsupported format.');
        }
      })
      .catch(err => {
        console.error('Preview error:', err);
        setError(err.message || 'Failed to load Excel file. Please try again later.');
      })
      .finally(() => setLoading(false));
  }, [open, exportLogId]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white rounded-lg shadow-lg max-w-4xl w-full p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
        >
          Close
        </button>
        <h2 className="text-lg font-bold mb-4">Excel Preview</h2>
        
        {loading && (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2">Loading...</span>
          </div>
        )}
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            <p className="font-medium">Error</p>
            <p className="text-sm">{error}</p>
          </div>
        )}
        
        {!loading && !error && html && (
          <div className="overflow-auto max-h-[60vh]">
            <div 
              dangerouslySetInnerHTML={{ __html: html }}
              className="excel-preview"
            />
          </div>
        )}
        
        {!loading && !error && !html && (
          <div className="text-center py-8 text-gray-500">
            No preview available
          </div>
        )}
      </div>
    </div>
  );
}
