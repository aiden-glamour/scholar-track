import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { X, Save, Download, ZoomIn, ZoomOut, RotateCw, Plus, Trash2, Type, CheckSquare, MousePointer } from 'lucide-react';
import { PDFDocument, rgb } from 'pdf-lib';
import { Document, Page, pdfjs } from 'react-pdf';
import { useToast } from '../../contexts/ToastContext';

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

const PDFFormEditorManual = ({ 
  pdfUrl, 
  title = 'PDF Form Editor', 
  onSave, 
  onCancel,
  initialFormData = {},
  readOnly = false 
}) => {
  const toast = useToast();
  const [pdfFile, setPdfFile] = useState(null);
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.2);
  const [rotation, setRotation] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [pdfDoc, setPdfDoc] = useState(null);
  
  // Manual field management
  const [manualFields, setManualFields] = useState({});
  const [addFieldMode, setAddFieldMode] = useState(null); // 'text' | 'checkbox' | null
  const [selectedField, setSelectedField] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  
  const pdfContainerRef = useRef(null);
  const pageRef = useRef(null);

  useEffect(() => {
    if (pdfUrl) {
      loadPDF();
    }
  }, [pdfUrl]);

  useEffect(() => {
    if (initialFormData && Object.keys(initialFormData).length > 0) {
      setManualFields(initialFormData);
    }
  }, [initialFormData]);

  const loadPDF = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(pdfUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch PDF: ${response.statusText}`);
      }
      const arrayBuffer = await response.arrayBuffer();
      
      const pdfDocument = await PDFDocument.load(arrayBuffer);
      setPdfDoc(pdfDocument);
      setPdfFile(arrayBuffer);
      
    } catch (err) {
      console.error('Error loading PDF:', err);
      const errorMsg = 'Failed to load PDF form. Please check the file format.';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
  };

  const handlePDFClick = (e) => {
    if (!addFieldMode || readOnly) return;
    
    const container = pdfContainerRef.current;
    const rect = container.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    const fieldId = `field_${Date.now()}`;
    const newField = {
      id: fieldId,
      type: addFieldMode,
      page: pageNumber,
      x: x,
      y: y,
      width: addFieldMode === 'checkbox' ? 3 : 20,
      height: addFieldMode === 'checkbox' ? 3 : 4,
      value: addFieldMode === 'checkbox' ? false : '',
      label: `Field ${Object.keys(manualFields).length + 1}`,
      fontSize: 12
    };
    
    setManualFields(prev => ({
      ...prev,
      [fieldId]: newField
    }));
    
    setAddFieldMode(null);
  };

  const updateFieldValue = useCallback((fieldId, value) => {
    setManualFields(prev => ({
      ...prev,
      [fieldId]: {
        ...prev[fieldId],
        value: value
      }
    }));
  }, []);

  const updateFieldLabel = useCallback((fieldId, label) => {
    setManualFields(prev => ({
      ...prev,
      [fieldId]: {
        ...prev[fieldId],
        label: label
      }
    }));
  }, []);

  const deleteField = useCallback((fieldId) => {
    setManualFields(prev => {
      const newFields = { ...prev };
      delete newFields[fieldId];
      return newFields;
    });
    setSelectedField(current => current === fieldId ? null : current);
  }, []);

  const startDrag = (e, fieldId) => {
    if (readOnly) return;
    e.stopPropagation();
    setIsDragging(true);
    setSelectedField(fieldId);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleDrag = (e) => {
    if (!isDragging || !selectedField) return;
    
    const container = pdfContainerRef.current;
    const rect = container.getBoundingClientRect();
    const deltaX = ((e.clientX - dragStart.x) / rect.width) * 100;
    const deltaY = ((e.clientY - dragStart.y) / rect.height) * 100;
    
    setManualFields(prev => ({
      ...prev,
      [selectedField]: {
        ...prev[selectedField],
        x: Math.max(0, Math.min(95, prev[selectedField].x + deltaX)),
        y: Math.max(0, Math.min(95, prev[selectedField].y + deltaY))
      }
    }));
    
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const stopDrag = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleDrag);
      window.addEventListener('mouseup', stopDrag);
      return () => {
        window.removeEventListener('mousemove', handleDrag);
        window.removeEventListener('mouseup', stopDrag);
      };
    }
  }, [isDragging, selectedField, dragStart]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const pdfDocCopy = await PDFDocument.load(await pdfDoc.save());
      const pages = pdfDocCopy.getPages();
      
      // Draw fields on PDF
      Object.values(manualFields).forEach(field => {
        if (field.page > pages.length) return;
        
        const page = pages[field.page - 1];
        const { width: pageWidth, height: pageHeight } = page.getSize();
        
        // Convert percentage to actual coordinates
        const x = (field.x / 100) * pageWidth;
        const y = pageHeight - ((field.y / 100) * pageHeight); // PDF coordinates are from bottom
        const fieldWidth = (field.width / 100) * pageWidth;
        const fieldHeight = (field.height / 100) * pageHeight;
        
        if (field.type === 'text' && field.value) {
          page.drawText(String(field.value), {
            x: x,
            y: y - field.fontSize,
            size: field.fontSize,
            color: rgb(0, 0, 0),
          });
        } else if (field.type === 'checkbox') {
          // Draw checkbox border
          page.drawRectangle({
            x: x,
            y: y - fieldHeight,
            width: fieldWidth,
            height: fieldHeight,
            borderColor: rgb(0, 0, 0),
            borderWidth: 1,
          });
          
          // Draw check if checked (using X instead of checkmark for WinAnsi compatibility)
          if (field.value) {
            page.drawText('X', {
              x: x + fieldWidth * 0.25,
              y: y - fieldHeight * 0.75,
              size: field.fontSize,
              color: rgb(0, 0, 0),
            });
          }
        }
      });
      
      const pdfBytes = await pdfDocCopy.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      
      if (onSave) {
        onSave(blob, manualFields);
      }
      
      toast.success('PDF form saved successfully!');
      
    } catch (err) {
      console.error('Error saving PDF:', err);
      setError('Failed to save PDF form.');
      toast.error(`Failed to save PDF form: ${err.message || 'Unknown error'}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = async () => {
    try {
      const pdfDocCopy = await PDFDocument.load(await pdfDoc.save());
      const pages = pdfDocCopy.getPages();
      
      Object.values(manualFields).forEach(field => {
        if (field.page > pages.length) return;
        
        const page = pages[field.page - 1];
        const { width: pageWidth, height: pageHeight } = page.getSize();
        
        const x = (field.x / 100) * pageWidth;
        const y = pageHeight - ((field.y / 100) * pageHeight);
        const fieldWidth = (field.width / 100) * pageWidth;
        const fieldHeight = (field.height / 100) * pageHeight;
        
        if (field.type === 'text' && field.value) {
          page.drawText(String(field.value), {
            x: x,
            y: y - field.fontSize,
            size: field.fontSize,
            color: rgb(0, 0, 0),
          });
        } else if (field.type === 'checkbox') {
          page.drawRectangle({
            x: x,
            y: y - fieldHeight,
            width: fieldWidth,
            height: fieldHeight,
            borderColor: rgb(0, 0, 0),
            borderWidth: 1,
          });
          
          if (field.value) {
            page.drawText('✓', {
              x: x + 2,
              y: y - fieldHeight + 2,
              size: field.fontSize,
              color: rgb(0, 0, 0),
            });
          }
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

  const currentPageFields = useMemo(() => {
    return Object.entries(manualFields).filter(
      ([_, field]) => field.page === pageNumber
    );
  }, [manualFields, pageNumber]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm" style={{ backgroundColor: 'rgba(0, 0, 0, 0.2)' }}>
      <div className="bg-white rounded-lg shadow-2xl w-full h-full max-w-7xl max-h-[95vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-blue-600">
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
            {!readOnly && (
              <>
                <button
                  onClick={() => setAddFieldMode(addFieldMode === 'text' ? null : 'text')}
                  className={`flex items-center gap-2 px-3 py-2 rounded text-sm ${
                    addFieldMode === 'text' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-white border border-gray-300 hover:bg-gray-50'
                  }`}
                  title="Add Text Field"
                >
                  <Type className="w-4 h-4" />
                  Text Field
                </button>
                <button
                  onClick={() => setAddFieldMode(addFieldMode === 'checkbox' ? null : 'checkbox')}
                  className={`flex items-center gap-2 px-3 py-2 rounded text-sm ${
                    addFieldMode === 'checkbox' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-white border border-gray-300 hover:bg-gray-50'
                  }`}
                  title="Add Checkbox"
                >
                  <CheckSquare className="w-4 h-4" />
                  Checkbox
                </button>
              </>
            )}
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-300 rounded hover:bg-gray-50 text-sm"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
          </div>
        </div>

        {addFieldMode && (
          <div className="px-6 py-2 bg-blue-50 border-b border-blue-200 text-sm text-blue-800">
            <MousePointer className="w-4 h-4 inline mr-2" />
            Click on the PDF to place a {addFieldMode === 'text' ? 'text field' : 'checkbox'}. Click the button again to cancel.
          </div>
        )}

        {/* Main Content - Split View */}
        <div className="flex-1 flex overflow-hidden">
          {/* PDF Viewer with Overlay - Left Side */}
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
                <div 
                  ref={pdfContainerRef}
                  className="relative inline-block"
                  onClick={handlePDFClick}
                  style={{ cursor: addFieldMode ? 'crosshair' : 'default' }}
                >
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
                      renderTextLayer={false}
                      renderAnnotationLayer={false}
                      inputRef={pageRef}
                    />
                  </Document>
                  
                  {/* Overlay fields */}
                  {currentPageFields.map(([fieldId, field]) => (
                    <div
                      key={fieldId}
                      className={`absolute ${
                        selectedField === fieldId ? 'ring-2 ring-blue-500' : ''
                      }`}
                      style={{
                        left: `${field.x}%`,
                        top: `${field.y}%`,
                        width: `${field.width}%`,
                        height: `${field.height}%`,
                        cursor: readOnly ? 'default' : 'move'
                      }}
                      onMouseDown={(e) => startDrag(e, fieldId)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedField(fieldId);
                      }}
                    >
                      {field.type === 'text' ? (
                        <input
                          key={`field-input-${fieldId}`}
                          type="text"
                          value={field.value || ''}
                          onChange={(e) => {
                            e.stopPropagation();
                            updateFieldValue(fieldId, e.target.value);
                          }}
                          disabled={readOnly}
                          className="w-full h-full px-1 text-xs border border-blue-400 bg-white bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder={field.label}
                          onClick={(e) => e.stopPropagation()}
                          autoComplete="off"
                        />
                      ) : (
                        <div 
                          className="w-full h-full border-2 border-blue-400 bg-white bg-opacity-90 flex items-center justify-center cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!readOnly) {
                              updateFieldValue(fieldId, !field.value);
                            }
                          }}
                        >
                          {field.value && <span className="text-blue-600 font-bold">✓</span>}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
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

          {/* Form Fields Manager - Right Side */}
          <div className="w-96 border-l bg-white overflow-y-auto">
            <div className="p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <span>📝</span>
                Form Fields ({Object.keys(manualFields).length})
              </h3>
              
              {Object.keys(manualFields).length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p className="mb-2">No fields added yet.</p>
                  <p className="text-sm">Click "Text Field" or "Checkbox" button, then click on the PDF to add fields.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {Object.entries(manualFields)
                    .sort((a, b) => a[1].page - b[1].page)
                    .map(([fieldId, field]) => (
                    <div 
                      key={fieldId} 
                      className={`border rounded-lg p-3 ${
                        selectedField === fieldId ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                      }`}
                      onClick={() => {
                        setSelectedField(fieldId);
                        setPageNumber(field.page);
                      }}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <input
                            type="text"
                            value={field.label}
                            onChange={(e) => updateFieldLabel(fieldId, e.target.value)}
                            disabled={readOnly}
                            className="w-full text-sm font-medium border-0 border-b border-transparent hover:border-gray-300 focus:border-blue-500 focus:outline-none bg-transparent disabled:cursor-not-allowed"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            {field.type === 'text' ? '📝 Text' : '☑️ Checkbox'} • Page {field.page}
                          </p>
                        </div>
                        {!readOnly && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteField(fieldId);
                            }}
                            className="text-red-500 hover:text-red-700 p-1"
                            title="Delete field"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      
                      {field.type === 'text' ? (
                        <input
                          type="text"
                          value={field.value || ''}
                          onChange={(e) => updateFieldValue(fieldId, e.target.value)}
                          disabled={readOnly}
                          className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100"
                          placeholder="Enter value"
                        />
                      ) : (
                        <div className="flex items-center">
                          <input
                            type="checkbox"
                            checked={field.value || false}
                            onChange={(e) => updateFieldValue(fieldId, e.target.checked)}
                            disabled={readOnly}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <span className="ml-2 text-sm text-gray-600">
                            {field.value ? 'Checked' : 'Unchecked'}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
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

export default PDFFormEditorManual;
