import React, { useState, useEffect, useCallback } from 'react';
import api from '../../api/axios';
import { X, Save, Plus, Trash2, Download, FileDown, Edit2, Eye } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const EditableExcelModal = ({ open, onClose, exportLogId, userRole = 'staff', onSave }) => {
  const [tableData, setTableData] = useState([]);
  const [originalData, setOriginalData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const user = JSON.parse(localStorage.getItem('user'));
  const canEdit = userRole === 'director' || userRole === 'admin';

  useEffect(() => {
    if (!open || !exportLogId) {
      resetState();
      return;
    }

    // Immediate auth check before loading
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    
    if (!token || !user) {
      setError('You are not logged in. Please log in to view this file.');
      setTimeout(() => {
        window.location.href = '/';
      }, 3000);
      return;
    }

    loadExcelData();
  }, [open, exportLogId]);

  const resetState = () => {
    setTableData([]);
    setOriginalData([]);
    setError('');
    setFileName('');
    setEditMode(false);
    setHasChanges(false);
  };

  const loadExcelData = async () => {
    setLoading(true);
    setError('');

    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
      setError('You are not logged in. Please log in and try again.');
      setLoading(false);
      return;
    }

    try {
      // Fetch Excel file and parse it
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
      setOriginalData(JSON.parse(JSON.stringify(jsonData))); // Deep copy
      setFileName(sheetName || 'Document');
    } catch (err) {
      console.error('Load error:', err);
      
      // Better error messages
      if (err.response?.status === 401) {
        setError('Authentication failed. Please log in again.');
        // Optionally redirect to login after a delay
        setTimeout(() => {
          const currentPath = window.location.pathname;
          localStorage.setItem('redirectAfterLogin', currentPath);
          window.location.href = '/';
        }, 3000);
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

  const updateCell = useCallback((rowIndex, colIndex, value) => {
    setTableData(prevData => {
      const newData = [...prevData];
      if (!newData[rowIndex]) newData[rowIndex] = [];
      newData[rowIndex] = [...newData[rowIndex]];
      newData[rowIndex][colIndex] = value;
      return newData;
    });
    setHasChanges(true);
  }, []);

  const addRow = useCallback(() => {
    setTableData(prevData => {
      const cols = prevData[0]?.length || 5;
      return [...prevData, Array(cols).fill('')];
    });
    setHasChanges(true);
  }, []);

  const deleteRow = useCallback((index) => {
    if (window.confirm('Delete this row?')) {
      setTableData(prevData => prevData.filter((_, i) => i !== index));
      setHasChanges(true);
    }
  }, []);

  const addColumn = useCallback(() => {
    setTableData(prevData => prevData.map(row => [...row, '']));
    setHasChanges(true);
  }, []);

  const deleteColumn = useCallback((colIndex) => {
    if (window.confirm('Delete this column?')) {
      setTableData(prevData => prevData.map(row => row.filter((_, i) => i !== colIndex)));
      setHasChanges(true);
    }
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put(`/excel/${exportLogId}/data`, {
        data: tableData,
        user_id: user?.id
      });

      setOriginalData(JSON.parse(JSON.stringify(tableData)));
      setHasChanges(false);
      setEditMode(false);
      
      if (onSave) onSave();
      alert('Changes saved successfully!');
    } catch (err) {
      console.error('Save error:', err);
      alert('Failed to save changes: ' + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (hasChanges) {
      if (window.confirm('Discard unsaved changes?')) {
        setTableData(JSON.parse(JSON.stringify(originalData)));
        setHasChanges(false);
        setEditMode(false);
      }
    } else {
      setEditMode(false);
    }
  };

  const handleDownload = async () => {
    try {
      const response = await api.get(`/exports/${exportLogId}/download`, { 
        responseType: 'blob' 
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${fileName}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download error:', err);
      alert('Download failed');
    }
  };

  const handleExportToPDF = () => {
    try {
      const doc = new jsPDF({
        orientation: tableData[0]?.length > 6 ? 'landscape' : 'portrait'
      });

      doc.setFontSize(16);
      doc.text(fileName || 'Excel Document', 14, 15);

      doc.autoTable({
        head: [tableData[0]],
        body: tableData.slice(1),
        startY: 25,
        styles: { 
          fontSize: 8,
          cellPadding: 2
        },
        headStyles: { 
          fillColor: [16, 185, 129],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [245, 245, 245]
        },
        margin: { top: 25 }
      });

      doc.save(`${fileName}_${Date.now()}.pdf`);
    } catch (error) {
      console.error('PDF export error:', error);
      alert('PDF export failed');
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto backdrop-blur-sm" style={{ backgroundColor: 'rgba(0, 0, 0, 0.2)' }}>
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-7xl max-h-[95vh] flex flex-col my-4">
        {/* Header */}
        <div className="p-4 border-b flex justify-between items-center bg-emerald-50">
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-500 p-2 rounded-lg">
              {canEdit && editMode ? (
                <Edit2 className="w-5 h-5 text-white" />
              ) : (
                <Eye className="w-5 h-5 text-white" />
              )}
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800">
                {editMode ? 'Editing' : 'Viewing'}: {fileName}
              </h2>
              <p className="text-xs text-gray-600">
                {canEdit ? 'You can edit this document' : 'View only mode'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Action Buttons */}
            {canEdit && !editMode && (
              <button
                onClick={() => setEditMode(true)}
                className="flex items-center px-3 py-1.5 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                title="Enable edit mode"
              >
                <Edit2 className="w-4 h-4 mr-1" />
                Edit
              </button>
            )}

            {editMode && canEdit && (
              <>
                <button
                  onClick={addRow}
                  className="flex items-center px-3 py-1.5 text-sm bg-emerald-500 text-white rounded hover:bg-emerald-600 transition-colors"
                  title="Add row"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Row
                </button>
                <button
                  onClick={addColumn}
                  className="flex items-center px-3 py-1.5 text-sm bg-emerald-500 text-white rounded hover:bg-emerald-600 transition-colors"
                  title="Add column"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Column
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !hasChanges}
                  className="flex items-center px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Save className="w-4 h-4 mr-1" />
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button
                  onClick={handleCancel}
                  className="flex items-center px-3 py-1.5 text-sm bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
              </>
            )}

            {!editMode && (
              <>
                <button
                  onClick={handleDownload}
                  className="flex items-center px-3 py-1.5 text-sm bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                  title="Download Excel"
                >
                  <Download className="w-4 h-4 mr-1" />
                  Download
                </button>
                <button
                  onClick={handleExportToPDF}
                  className="flex items-center px-3 py-1.5 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                  title="Export as PDF"
                >
                  <FileDown className="w-4 h-4 mr-1" />
                  PDF
                </button>
              </>
            )}

            <button
              onClick={() => {
                if (hasChanges && editMode) {
                  if (window.confirm('You have unsaved changes. Close anyway?')) {
                    onClose();
                  }
                } else {
                  onClose();
                }
              }}
              className="flex items-center px-3 py-1.5 text-sm bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
            >
              <X className="w-4 h-4 mr-1" />
              Close
            </button>
          </div>
        </div>

        {/* Status Bar */}
        {hasChanges && editMode && (
          <div className="px-4 py-2 bg-yellow-50 border-b border-yellow-200">
            <p className="text-sm text-yellow-800 flex items-center">
              <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2 animate-pulse"></span>
              You have unsaved changes
            </p>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-auto p-4">
          {loading && (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
              <span className="ml-2">Loading...</span>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 px-6 py-4 rounded shadow-md">
              <div className="flex items-start">
                <div className="shrink-0">
                  <svg className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div className="ml-3 flex-1">
                  <p className="font-bold text-lg mb-2">Unable to Load File</p>
                  <p className="text-sm mb-3">{error}</p>
                  {error.includes('Authentication') && (
                    <div className="mt-3">
                      <button
                        onClick={() => window.location.href = '/'}
                        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors text-sm font-medium"
                      >
                        Go to Login Page
                      </button>
                      <p className="text-xs mt-2 text-red-600">Redirecting in 3 seconds...</p>
                    </div>
                  )}
                </div>
                <button
                  onClick={onClose}
                  className="shrink-0 ml-4 text-red-400 hover:text-red-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {!loading && !error && tableData.length > 0 && (
            <div className="overflow-auto">
              <table className="min-w-full border-collapse border border-gray-300 shadow-sm">
                <tbody>
                  {tableData.map((row, rowIndex) => (
                    <tr key={rowIndex} className={rowIndex === 0 ? 'bg-emerald-50' : rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                      {editMode && canEdit && (
                        <td className="border border-gray-300 p-1 bg-gray-100 text-center w-8">
                          <button
                            onClick={() => deleteRow(rowIndex)}
                            className="text-red-600 hover:text-red-800 p-1"
                            title="Delete row"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                      {row.map((cell, colIndex) => (
                        <td 
                          key={`${rowIndex}-${colIndex}`} 
                          className={`border border-gray-300 p-1 ${rowIndex === 0 ? 'font-semibold' : ''}`}
                        >
                          {editMode && canEdit ? (
                            <div className="relative">
                              {rowIndex === 0 && (
                                <button
                                  onClick={() => deleteColumn(colIndex)}
                                  className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-red-600 hover:text-red-800 bg-white rounded-full p-1 shadow-sm"
                                  title="Delete column"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                              <input
                                key={`input-${rowIndex}-${colIndex}`}
                                type="text"
                                value={cell || ''}
                                onChange={(e) => updateCell(rowIndex, colIndex, e.target.value)}
                                className="w-full min-w-[100px] px-2 py-1 border-0 focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded"
                                placeholder={rowIndex === 0 ? 'Header' : 'Value'}
                                autoComplete="off"
                              />
                            </div>
                          ) : (
                            <div className="px-2 py-1 min-w-[100px]">
                              {cell || <span className="text-gray-400">-</span>}
                            </div>
                          )}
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

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 flex justify-between items-center">
          <div className="text-sm text-gray-600">
            {tableData.length > 0 && (
              <span>
                {tableData.length} rows × {tableData[0]?.length || 0} columns
                {hasChanges && <span className="ml-2 text-yellow-600 font-medium">(Modified)</span>}
              </span>
            )}
          </div>
          <div className="text-xs text-gray-500">
            {canEdit ? (
              editMode ? (
                <span className="text-blue-600 font-medium">✏️ Edit Mode Active</span>
              ) : (
                <span>👁️ View Mode - Click Edit to modify</span>
              )
            ) : (
              <span>🔒 Read-only access</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditableExcelModal;