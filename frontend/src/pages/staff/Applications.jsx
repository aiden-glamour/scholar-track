import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { Download, FileText, Eye, X, Send, RotateCcw, Search, Filter, Info } from "lucide-react";

const StaffApplications = () => {
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filter and search states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showLegend, setShowLegend] = useState(false);
  
  // Modal states
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [returnComment, setReturnComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchApplications();
    const interval = setInterval(fetchApplications, 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    filterApplications();
  }, [applications, searchTerm, statusFilter]);

  const fetchApplications = async () => {
    try {
      const res = await api.get("/uploads");
      const data = res.data.data || [];
      setApplications(data);
    } catch (err) {
      console.error("Error fetching applications:", err);
    } finally {
      setLoading(false);
    }
  };

  const filterApplications = () => {
    let filtered = applications;

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter(app => app.status === statusFilter);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(app =>
        app.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.user_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.program?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        app.section?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredApplications(filtered);
  };

  const handleDownload = async (id) => {
    try {
      const response = await api.get(`/uploads/${id}/download`, {
        responseType: 'blob'
      });
      
      // Create blob link to download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `application-${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download the file. Please try again.');
    }
  };

  const handleViewFile = (app) => {
    setSelectedApplication(app);
    setShowViewModal(true);
  };

  const handleReturnClick = (app) => {
    setSelectedApplication(app);
    setReturnComment("");
    setShowReturnModal(true);
  };

  const handleReturnSubmit = async () => {
    if (!returnComment.trim()) {
      alert('Please provide a comment for returning this application.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post(`/uploads/${selectedApplication.id}/return`, {
        comment: returnComment
      });
      
      alert('Application returned to student successfully!');
      setShowReturnModal(false);
      setReturnComment("");
      setSelectedApplication(null);
      fetchApplications();
    } catch (err) {
      console.error('Return failed:', err);
      alert(err.response?.data?.message || 'Failed to return application');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForward = async (id) => {
    try {
      const note = window.prompt('Optional note to director (leave blank if none):');
      const user = JSON.parse(localStorage.getItem('user')) || {};
      await api.post(`/applications/${id}/forward`, { note, user_id: user.id });
      alert('Application forwarded to director.');
      fetchApplications();
    } catch (err) {
      console.error('Forward failed:', err);
      alert(err.response?.data?.message || 'Failed to forward application');
    }
  };

  const getFileExtension = (filename) => {
    return filename?.split('.').pop()?.toLowerCase() || '';
  };

  const renderFileViewer = () => {
    if (!selectedApplication) return null;

    const fileUrl = `http://127.0.0.1:8000/storage/${selectedApplication.file_path}`;
    const extension = getFileExtension(selectedApplication.file_name);

    if (extension === 'pdf') {
      return (
        <iframe
          src={fileUrl}
          className="w-full h-full"
          title="PDF Viewer"
        />
      );
    } else if (['doc', 'docx'].includes(extension)) {
      // For Word documents, use Google Docs Viewer
      const encodedUrl = encodeURIComponent(fileUrl);
      return (
        <div className="w-full h-full flex flex-col">
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-2">
            <div className="flex">
              <div className="shrink-0">
                <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-yellow-700">
                  Word document preview may not work in local development. Please download the file to view it properly.
                </p>
              </div>
            </div>
          </div>
          <iframe
            src={`https://docs.google.com/gview?url=${encodedUrl}&embedded=true`}
            className="w-full flex-1"
            title="Document Viewer"
            onError={() => console.log('Viewer failed to load')}
          />
        </div>
      );
    } else {
      return (
        <div className="flex items-center justify-center h-full text-gray-500">
          <div className="text-center">
            <FileText size={48} className="mx-auto mb-4 text-gray-400" />
            <p>Preview not available for this file type.</p>
            <p className="text-sm mt-2">Please download the file to view it.</p>
          </div>
        </div>
      );
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-gray-500">
        Loading applications...
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-[honeydew] p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-emerald-800 flex items-center gap-2">
            <FileText /> Submitted Applications
          </h1>
          <button
            onClick={() => setShowLegend(!showLegend)}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition"
          >
            <Info size={18} />
            {showLegend ? 'Hide' : 'Show'} Legend
          </button>
        </div>

        {/* Legend */}
        {showLegend && (
          <div className="mb-6 bg-white border border-emerald-200 rounded-lg p-4 shadow-sm">
            <h3 className="font-semibold text-emerald-800 mb-3 flex items-center gap-2">
              <Info size={18} />
              Action Icons Guide
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-2">
                <Eye size={18} className="text-blue-700" />
                <span className="text-sm text-gray-700">View File</span>
              </div>
              <div className="flex items-center gap-2">
                <Download size={18} className="text-emerald-700" />
                <span className="text-sm text-gray-700">Download</span>
              </div>
              <div className="flex items-center gap-2">
                <Send size={18} className="text-green-700" />
                <span className="text-sm text-gray-700">Forward to Director</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw size={18} className="text-red-700" />
                <span className="text-sm text-gray-700">Return to Student</span>
              </div>
            </div>
          </div>
        )}

        {/* Search and Filter */}
        <div className="mb-6 bg-white rounded-lg shadow-sm border border-emerald-100 p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Search className="inline mr-2" size={16} />
                Search
              </label>
              <input
                type="text"
                placeholder="Search by name, ID, program, or section..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Filter className="inline mr-2" size={16} />
                Filter by Status
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Returned</option>
              </select>
            </div>
          </div>
          <div className="mt-3 text-sm text-gray-600">
            Showing {filteredApplications.length} of {applications.length} applications
          </div>
        </div>

      {filteredApplications.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md border border-emerald-100 p-8 text-center">
          <p className="text-gray-600 italic">No applications found matching your criteria.</p>
        </div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-xl shadow-md border border-emerald-100">
          <table className="min-w-full text-sm text-gray-700">
            <thead className="bg-emerald-100 text-emerald-800">
              <tr>
                <th className="px-4 py-2 text-left">Student ID</th>
                <th className="px-4 py-2 text-left">Student Name</th>
                <th className="px-4 py-2 text-left">Section</th>
                <th className="px-4 py-2 text-left">Program</th>
                <th className="px-4 py-2 text-left">Scholarship</th>
                <th className="px-4 py-2 text-left">File Name</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-left">Uploaded</th>
                <th className="px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredApplications.map((app) => (
                <tr
                  key={app.id}
                  className="border-b hover:bg-emerald-50 transition"
                >
                  <td className="px-4 py-2 font-medium">{app.user_id}</td>
                  <td className="px-4 py-2">{app.name}</td>
                  <td className="px-4 py-2">{app.section || 'N/A'}</td>
                  <td className="px-4 py-2">{app.program || 'N/A'}</td>
                  <td className="px-4 py-2">{app.scholarship}</td>
                  <td className="px-4 py-2 text-xs text-gray-600">{app.file_name}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`px-2 py-1 rounded text-xs font-semibold ${
                        app.status === "approved"
                          ? "bg-green-100 text-green-700"
                          : app.status === "rejected"
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}
                    >
                      {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    {new Date(app.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex gap-2 items-center">
                      <button
                        onClick={() => handleViewFile(app)}
                        className="p-2 text-blue-700 hover:bg-blue-50 rounded-lg transition"
                        title="View file"
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        onClick={() => handleDownload(app.id)}
                        className="p-2 text-emerald-700 hover:bg-emerald-50 rounded-lg transition"
                        title="Download file"
                      >
                        <Download size={18} />
                      </button>
                      {app.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleForward(app.id)}
                            className="p-2 text-green-700 hover:bg-green-50 rounded-lg transition"
                            title="Forward to Director"
                          >
                            <Send size={18} />
                          </button>
                          <button
                            onClick={() => handleReturnClick(app)}
                            className="p-2 text-red-700 hover:bg-red-50 rounded-lg transition"
                            title="Return to Student"
                          >
                            <RotateCcw size={18} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      </div>

      {/* Return to Student Modal */}
      {showReturnModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <RotateCcw className="text-red-600" size={24} />
                Return Application to Student
              </h2>
              <button
                onClick={() => setShowReturnModal(false)}
                className="text-gray-400 hover:text-gray-600 transition"
              >
                <X size={24} />
              </button>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">
                <strong>Student:</strong> {selectedApplication?.name}
              </p>
              <p className="text-sm text-gray-600 mb-2">
                <strong>File:</strong> {selectedApplication?.file_name}
              </p>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Comments / Reason for Return <span className="text-red-500">*</span>
              </label>
              <textarea
                value={returnComment}
                onChange={(e) => setReturnComment(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                rows="5"
                placeholder="Please provide a clear reason for returning this application..."
              />
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowReturnModal(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                onClick={handleReturnSubmit}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center gap-2"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Returning...
                  </>
                ) : (
                  <>
                    <RotateCcw size={16} />
                    Return to Student
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* File Viewer Modal */}
      {showViewModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center gap-3">
                <FileText className="text-emerald-600" size={24} />
                <div>
                  <h2 className="text-lg font-bold text-gray-800">
                    {selectedApplication?.file_name}
                  </h2>
                  <p className="text-sm text-gray-600">
                    {selectedApplication?.name} • {selectedApplication?.scholarship}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowViewModal(false)}
                className="text-gray-400 hover:text-gray-600 transition"
              >
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-hidden bg-white">
              {renderFileViewer()}
            </div>

            <div className="p-4 border-t bg-gray-50 flex justify-end gap-3">
              <button
                onClick={() => handleDownload(selectedApplication.id)}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition flex items-center gap-2"
              >
                <Download size={16} />
                Download
              </button>
              <button
                onClick={() => setShowViewModal(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default StaffApplications;
