import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { Download, FileDown, X } from 'lucide-react';

const ExcelViewer = ({ exportLogId, onClose }) => {
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');

  useEffect(() => {
    if (!exportLogId) return;

    setLoading(true);
    setError('');

    // Fetch Excel file and parse it
    api.get(`/exports/${exportLogId}/download`, { responseType: 'arraybuffer' })
      .then(response => {
        try {
          const data = new Uint8Array(response.data);
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const sheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 });
          
          setTableData(jsonData);
          setFileName(sheetName);
        } catch (err) {
          console.error('Parse error:', err);
          setError('Failed to parse Excel file');
        }
      })
      .catch(err => {
        console.error('Load error:', err);
        setError('Failed to load file');
      })
      .finally(() => setLoading(false));
  }, [exportLogId]);

  const handleDownloadExcel = () => {
    api.get(`/exports/${exportLogId}/download`, { responseType: 'blob' })
      .then(response => {
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${fileName || 'document'}.xlsx`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      })
      .catch(err => {
        console.error('Download error:', err);
        alert('Download failed');
      });
  };

  const handleExportToPDF = () => {
    try {
      const doc = new jsPDF({
        orientation: tableData[0]?.length > 6 ? 'landscape' : 'portrait'
      });

      // Add title
      doc.setFontSize(16);
      doc.text(fileName || 'Excel Document', 14, 15);

      // Add table
      doc.autoTable({
        head: [tableData[0]],
        body: tableData.slice(1),
        startY: 25,
        styles: { 
          fontSize: 8,
          cellPadding: 2
        },
        headStyles: { 
          fillColor: [41, 128, 185],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [245, 245, 245]
        },
        margin: { top: 25 }
      });

      doc.save(`${fileName || 'document'}_${Date.now()}.pdf`);
    } catch (error) {
      console.error('PDF export error:', error);
      alert('PDF export failed');
    }
  };

  if (!exportLogId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b flex justify-between items-center">
          <h2 className="text-lg font-bold">Excel Viewer - {fileName}</h2>
          <div className="flex space-x-2">
            <button
              onClick={handleDownloadExcel}
              className="flex items-center px-3 py-1.5 text-sm bg-green-500 text-white rounded hover:bg-green-600"
              title="Download Excel"
            >
              <Download className="w-4 h-4 mr-1" />
              Download
            </button>
            <button
              onClick={handleExportToPDF}
              className="flex items-center px-3 py-1.5 text-sm bg-red-500 text-white rounded hover:bg-red-600"
              title="Export as PDF"
            >
              <FileDown className="w-4 h-4 mr-1" />
              Export PDF
            </button>
            <button
              onClick={onClose}
              className="flex items-center px-3 py-1.5 text-sm bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              <X className="w-4 h-4 mr-1" />
              Close
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4">
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2">Loading...</span>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
              <p className="font-medium">Error</p>
              <p className="text-sm">{error}</p>
            </div>
          )}

          {!loading && !error && tableData.length > 0 && (
            <div className="overflow-auto">
              <table className="min-w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-100">
                    {tableData[0]?.map((header, index) => (
                      <th
                        key={index}
                        className="border border-gray-300 px-4 py-2 text-left font-semibold"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {tableData.slice(1).map((row, rowIndex) => (
                    <tr
                      key={rowIndex}
                      className={rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                    >
                      {row.map((cell, cellIndex) => (
                        <td
                          key={cellIndex}
                          className="border border-gray-300 px-4 py-2"
                        >
                          {cell || ''}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && !error && tableData.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              No data to display
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExcelViewer;