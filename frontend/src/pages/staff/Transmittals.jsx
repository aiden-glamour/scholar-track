import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import EndorsedFormEditor from '../../components/forms/EndorsedFormEditor';
import * as XLSX from 'xlsx';
import { useToast } from '../../contexts/ToastContext';

export default function Endorsement() {
  const toast = useToast();
  const [applications, setApplications] = useState([]);
  const [selected, setSelected] = useState([]);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [editorInitialData, setEditorInitialData] = useState(null);
  const [editingFormId, setEditingFormId] = useState(null);
  const [endorsedForms, setEndorsedForms] = useState([]);
  const [loadingForms, setLoadingForms] = useState(false);
  const [fetchError, setFetchError] = useState(null);
  const [desiredRows, setDesiredRows] = useState(10);
  const [transmittals, setTransmittals] = useState([]);
  const [loadingTransmittals, setLoadingTransmittals] = useState(false);
  const [selectedForms, setSelectedForms] = useState([]);
  
  // Modal states
  const [modal, setModal] = useState({ open: false, title: '', message: '', type: 'info', onConfirm: null });
  
  
  const showModal = (title, message, type = 'info', onConfirm = null) => {
    setModal({ open: true, title, message, type, onConfirm });
  };

  const closeModal = () => {
    setModal({ open: false, title: '', message: '', type: 'info', onConfirm: null });
  };

  const fetchEndorsements = async () => {
    setLoadingTransmittals(true);
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const res = await api.get(`/transmittals?user_id=${user?.id || ''}`);
      const data = res.data?.data || [];
      setTransmittals(data);
    } catch (err) {
      console.error('Failed to fetch transmittals', err);
    } finally {
      setLoadingTransmittals(false);
    }
  };

  const fetchEndorsedForms = async () => {
    setLoadingForms(true);
    setFetchError(null);
    try {
      // quick client-side auth preflight: avoid unauthenticated calls
      const token = localStorage.getItem('token');
      if (!token) {
        setFetchError('Not authenticated — please sign in to see your forms.');
        setEndorsedForms([]);
        return;
      }
      const res = await api.get('/endorsed-forms');
      // Normalize response to an array — some endpoints return { data: [...] } while others may return an object
      const maybeData = res?.data?.data ?? res?.data;
      if (Array.isArray(maybeData)) {
        setEndorsedForms(maybeData);
      } else if (maybeData && typeof maybeData === 'object') {
        // If an object with keys (e.g. pagination), try common properties
        if (Array.isArray(maybeData.items)) setEndorsedForms(maybeData.items);
        else if (Array.isArray(maybeData.data)) setEndorsedForms(maybeData.data);
        else setEndorsedForms([]);
      } else {
        setEndorsedForms([]);
      }
    } catch (err) {
      console.error('Failed to load endorsed forms', err);
      // Prefer human-friendly message from server when available
      const serverMsg = err?.response?.data?.message || err?.response?.data?.error || err?.message;
      setFetchError(serverMsg || 'Failed to load endorsed forms. See console for details.');
    } finally {
      setLoadingForms(false);
    }
  };
  useEffect(() => {
    // fetch validated applications (or those ready to compile)
    const fetch = async () => {
      try {
        const res = await api.get('/uploads');
        const data = res.data?.data || [];
        // pick validated ones (director gave 'Validated')
        const validated = data.filter(a => a.status === 'Validated');
        setApplications(validated);
      } catch (err) {
        console.error('Failed to fetch applications', err);
      }
    };
    fetch();
    fetchEndorsedForms();
    fetchEndorsements();
  }, []);


  const toggleSelect = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.warning('Please attach the Annex 1 excel file');
      return;
    }
    if (selected.length === 0) {
      toast.warning('Please select at least one validated application');
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('staff_id', JSON.parse(localStorage.getItem('user'))?.id || '');
    formData.append('application_ids', JSON.stringify(selected));

    setLoading(true);
    toast.info('Submitting endorsement...');
    
    try {
      // backend expects application_ids array - we pass via JSON string; controller validated accordingly
      const payload = new FormData();
      payload.append('file', file);
      payload.append('staff_id', JSON.parse(localStorage.getItem('user'))?.id || '');
      selected.forEach(id => payload.append('application_ids[]', id));

      const res = await api.post('/transmittals', payload, { headers: { 'Content-Type': 'multipart/form-data' }});
      toast.success('✓ Endorsement created successfully! Director will review it.');
      setSelected([]);
      setFile(null);
      fetchEndorsements();
    } catch (err) {
      console.error('Create transmittal failed', err);
      toast.error(`✗ ${err.response?.data?.message || 'Failed to create endorsement'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleExportToDrive = async () => {
    // Filter only approved transmittals
    const approvedTransmittals = transmittals.filter(t => t.status === 'Approved');
    
    if (approvedTransmittals.length === 0) {
      toast.warning('No director-approved endorsements available to upload to Google Drive.');
      return;
    }

    // Use all approved transmittals
    const transmittalIds = approvedTransmittals.map(t => t.id);

    setExporting(true);
    toast.info(`Uploading ${approvedTransmittals.length} approved form(s) to Google Drive...`);
    
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      const res = await api.post('/transmittals/upload-to-drive', { 
        transmittal_ids: transmittalIds,
        user_id: user?.id 
      });
      
      const data = res.data || {};
      const uploadedCount = data.uploaded_count || 0;
      const skippedCount = data.skipped_count || 0;
      
      if (uploadedCount > 0) {
        toast.success(
          `✓ ${uploadedCount} file(s) queued for Google Drive upload! ${skippedCount > 0 ? `(${skippedCount} already uploaded)` : ''}`,
          7000
        );
      } else if (skippedCount > 0) {
        toast.info(`All ${skippedCount} file(s) have already been uploaded to Google Drive.`);
      }
      
      // Refresh endorsements to see updated status
      setTimeout(() => {
        fetchEndorsements();
        toast.info('Checking upload status...');
      }, 3000);
    } catch (err) {
      console.error('Drive upload failed', err);
      const msg = err.response?.data?.message || 'Failed to upload to Google Drive';
      toast.error(`✗ Upload failed: ${msg}`);
    } finally {
      setExporting(false);
    }
  };

  const handleCreateEndorsedForm = () => {
    // Build table data: header + rows
    const header = [
      'Application ID',
      'Name',
      'Course',
      'Year Level',
      'Email',
      'Phone',
      'Address',
      'Remarks',
      'Reference',
      'Notes'
    ];
    const rows = [];
    // use desiredRows preference; populate from selected when possible
    const rowCount = Math.max(1, desiredRows || 10);
    for (let i = 0; i < rowCount; i++) {
      const id = selected[i];
      if (id) {
        const app = applications.find(a => a.id === id) || {};
        rows.push([
          app.id || id,
          app.name || '',
          app.course || '',
          app.year_level || '',
          app.email || '',
          app.phone || '',
          app.address || '',
          '',
          app.reference || '',
          ''
        ]);
      } else {
        rows.push(new Array(10).fill(''));
      }
    }

    const initial = [header, ...rows];
    setEditorInitialData(initial);
    setEditingFormId(null);
    setShowEditor(true);
  };

  const handleNewAnnex = async () => {
    // Try to load the XLSX template; if that fails, fallback to a generated template
    try {
      const resp = await fetch('/forms/Annex1-Endorsed_List_of_Applicants.xlsx');
      if (resp.ok) {
        const contentType = resp.headers.get('content-type') || '';
        if (!contentType.includes('text/html')) {
          // parse binary xlsx
          const ab = await resp.arrayBuffer();
          let workbook;
          try {
            workbook = XLSX.read(ab, { type: 'array' });
          } catch (e) {
            const bs = new Uint8Array(ab);
            const binary = Array.prototype.map.call(bs, ch => String.fromCharCode(ch)).join('');
            workbook = XLSX.read(binary, { type: 'binary' });
          }
          // Load the main TDP sheet (first sheet)
          const first = workbook.SheetNames[0];
          const sheet = workbook.Sheets[first];
          // Parse all data including headers and empty rows
          const data = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
          
          // If we have selected applications, populate the data rows starting from row 4 (index 3)
          // Rows 1-3 are headers in the template
          if (selected.length > 0) {
            // Keep the first 3 header rows as-is
            const headerRows = data.slice(0, 3);
            const dataRows = [];
            
            // Generate rows for selected applications
            selected.forEach((appId, index) => {
              const app = applications.find(a => a.id === appId) || {};
              // Create a row with data matching the template structure
              // The template has many columns (up to AV/48), but we'll populate the main student info columns
              const row = data[3 + index] ? [...data[3 + index]] : new Array(48).fill('');
              
              // Map application data to template columns (based on template analysis)
              row[0] = index + 1; // SEQ
              row[1] = app.student_id || ''; // STUDENT ID
              row[2] = app.last_name || ''; // LAST NAME
              row[3] = app.first_name || app.name?.split(' ')[0] || ''; // GIVEN NAME
              row[4] = ''; // EXT. NAME
              row[5] = app.middle_name || ''; // MIDDLE NAME
              row[6] = app.gender || ''; // GENDER
              row[7] = app.birthdate || ''; // BIRTHDATE
              row[8] = app.course || ''; // COURSE/DEGREE PROGRAM
              row[9] = app.year_level || ''; // YEAR LEVEL
              row[10] = app.street_barangay || ''; // STREET & BARANGAY
              row[11] = app.city || ''; // TOWN/CITY/MUN
              row[12] = app.province || ''; // PROVINCE
              row[13] = app.zipcode || ''; // ZIPCODE
              row[14] = app.phone || ''; // CONTACT NUMBER
              row[15] = app.email || ''; // EMAIL ADDRESS
              row[16] = app.hei_uii || ''; // HEI UII
              row[17] = app.institution || ''; // HEI NAME
              
              dataRows.push(row);
            });
            
            // Keep remaining empty rows from template or add more if needed
            const remainingRows = data.slice(3 + selected.length).slice(0, 20 - selected.length);
            const finalData = [...headerRows, ...dataRows, ...remainingRows];
            
            setEditorInitialData(finalData);
          } else {
            // No applications selected, just show the raw template
            setEditorInitialData(data);
          }
          
          setEditingFormId(null);
          setShowEditor(true);
          return;
        }
      }

      // If we reached here the fetch either failed or returned HTML — fall back to generated template
    } catch (err) {
      console.warn('Annex template fetch failed, falling back to generated template', err);
      toast.warning('Could not load Annex 1 template. Using basic template instead.');
    }

    // Build a default Annex template with 10 columns. Use selected applications to populate rows when available.
    const header = [
      'Application ID',
      'Name',
      'Course',
      'Year Level',
      'Email',
      'Phone',
      'Address',
      'Remarks',
      'Reference',
      'Notes'
    ];

    const rowCount = Math.max(1, desiredRows || 5); // at least 1 row, prefer desiredRows
    const rows = [];
    for (let i = 0; i < rowCount; i++) {
      const id = selected[i];
      if (id) {
        const app = applications.find(a => a.id === id) || {};
        rows.push([
          app.id || id,
          app.name || '',
          app.course || '',
          app.year_level || '',
          app.email || '',
          app.phone || '',
          app.address || '',
          '',
          app.reference || '',
          ''
        ]);
      } else {
        // empty row
        rows.push(new Array(10).fill(''));
      }
    }

    const initial = [header, ...rows];
    setEditorInitialData(initial);
    setEditingFormId(null);
    setShowEditor(true);
  };

  const handleEditForm = (id) => {
    setEditingFormId(id);
    setEditorInitialData(null);
    setShowEditor(true);
  };

  const toggleFormSelect = (id) => {
    setSelectedForms(prev => 
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const selectAllForms = () => {
    setSelectedForms(endorsedForms.map(f => f.id));
  };

  const clearFormSelection = () => {
    setSelectedForms([]);
  };

  const handleBulkDeleteForms = async () => {
    if (selectedForms.length === 0) return;
    
    if (window.confirm(`Are you sure you want to delete ${selectedForms.length} endorsed form(s)?`)) {
      toast.info(`Deleting ${selectedForms.length} form(s)...`);
      try {
        // Delete all selected forms
        await Promise.all(selectedForms.map(id => api.delete(`/endorsed-forms/${id}`)));
        await fetchEndorsedForms();
        setSelectedForms([]);
        toast.success(`✓ ${selectedForms.length} form(s) deleted successfully`);
      } catch (err) {
        console.error(err);
        toast.error('✗ Bulk delete failed');
      }
    }
  };

  const handleDeleteForm = async (id) => {
    if (window.confirm('Are you sure you want to delete this endorsed form?')) {
      toast.info('Deleting form...');
      try {
        await api.delete(`/endorsed-forms/${id}`);
        await fetchEndorsedForms();
        setSelectedForms(prev => prev.filter(x => x !== id));
        toast.success('✓ Form deleted successfully');
      } catch (err) {
        console.error(err);
        toast.error('✗ Delete failed');
      }
    }
  };

  const handleSendForm = async (id) => {
    toast.info('Sending form to director...');
    try {
      await api.post(`/endorsed-forms/${id}/submit`);
      toast.success('✓ Form sent to director successfully!');
      fetchEndorsedForms();
      fetchEndorsements();
    } catch (err) {
      console.error(err);
      toast.error('✗ Failed to send form to director');
    }
  };

  const handleEditorClose = () => {
    setShowEditor(false);
    setEditorInitialData(null);
    setSelected([]);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white shadow-md rounded-xl p-6 border-l-4 border-emerald-600 animate-slideUp hover:shadow-xl transition-all duration-300 card-hover">
        <h1 className="text-3xl font-bold text-emerald-900">Endorsement Management</h1>
        <p className="text-gray-600 mt-1">Create, manage, and submit endorsed forms to the director</p>
      </div>

        {/* Inline editor modal */}
        {showEditor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn" style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}>
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-7xl h-[90vh] flex flex-col overflow-hidden animate-scaleIn">
              <div className="flex items-center justify-between px-6 py-4 border-b bg-linear-to-r from-emerald-50 to-teal-50 shrink-0">
                <div>
                  <h3 className="text-xl font-semibold text-emerald-800">
                    {editingFormId ? 'Edit Endorsed Form' : 'Create Endorsed List of Applicants (Annex 1)'}
                  </h3>
                  <p className="text-sm text-gray-600">
                    {editingFormId ? 'Update the table below. Changes are auto-saved.' : 'Fill out the Annex 1 template. Auto-save will persist your changes.'}
                  </p>
                </div>
                <button 
                  onClick={handleEditorClose} 
                  aria-label="Close editor" 
                  className="ml-4 rounded-full hover:bg-gray-200 p-2 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-700" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 011.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>

              <div className="flex-1 overflow-auto bg-gray-50 p-6">
                {editingFormId ? (
                  <EndorsedFormEditor formId={editingFormId} onClose={handleEditorClose} onSaved={fetchEndorsedForms} />
                ) : (
                  <EndorsedFormEditor initialData={editorInitialData} onClose={handleEditorClose} onSaved={fetchEndorsedForms} />
                )}
              </div>

              <div className="flex items-center justify-between px-6 py-4 border-t bg-gray-50 shrink-0">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Changes are automatically saved</span>
                </div>
                <button 
                  onClick={handleEditorClose} 
                  className="px-6 py-2.5 bg-emerald-600 text-white font-medium rounded-lg hover:bg-emerald-700 transition-colors shadow-sm hover:shadow-md"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Section 1: Quick Actions */}
        <div className="bg-white shadow-md rounded-xl p-5 animate-slideUp animate-delay-100 hover:shadow-xl transition-all duration-300 card-hover">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-linear-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h2 className="text-lg font-bold text-gray-900">Quick Actions</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button 
              type="button" 
              onClick={handleCreateEndorsedForm}
              className="group flex items-center gap-3 p-4 bg-linear-to-r from-indigo-500 to-indigo-600 text-white rounded-lg hover:from-indigo-600 hover:to-indigo-700 transition-all shadow-md hover:shadow-lg hover:scale-102 active:scale-95 transform duration-200"
            >
              <div className="shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="text-left flex-1">
                <div className="font-semibold text-sm">Create Form</div>
                <div className="text-xs text-indigo-100">Build endorsement</div>
              </div>
            </button>

            <button 
              type="button" 
              onClick={handleNewAnnex}
              className="group flex items-center gap-3 p-4 bg-linear-to-r from-violet-500 to-violet-600 text-white rounded-lg hover:from-violet-600 hover:to-violet-700 transition-all shadow-md hover:shadow-lg hover:scale-102 active:scale-95 transform duration-200"
            >
              <div className="shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <div className="text-left flex-1">
                <div className="font-semibold text-sm">New Annex 1</div>
                <div className="text-xs text-violet-100">From template</div>
              </div>
            </button>

            <button 
              type="button" 
              onClick={handleExportToDrive}
              disabled={exporting || transmittals.filter(t => t.status === 'Approved').length === 0}
              className="group flex items-center gap-3 p-4 bg-linear-to-r from-sky-500 to-sky-600 text-white rounded-lg hover:from-sky-600 hover:to-sky-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed hover:scale-102 active:scale-95 transform duration-200"
            >
              <div className="shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <div className="text-left flex-1">
                <div className="font-semibold text-sm flex items-center gap-2">
                  {exporting ? 'Queueing...' : 'Send to Drive'}
                  {transmittals.filter(t => t.status === 'Approved').length > 0 && (
                    <span className="px-2 py-0.5 bg-white/20 rounded-full text-xs">
                      {transmittals.filter(t => t.status === 'Approved').length}
                    </span>
                  )}
                </div>
                <div className="text-xs text-sky-100">
                  {transmittals.filter(t => t.status === 'Approved').length > 0 
                    ? 'Upload approved forms' 
                    : 'No approved forms'}
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Section 2: Student Selection & Submission */}
        <div className="bg-white shadow-md rounded-xl p-6 animate-slideUp animate-delay-200 hover:shadow-xl transition-all duration-300 card-hover">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-linear-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Traditional Submission</h2>
              <p className="text-sm text-gray-600">Select students and attach Annex 1 file</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* File Upload Section */}
            <div className="bg-linear-to-br from-gray-50 to-gray-100 p-5 rounded-lg border-2 border-dashed border-gray-300 hover:border-emerald-400 transition-colors">
              <label className="block text-sm font-semibold text-gray-800 mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 inline-block mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Attach Annex 1 (Excel File)
              </label>
              <input 
                type="file" 
                accept=".xlsx,.xls,.csv" 
                onChange={e => setFile(e.target.files[0])} 
                className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 transition-colors cursor-pointer"
              />
              {file && (
                <p className="mt-2 text-sm text-emerald-700 font-medium">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline-block mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {file.name}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <div className="flex justify-end pt-4 border-t">
              <button 
                type="submit" 
                disabled={loading || !file} 
                className="px-6 py-3 bg-linear-to-r from-emerald-600 to-teal-600 text-white font-semibold rounded-lg hover:from-emerald-700 hover:to-teal-700 transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Sending...
                  </span>
                ) : 'Send to Director'}
              </button>
            </div>
          </form>
        </div>

        {/* Section 3: Your Endorsed Forms */}
        <div className="bg-white shadow-md rounded-xl p-6 animate-slideUp animate-delay-300 hover:shadow-xl transition-all duration-300 card-hover">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-linear-to-br from-amber-500 to-orange-600 rounded-lg flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900">Your Created Endorsed Forms</h2>
              <p className="text-sm text-gray-600">Manage draft and submitted forms</p>
            </div>
            {endorsedForms.length > 0 && (
              <div className="flex items-center gap-2">
                {selectedForms.length > 0 && (
                  <>
                    <span className="px-3 py-1 bg-amber-100 text-amber-800 text-sm font-medium rounded-full">
                      {selectedForms.length} selected
                    </span>
                    <button
                      onClick={handleBulkDeleteForms}
                      className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors shadow-sm hover:shadow flex items-center gap-2"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Delete Selected
                    </button>
                    <button
                      onClick={clearFormSelection}
                      className="px-3 py-2 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      Clear
                    </button>
                  </>
                )}
                <button
                  onClick={selectedForms.length === endorsedForms.length ? clearFormSelection : selectAllForms}
                  className="px-3 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-colors text-sm"
                >
                  {selectedForms.length === endorsedForms.length ? 'Deselect All' : 'Select All'}
                </button>
              </div>
            )}
          </div>

          {fetchError && (
            <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-800 rounded-lg flex items-start gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" className="shrink-0 h-5 w-5 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{fetchError}</span>
            </div>
          )}

          {loadingForms ? (
            <div className="flex items-center justify-center py-12">
              <svg className="animate-spin h-8 w-8 text-emerald-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
          ) : (
            <div className="space-y-3">
              {(!Array.isArray(endorsedForms) || endorsedForms.length === 0) ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-sm font-medium">No forms created yet</p>
                  <p className="text-xs text-gray-400 mt-1">Click "Create Transmittal Form" to get started</p>
                </div>
              ) : (
                Array.isArray(endorsedForms) && endorsedForms.map(f => (
                  <div key={f.id} className="flex items-center gap-4 p-4 border-2 border-gray-200 rounded-lg hover:border-emerald-300 hover:shadow-lg transition-all duration-300 bg-linear-to-r from-white to-gray-50 hover:scale-102 transform card-hover">
                    <label className="flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedForms.includes(f.id)}
                        onChange={() => toggleFormSelect(f.id)}
                        className="w-5 h-5 text-amber-600 rounded focus:ring-amber-500 cursor-pointer"
                      />
                    </label>
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-gray-900 text-lg">{f.title}</h3>
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                          f.status === 'submitted' ? 'bg-blue-100 text-blue-800' :
                          f.status === 'approved' ? 'bg-green-100 text-green-800' :
                          f.status === 'draft' ? 'bg-gray-100 text-gray-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {f.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        Created: {new Date(f.created_at).toLocaleString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleEditForm(f.id)} 
                        className="px-4 py-2 bg-amber-500 text-white font-medium rounded-lg hover:bg-amber-600 transition-colors shadow-sm hover:shadow"
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => handleSendForm(f.id)} 
                        className="px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm hover:shadow"
                      >
                        Send
                      </button>
                      <button 
                        onClick={() => handleDeleteForm(f.id)} 
                        className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 transition-colors shadow-sm hover:shadow"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Section 4: Reviewed Transmittals from Director */}
        <div className="bg-white shadow-md rounded-xl p-6 animate-slideUp animate-delay-300 hover:shadow-xl transition-all duration-300 card-hover">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-linear-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900">Reviewed Endorsements</h2>
              <p className="text-sm text-gray-600">Track status of your submitted endorsements</p>
            </div>
          </div>

          {loadingTransmittals ? (
            <div className="flex items-center justify-center py-12">
              <svg className="animate-spin h-8 w-8 text-emerald-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
          ) : transmittals.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p className="text-sm font-medium">No endorsements submitted yet</p>
              <p className="text-xs text-gray-400 mt-1">Submit a form to see it here</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">ID</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Filename</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Applications</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Director Comment</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Submitted</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {transmittals.map(t => (
                    <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">#{t.id}</td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        <div className="flex items-center gap-2">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          <span className="truncate max-w-xs">{t.filename}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${
                          t.status === 'Approved' ? 'bg-green-100 text-green-800' :
                          t.status === 'Returned' ? 'bg-red-100 text-red-800' :
                          t.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {t.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {t.applications?.length || 0} student(s)
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {t.director_comment ? (
                          <div className="max-w-xs truncate" title={t.director_comment}>
                            {t.director_comment}
                          </div>
                        ) : (
                          <span className="text-gray-400 italic">No comment</span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                        {new Date(t.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal Component */}
        {modal.open && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 animate-fadeIn" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-scaleIn">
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
              <p className="text-gray-700 whitespace-pre-line">{modal.message}</p>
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
                      if (modal.onConfirm) modal.onConfirm();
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
