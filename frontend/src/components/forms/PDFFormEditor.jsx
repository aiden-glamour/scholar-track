import React, { useState, useEffect, useRef } from 'react';
import { X, Save, Download, ZoomIn, ZoomOut, RotateCw } from 'lucide-react';
import { PDFDocument } from 'pdf-lib';
import { Document, Page, pdfjs } from 'react-pdf';

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const PDFFormEditor = ({ 
  pdfUrl, 
  title = 'PDF Form Editor', 
  onSave, 
  onCancel,
  initialFormData = {},
  readOnly = false 
}) => {
  const [pdfFile, setPdfFile] = useState(null);
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.2);
  const [rotation, setRotation] = useState(0);
  const [formFields, setFormFields] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [pdfDoc, setPdfDoc] = useState(null);
  
  const canvasRef = useRef(null);

  useEffect(() => {
    if (pdfUrl) {
      loadPDF();
    }
  }, [pdfUrl]);

  useEffect(() => {
    if (initialFormData) {
      setFormFields(initialFormData);
    }
  }, [initialFormData]);

  const loadPDF = async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch the PDF file
      const response = await fetch(pdfUrl);
      const arrayBuffer = await response.arrayBuffer();
      
      // Load with pdf-lib for form field extraction
      const pdfDocument = await PDFDocument.load(arrayBuffer);
      setPdfDoc(pdfDocument);
      
      // Get form fields
      const form = pdfDocument.getForm();
      const fields = form.getFields();
      
      // Extract field information
      const fieldData = {};
      fields.forEach(field => {
        const fieldName = field.getName();
        const fieldType = field.constructor.name;
        
        try {
          if (fieldType === 'PDFTextField') {
            fieldData[fieldName] = {
              type: 'text',
              value: field.getText() || '',
              label: fieldName
            };
          } else if (fieldType === 'PDFCheckBox') {
            fieldData[fieldName] = {
              type: 'checkbox',
              value: field.isChecked(),
              label: fieldName
            };
          } else if (fieldType === 'PDFRadioGroup') {
            fieldData[fieldName] = {
              type: 'radio',
              value: field.getSelected() || '',
              options: field.getOptions(),
              label: fieldName
            };
          } else if (fieldType === 'PDFDropdown') {
            fieldData[fieldName] = {
              type: 'dropdown',
              value: field.getSelected()[0] || '',
              options: field.getOptions(),
              label: fieldName
            };
          }
        } catch (err) {
          console.warn(`Could not read field ${fieldName}:`, err);
        }
      });
      
      setFormFields(fieldData);
      
      // Set file for react-pdf viewer
      setPdfFile(arrayBuffer);
      
    } catch (err) {
      console.error('Error loading PDF:', err);
      setError('Failed to load PDF form. Please check the file format.');
    } finally {
      setLoading(false);
    }
  };

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
  };

  const updateField = (fieldName, value) => {
    setFormFields(prev => ({
      ...prev,
      [fieldName]: {
        ...prev[fieldName],
        value: value
      }
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Create a copy of the PDF document
      const pdfDocCopy = await PDFDocument.load(await pdfDoc.save());
      const form = pdfDocCopy.getForm();
      
      // Fill in the form fields
      Object.keys(formFields).forEach(fieldName => {
        try {
          const field = form.getField(fieldName);
          const fieldData = formFields[fieldName];
          
          if (fieldData.type === 'text') {
            field.setText(String(fieldData.value || ''));
          } else if (fieldData.type === 'checkbox') {
            if (fieldData.value) {
              field.check();
            } else {
              field.uncheck();
            }
          } else if (fieldData.type === 'radio') {
            if (fieldData.value) {
              field.select(fieldData.value);
            }
          } else if (fieldData.type === 'dropdown') {
            if (fieldData.value) {
              field.select(fieldData.value);
            }
          }
        } catch (err) {
          console.warn(`Could not set field ${fieldName}:`, err);
        }
      });
      
      // Flatten the form (optional - makes fields non-editable)
      // form.flatten();
      
      // Save the PDF
      const pdfBytes = await pdfDocCopy.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      
      if (onSave) {
        onSave(blob, formFields);
      }
      
    } catch (err) {
      console.error('Error saving PDF:', err);
      setError('Failed to save PDF form.');
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = async () => {
    try {
      const pdfDocCopy = await PDFDocument.load(await pdfDoc.save());
      const form = pdfDocCopy.getForm();
      
      // Fill in the form fields
      Object.keys(formFields).forEach(fieldName => {
        try {
          const field = form.getField(fieldName);
          const fieldData = formFields[fieldName];
          
          if (fieldData.type === 'text') {
            field.setText(String(fieldData.value || ''));
          } else if (fieldData.type === 'checkbox') {
            if (fieldData.value) {
              field.check();
            } else {
              field.uncheck();
            }
          }
        } catch (err) {
          console.warn(`Could not set field ${fieldName}:`, err);
        }
      });
      
      const pdfBytes = await pdfDocCopy.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error downloading PDF:', err);
      setError('Failed to download PDF.');
    }
  };

  const zoomIn = () => setScale(prev => Math.min(prev + 0.2, 3));
  const zoomOut = () => setScale(prev => Math.max(prev - 0.2, 0.5));
  const rotate = () => setRotation(prev => (prev + 90) % 360);

  const renderFormFields = () => {
    const fieldEntries = Object.entries(formFields);
    
    if (fieldEntries.length === 0) {
      return (
        <div className="text-center py-8 text-gray-500">
          <p className="mb-2">No editable fields found in this PDF.</p>
          <p className="text-sm">You can still view and download the PDF.</p>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {fieldEntries.map(([fieldName, fieldData]) => (
          <div key={fieldName} className="border-b border-gray-200 pb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {fieldData.label || fieldName}
            </label>
            
            {fieldData.type === 'text' && (
              <input
                type="text"
                value={fieldData.value || ''}
                onChange={(e) => updateField(fieldName, e.target.value)}
                disabled={readOnly}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                placeholder={`Enter ${fieldData.label || fieldName}`}
              />
            )}
            
            {fieldData.type === 'checkbox' && (
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={fieldData.value || false}
                  onChange={(e) => updateField(fieldName, e.target.checked)}
                  disabled={readOnly}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:cursor-not-allowed"
                />
                <span className="ml-2 text-sm text-gray-600">
                  {fieldData.value ? 'Checked' : 'Unchecked'}
                </span>
              </div>
            )}
            
            {fieldData.type === 'radio' && (
              <div className="space-y-2">
                {fieldData.options?.map((option) => (
                  <label key={option} className="flex items-center">
                    <input
                      type="radio"
                      name={fieldName}
                      value={option}
                      checked={fieldData.value === option}
                      onChange={(e) => updateField(fieldName, e.target.value)}
                      disabled={readOnly}
                      className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 disabled:cursor-not-allowed"
                    />
                    <span className="ml-2 text-sm text-gray-600">{option}</span>
                  </label>
                ))}
              </div>
            )}
            
            {fieldData.type === 'dropdown' && (
              <select
                value={fieldData.value || ''}
                onChange={(e) => updateField(fieldName, e.target.value)}
                disabled={readOnly}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                <option value="">Select an option</option>
                {fieldData.options?.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            )}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full h-full max-w-7xl max-h-[95vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-linear-to-r from-blue-500 to-blue-600">
          <div className="flex items-center gap-3">
            <div className="w-2 h-8 bg-white rounded"></div>
            <h2 className="text-xl font-bold text-white">{title}</h2>
          </div>
          <button
            onClick={onCancel}
            className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between px-6 py-3 border-b bg-gray-50">
          <div className="flex items-center gap-2">
            <button
              onClick={zoomOut}
              className="p-2 hover:bg-gray-200 rounded transition-colors"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-sm font-medium px-2">{Math.round(scale * 100)}%</span>
            <button
              onClick={zoomIn}
              className="p-2 hover:bg-gray-200 rounded transition-colors"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={rotate}
              className="p-2 hover:bg-gray-200 rounded transition-colors ml-2"
              title="Rotate"
            >
              <RotateCw className="w-4 h-4" />
            </button>
            
            {numPages && (
              <div className="ml-4 text-sm text-gray-600">
                Page {pageNumber} of {numPages}
              </div>
            )}
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-300 rounded hover:bg-gray-50 text-sm"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
          </div>
        </div>

        {/* Main Content - Split View */}
        <div className="flex-1 flex overflow-hidden">
          {/* PDF Viewer - Left Side */}
          <div className="flex-1 overflow-auto bg-gray-200 p-4">
            {loading && (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                  <p className="mt-4 text-gray-600">Loading PDF...</p>
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-center justify-center h-full">
                <div className="bg-red-50 border border-red-200 text-red-800 px-6 py-4 rounded-lg max-w-md">
                  <p className="font-semibold mb-2">Error</p>
                  <p>{error}</p>
                </div>
              </div>
            )}

            {!loading && !error && pdfFile && (
              <div className="flex justify-center">
                <Document
                  file={pdfFile}
                  onLoadSuccess={onDocumentLoadSuccess}
                  loading={<div>Loading PDF...</div>}
                  error={<div>Failed to load PDF</div>}
                >
                  <Page
                    pageNumber={pageNumber}
                    scale={scale}
                    rotate={rotation}
                    renderTextLayer={true}
                    renderAnnotationLayer={true}
                  />
                </Document>
              </div>
            )}

            {/* Page Navigation */}
            {numPages && numPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-4">
                <button
                  onClick={() => setPageNumber(prev => Math.max(prev - 1, 1))}
                  disabled={pageNumber <= 1}
                  className="px-4 py-2 bg-white border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPageNumber(prev => Math.min(prev + 1, numPages))}
                  disabled={pageNumber >= numPages}
                  className="px-4 py-2 bg-white border border-gray-300 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}
          </div>

          {/* Form Fields Editor - Right Side */}
          <div className="w-96 border-l bg-white overflow-y-auto">
            <div className="p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <span>📝</span>
                Form Fields
              </h3>
              
              {renderFormFields()}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-6 py-4 border-t bg-gray-50">
          <div className="text-sm text-gray-500">
            {saving ? '💾 Saving...' : readOnly ? '🔒 Read-only mode' : '✏️ Edit mode'}
          </div>
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            {!readOnly && (
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Form'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PDFFormEditor;
