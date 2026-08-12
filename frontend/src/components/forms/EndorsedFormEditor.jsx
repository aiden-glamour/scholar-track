import React, { useEffect, useState, useRef } from 'react';
import api from '../../api/axios';
import EditableTable from '../common/EditableTable';
import { X } from 'lucide-react';

const useDebouncedCallback = (cb, delay) => {
  const timer = useRef(null);
  return (...args) => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => cb(...args), delay);
  };
}

const EndorsedFormEditor = ({ formId: propFormId, onSaved, initialData = null, onClose = null, title: propTitle = 'Endorsed List of Applications', onSave = null, onCancel = null }) => {
  const [formId, setFormId] = useState(propFormId || null);
  const [title, setTitle] = useState(propTitle);
  // Default to a 10-column header + one empty row so users can type immediately
  const defaultHeader = ['SEQ','STUDENT ID','STUDENT NAME','PROFILE','ADDRESS','CONTACT','EMAIL','REMARKS','REFERENCE','NOTES'];
  const [tableData, setTableData] = useState([defaultHeader, new Array(defaultHeader.length).fill('')]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (formId) loadForm(formId);
    else if (initialData) {
      // ensure initialData has header + at least one data row
      const cloned = initialData.map(r => Array.isArray(r) ? [...r] : []);
      if (cloned.length === 0) {
        cloned.push(defaultHeader);
        cloned.push(new Array(defaultHeader.length).fill(''));
      } else if (cloned.length === 1) {
        // only header provided -> add empty row
        const cols = cloned[0].length || defaultHeader.length;
        // normalize header to default if too short
        if (cloned[0].length < defaultHeader.length) {
          const header = [...cloned[0], ...defaultHeader.slice(cloned[0].length)];
          cloned[0] = header;
        }
        cloned.push(new Array(cols).fill(''));
      }
      setTableData(cloned);
    }
  }, [formId, initialData]);

  const loadForm = async (id) => {
    setLoading(true);
    try {
      const res = await api.get(`/endorsed-forms/${id}`);
      const f = res.data.data;
      setTitle(f.title || title);
      setTableData(f.data && f.data.length ? f.data : tableData);
    } catch (err) {
      setError('Failed to load form');
    } finally {
      setLoading(false);
    }
  };

  const saveForm = async (opts = {}) => {
    setSaving(true);
    try {
      if (!formId) {
        // create
        const payload = { title, data: tableData };
        const res = await api.post('/endorsed-forms', payload);
        setFormId(res.data.data.id);
        if (onSaved) onSaved(res.data.data);
      } else {
        const payload = { title, data: tableData };
        await api.put(`/endorsed-forms/${formId}`, payload);
        if (onSaved) onSaved({ id: formId });
      }
    } catch (err) {
      console.error(err);
      setError('Save failed');
    } finally {
      setSaving(false);
    }
  };

  const debouncedSave = useDebouncedCallback(() => saveForm(), 1200);

  // update handler used by EditableTable's onChange (autosave is handled there too)
  const handleTableChange = (newData) => {
    setTableData(newData);
    // keep existing save semantics: debounce final save
    debouncedSave();
  };

  const deleteRow = (idx) => {
    const copy = tableData.filter((_, i) => i !== idx);
    setTableData(copy.length ? copy : [['']]);
    debouncedSave();
  };

  const handleSubmit = async () => {
    if (!formId) await saveForm();
    try {
      await api.post(`/endorsed-forms/${formId}/submit`);
      alert('Form submitted to director');
      if (onClose) onClose();
    } catch (err) {
      console.error(err);
      alert('Submit failed');
    }
  };

  const handleTemplateUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('title', title);
    fd.append('template', file);
    setLoading(true);
    try {
      const res = await api.post('/endorsed-forms', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      const f = res.data.data;
      setFormId(f.id);
      setTableData(f.data && f.data.length ? f.data : tableData);
      if (onSaved) onSaved(f);
    } catch (err) {
      console.error(err);
      setError('Template upload failed');
    } finally {
      setLoading(false);
    }
  };

  const exportXlsx = async () => {
    if (!formId) {
      alert('Save the form before exporting');
      return;
    }
    try {
      const res = await api.get(`/endorsed-forms/${formId}/export`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `endorsed_form_${formId}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error(err);
      alert('Export failed');
    }
  };

  // Handle save button click - if onSave prop provided (for billing), use it; otherwise use existing logic
  const handleSaveClick = async () => {
    if (onSave) {
      // For billing workflow - pass table data to parent
      onSave(tableData);
    } else {
      // For endorsed forms workflow - save to backend
      await saveForm();
      if (onClose) onClose();
    }
  };

  const handleCancelClick = () => {
    if (onCancel) {
      onCancel();
    } else if (onClose) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full h-full max-w-7xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-linear-to-r from-emerald-500 to-emerald-600">
          <div className="flex items-center gap-3">
            <div className="w-2 h-8 bg-white rounded"></div>
            <h2 className="text-xl font-bold text-white">{title}</h2>
          </div>
          <button
            onClick={handleCancelClick}
            className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between px-6 py-3 border-b bg-gray-50">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 font-medium">Excel-like Editor</span>
            <span className="text-xs text-gray-400">• Auto-saves changes</span>
          </div>
          <div className="flex gap-2">
            {!onSave && (
              <>
                <label className="px-3 py-2 bg-white border border-gray-300 rounded cursor-pointer hover:bg-gray-50 text-sm">
                  📁 Upload Template
                  <input type="file" accept=".xlsx,.xls,.csv" onChange={handleTemplateUpload} className="hidden" />
                </label>
                <button onClick={exportXlsx} className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">
                  📥 Export .xlsx
                </button>
                <button onClick={handleSubmit} className="px-3 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 text-sm">
                  ✉️ Send to Director
                </button>
              </>
            )}
          </div>
        </div>

        {/* Loading/Error States */}
        {loading && (
          <div className="py-8 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
            <p className="mt-2 text-gray-600">Loading...</p>
          </div>
        )}

        {error && (
          <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 text-red-800 rounded">
            {error}
          </div>
        )}

        {/* Table Content - Excel-like */}
        <div className="flex-1 overflow-hidden px-6 py-4">
          <div className="h-full overflow-auto border-2 border-gray-300 rounded-lg shadow-inner bg-gray-50">
            <EditableTable
              initialData={tableData}
              onChange={handleTableChange}
              autosaveDelay={1200}
              maxCols={50}
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-6 py-4 border-t bg-gray-50">
          <div className="text-sm text-gray-500">
            {saving ? '💾 Saving...' : '✓ All changes saved automatically'}
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleCancelClick}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveClick}
              disabled={saving}
              className="px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving...' : onSave ? 'Save Billing' : 'Save Form'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EndorsedFormEditor;
