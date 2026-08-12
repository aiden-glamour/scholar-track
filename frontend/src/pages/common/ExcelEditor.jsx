import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Download, Upload, Edit2, Save, Plus, Trash2, FileDown } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const ExcelEditor = () => {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [uploading, setUploading] = useState(false);

  const user = JSON.parse(localStorage.getItem('user'));

  // Fetch all uploaded Excel files
  const fetchFiles = async () => {
    try {
      const response = await api.get('/excel');
      setFiles(response.data.data.data || []);
    } catch (error) {
      console.error('Error fetching files:', error);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, []);

  // Upload new Excel file
  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('user_id', user?.id);
    formData.append('type', 'excel_document');

    setUploading(true);
    try {
      await api.post('/excel/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('File uploaded successfully');
      fetchFiles();
    } catch (error) {
      console.error('Upload error:', error);
      alert('Upload failed: ' + (error.response?.data?.message || error.message));
    } finally {
      setUploading(false);
    }
  };

  // Load Excel data for editing
  const loadFileData = async (fileId) => {
    setLoading(true);
    try {
      const response = await api.get(`/excel/${fileId}/data`);
      const data = response.data.data;
      
      // Convert formatted data to simple array for editing
      const simpleData = data.map(row => 
        row.map(cell => cell.value || cell)
      );
      
      setTableData(simpleData);
      setSelectedFile(fileId);
      setEditing(false);
    } catch (error) {
      console.error('Error loading file:', error);
      alert('Failed to load file');
    } finally {
      setLoading(false);
    }
  };

  // Update cell value
  const updateCell = (rowIndex, colIndex, value) => {
    const newData = [...tableData];
    if (!newData[rowIndex]) newData[rowIndex] = [];
    newData[rowIndex][colIndex] = value;
    setTableData(newData);
  };

  // Add new row
  const addRow = () => {
    const cols = tableData[0]?.length || 5;
    setTableData([...tableData, Array(cols).fill('')]);
  };

  // Delete row
  const deleteRow = (index) => {
    if (window.confirm('Delete this row?')) {
      setTableData(tableData.filter((_, i) => i !== index));
    }
  };

  // Add new column
  const addColumn = () => {
    setTableData(tableData.map(row => [...row, '']));
  };

  // Delete column
  const deleteColumn = (colIndex) => {
    if (window.confirm('Delete this column?')) {
      setTableData(tableData.map(row => row.filter((_, i) => i !== colIndex)));
    }
  };

  // Save changes
  const saveChanges = async () => {
    if (!selectedFile) return;

    setLoading(true);
    try {
      await api.put(`/excel/${selectedFile}/data`, {
        data: tableData,
        user_id: user?.id
      });
      alert('Changes saved successfully');
      setEditing(false);
    } catch (error) {
      console.error('Save error:', error);
      alert('Failed to save changes');
    } finally {
      setLoading(false);
    }
  };

  // Download as Excel
  const downloadExcel = async (fileId) => {
    try {
      const exportLog = files.find(f => f.id === fileId);
      const filePath = exportLog?.meta?.local_path;
      
      if (filePath) {
        const response = await api.get(`/exports/${fileId}/download`, {
          responseType: 'blob'
        });
        
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', exportLog.meta.original_filename || 'document.xlsx');
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Download error:', error);
      alert('Download failed');
    }
  };

  // Export to PDF
  const exportToPDF = async () => {
    if (!selectedFile) return;

    try {
      const response = await api.get(`/excel/${selectedFile}/pdf`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `document_${Date.now()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      // Fallback: Generate PDF from current table data using jsPDF
      try {
        const doc = new jsPDF();
        doc.autoTable({
          head: [tableData[0]],
          body: tableData.slice(1),
          styles: { fontSize: 8 },
          headStyles: { fillColor: [41, 128, 185] }
        });
        doc.save(`document_${Date.now()}.pdf`);
      } catch (pdfError) {
        console.error('PDF export error:', pdfError);
        alert('PDF export failed');
      }
    }
  };

  // Delete file
  const deleteFile = async (fileId) => {
    if (!window.confirm('Are you sure you want to delete this file?')) return;

    try {
      await api.delete(`/excel/${fileId}`);
      alert('File deleted successfully');
      setSelectedFile(null);
      setTableData([]);
      fetchFiles();
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete file');
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-4">Excel File Manager</h1>
        
        {/* Upload Section */}
        <div className="bg-white p-4 rounded-lg shadow mb-4">
          <label className="flex items-center justify-center w-full p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 cursor-pointer">
            <Upload className="w-6 h-6 mr-2 text-gray-600" />
            <span className="text-gray-600">
              {uploading ? 'Uploading...' : 'Click to upload Excel file (.xlsx, .xls, .csv)'}
            </span>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>

        {/* File List */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="p-4 border-b">
            <h2 className="text-lg font-semibold">Your Files</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Filename</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Uploaded</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {files.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="px-6 py-4 text-center text-gray-500">
                      No files uploaded yet
                    </td>
                  </tr>
                ) : (
                  files.map((file) => (
                    <tr key={file.id} className={selectedFile === file.id ? 'bg-blue-50' : ''}>
                      <td className="px-6 py-4">
                        {file.meta?.original_filename || 'Unknown'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(file.created_at).toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => loadFileData(file.id)}
                            className="flex items-center px-2 py-1 text-sm bg-blue-100 text-blue-600 rounded hover:bg-blue-200"
                            title="View/Edit"
                          >
                            <Edit2 className="w-4 h-4 mr-1" />
                            Edit
                          </button>
                          <button
                            onClick={() => downloadExcel(file.id)}
                            className="flex items-center px-2 py-1 text-sm bg-green-100 text-green-600 rounded hover:bg-green-200"
                            title="Download Excel"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => deleteFile(file.id)}
                            className="flex items-center px-2 py-1 text-sm bg-red-100 text-red-600 rounded hover:bg-red-200"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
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

        {/* Editor Section */}
        {selectedFile && tableData.length > 0 && (
          <div className="bg-white rounded-lg shadow">
            <div className="p-4 border-b flex justify-between items-center">
              <h2 className="text-lg font-semibold">Excel Editor</h2>
              <div className="flex space-x-2">
                {editing ? (
                  <>
                    <button
                      onClick={addRow}
                      className="flex items-center px-3 py-1.5 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add Row
                    </button>
                    <button
                      onClick={addColumn}
                      className="flex items-center px-3 py-1.5 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                      <Plus className="w-4 h-4 mr-1" />
                      Add Column
                    </button>
                    <button
                      onClick={saveChanges}
                      disabled={loading}
                      className="flex items-center px-3 py-1.5 text-sm bg-emerald-500 text-white rounded hover:bg-emerald-600 disabled:opacity-50"
                    >
                      <Save className="w-4 h-4 mr-1" />
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      onClick={() => setEditing(false)}
                      className="px-3 py-1.5 text-sm bg-gray-500 text-white rounded hover:bg-gray-600"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => setEditing(true)}
                      className="flex items-center px-3 py-1.5 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
                    >
                      <Edit2 className="w-4 h-4 mr-1" />
                      Edit Mode
                    </button>
                    <button
                      onClick={exportToPDF}
                      className="flex items-center px-3 py-1.5 text-sm bg-red-500 text-white rounded hover:bg-red-600"
                    >
                      <FileDown className="w-4 h-4 mr-1" />
                      Export to PDF
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="p-4 overflow-x-auto">
              <table className="min-w-full border-collapse border border-gray-300">
                <tbody>
                  {tableData.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {editing && (
                        <td className="border border-gray-300 p-1 bg-gray-50 text-center">
                          <button
                            onClick={() => deleteRow(rowIndex)}
                            className="text-red-600 hover:text-red-800"
                            title="Delete row"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      )}
                      {row.map((cell, colIndex) => (
                        <td key={colIndex} className="border border-gray-300 p-1">
                          {editing ? (
                            <div className="relative">
                              {rowIndex === 0 && (
                                <button
                                  onClick={() => deleteColumn(colIndex)}
                                  className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-red-600 hover:text-red-800"
                                  title="Delete column"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              )}
                              <input
                                type="text"
                                value={cell || ''}
                                onChange={(e) => updateCell(rowIndex, colIndex, e.target.value)}
                                className="w-full px-2 py-1 border-0 focus:outline-none focus:ring-1 focus:ring-blue-500"
                              />
                            </div>
                          ) : (
                            <div className="px-2 py-1">{cell || ''}</div>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExcelEditor;