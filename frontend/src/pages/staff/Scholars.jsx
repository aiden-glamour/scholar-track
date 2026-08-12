import React, { useState, useEffect } from "react";
import { Search, Filter, ChevronLeft, ChevronRight, User, Send, X } from "lucide-react";
import api from "../../api/axios";

export default function Scholars() {
  const [scholars, setScholars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filter and search states
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProgram, setSelectedProgram] = useState("");
  const [programs, setPrograms] = useState([]);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [pagination, setPagination] = useState({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0,
    from: 0,
    to: 0
  });

  // Modal states
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedScholar, setSelectedScholar] = useState(null);
  const [sendingForm, setSendingForm] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [resultMessage, setResultMessage] = useState({ type: '', message: '' });

  const fetchScholars = async (page = 1) => {
    try {
      setLoading(true);
      setError(null);
      
      const params = {
        page: page,
        per_page: 10,
        search: searchTerm,
        program: selectedProgram
      };

      const res = await api.get('/scholars', { params });
      
      if (res.data?.success) {
        setScholars(res.data.data || []);
        setPagination(res.data.pagination || {});
        setPrograms(res.data.programs || []);
        setCurrentPage(page);
      }
    } catch (err) {
      console.error('Error fetching scholars:', err);
      setError(err?.message || 'Failed to load scholars');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScholars(1);
  }, [searchTerm, selectedProgram]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.last_page) {
      fetchScholars(newPage);
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleProgramChange = (e) => {
    setSelectedProgram(e.target.value);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedProgram("");
    setCurrentPage(1);
  };

  const handleSendForm = (scholar) => {
    setSelectedScholar(scholar);
    setShowConfirmModal(true);
  };

  const confirmSendForm = async () => {
    if (!selectedScholar) return;

    setSendingForm(true);
    try {
      const response = await api.post('/endorsements/send', {
        student_id: selectedScholar.student_id
      });

      if (response.data.success) {
        setShowConfirmModal(false);
        setResultMessage({ type: 'success', message: 'Endorsement form sent to student successfully!' });
        setShowResultModal(true);
        setSelectedScholar(null);
      }
    } catch (err) {
      console.error('Error sending endorsement form:', err);
      const errorMessage = err.response?.data?.message || 'Failed to send endorsement form';
      setShowConfirmModal(false);
      setResultMessage({ type: 'error', message: errorMessage });
      setShowResultModal(true);
    } finally {
      setSendingForm(false);
    }
  };

  const cancelSendForm = () => {
    setShowConfirmModal(false);
    setSelectedScholar(null);
  };

  return (
    <div className="min-h-screen bg-[honeydew] p-6">
      <div className="max-w-7xl mx-auto bg-white shadow-lg rounded-2xl p-6">
        <h1 className="text-2xl font-bold text-green-800 mb-6 flex items-center gap-2">
          <User className="text-green-700" size={28} />
          Scholars List
        </h1>

        {/* Filters Section */}
        <div className="mb-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search by name, ID, or email..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            {/* Program Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <select
                value={selectedProgram}
                onChange={handleProgramChange}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent appearance-none"
              >
                <option value="">All Programs</option>
                {programs.map((program, index) => (
                  <option key={index} value={program}>
                    {program}
                  </option>
                ))}
              </select>
            </div>

            {/* Clear Filters Button */}
            <button
              onClick={clearFilters}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Clear Filters
            </button>
          </div>

          {/* Results Summary */}
          <div className="text-sm text-gray-600">
            Showing {pagination.from || 0} to {pagination.to || 0} of {pagination.total || 0} scholars
            {(searchTerm || selectedProgram) && (
              <span className="ml-2 text-green-600 font-medium">
                (filtered)
              </span>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center">
              <div className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p className="text-sm text-gray-600">Loading scholars...</p>
              </div>
            </div>
          ) : error ? (
            <div className="p-6 text-center text-sm text-red-600">Error: {error}</div>
          ) : scholars.length === 0 ? (
            <div className="p-12 text-center text-gray-500">
              <p className="text-lg font-medium mb-2">No scholars found</p>
              <p className="text-sm">Try adjusting your search or filters</p>
            </div>
          ) : (
            <>
              <table className="min-w-full border border-green-200 rounded-lg">
                <thead className="bg-green-700 text-[#fefce8]">
                  <tr>
                    <th className="px-4 py-3 text-left">#</th>
                    <th className="px-4 py-3 text-left">Student ID</th>
                    <th className="px-4 py-3 text-left">Name</th>
                    <th className="px-4 py-3 text-left">Email</th>
                    <th className="px-4 py-3 text-left">Section</th>
                    <th className="px-4 py-3 text-left">Program</th>
                    <th className="px-4 py-3 text-left">Registered</th>
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {scholars.map((scholar, index) => (
                    <tr
                      key={scholar.id}
                      className="border-t border-green-100 hover:bg-green-50 transition"
                    >
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {(currentPage - 1) * pagination.per_page + index + 1}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-gray-800">
                        {scholar.student_id}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-800">
                        {scholar.name}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {scholar.email || 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {scholar.section || 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-700">
                        {scholar.program || 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {new Date(scholar.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => handleSendForm(scholar)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                          title="Send Endorsement Form"
                        >
                          <Send size={14} />
                          <span>Send Form</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination Controls */}
              <div className="mt-6 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Page {pagination.current_page} of {pagination.last_page}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className={`flex items-center gap-1 px-3 py-2 rounded-lg ${
                      currentPage === 1
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-green-600 text-white hover:bg-green-700'
                    } transition-colors`}
                  >
                    <ChevronLeft size={18} />
                    Previous
                  </button>

                  {/* Page Numbers */}
                  <div className="flex items-center gap-1">
                    {[...Array(pagination.last_page)].map((_, idx) => {
                      const pageNum = idx + 1;
                      // Show first page, last page, current page, and pages around current
                      if (
                        pageNum === 1 ||
                        pageNum === pagination.last_page ||
                        (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
                      ) {
                        return (
                          <button
                            key={pageNum}
                            onClick={() => handlePageChange(pageNum)}
                            className={`px-3 py-2 rounded-lg ${
                              currentPage === pageNum
                                ? 'bg-green-700 text-white font-medium'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            } transition-colors`}
                          >
                            {pageNum}
                          </button>
                        );
                      } else if (
                        pageNum === currentPage - 2 ||
                        pageNum === currentPage + 2
                      ) {
                        return (
                          <span key={pageNum} className="px-2 text-gray-400">
                            ...
                          </span>
                        );
                      }
                      return null;
                    })}
                  </div>

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === pagination.last_page}
                    className={`flex items-center gap-1 px-3 py-2 rounded-lg ${
                      currentPage === pagination.last_page
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-green-600 text-white hover:bg-green-700'
                    } transition-colors`}
                  >
                    Next
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-opacity-40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden">
            {/* Header */}
            <div className="bg-linear-to-r from-emerald-600 to-teal-600 px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">Send Endorsement Form</h3>
              <button
                onClick={cancelSendForm}
                className="text-white hover:text-gray-200 transition"
              >
                <X size={24} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              <p className="text-gray-600 mb-6 text-center">
                Are you sure you want to send an endorsement form to this student?
              </p>
              
              {selectedScholar && (
                <div className="bg-linear-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-lg p-5 mb-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between py-2 border-b border-emerald-200">
                      <span className="text-sm font-semibold text-emerald-800">Student ID:</span>
                      <span className="text-sm font-medium text-gray-800">{selectedScholar.student_id}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-emerald-200">
                      <span className="text-sm font-semibold text-emerald-800">Name:</span>
                      <span className="text-sm font-medium text-gray-800">{selectedScholar.name}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-b border-emerald-200">
                      <span className="text-sm font-semibold text-emerald-800">Email:</span>
                      <span className="text-sm font-medium text-gray-800">{selectedScholar.email || 'N/A'}</span>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <span className="text-sm font-semibold text-emerald-800">Program:</span>
                      <span className="text-sm font-medium text-gray-800">{selectedScholar.program || 'N/A'}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={cancelSendForm}
                  disabled={sendingForm}
                  className="flex-1 px-5 py-2.5 border-2 border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmSendForm}
                  disabled={sendingForm}
                  className="flex-1 px-5 py-2.5 bg-linear-to-r from-blue-600 to-blue-700 text-white font-medium rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-blue-500/30"
                >
                  {sendingForm ? (
                    <>
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      <span>Send Form</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Result Modal */}
      {showResultModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full overflow-hidden">
            {/* Header */}
            <div className={`px-6 py-4 flex items-center justify-between ${
              resultMessage.type === 'success' 
                ? 'bg-linear-to-r from-green-600 to-emerald-600' 
                : 'bg-linear-to-r from-red-600 to-rose-600'
            }`}>
              <h3 className="text-xl font-bold text-white">
                {resultMessage.type === 'success' ? 'Success' : 'Error'}
              </h3>
              <button
                onClick={() => setShowResultModal(false)}
                className="text-white hover:text-gray-200 transition"
              >
                <X size={24} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6">
              <div className="flex items-center gap-4 mb-6">
                {resultMessage.type === 'success' ? (
                  <div className="shrink-0 w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                ) : (
                  <div className="shrink-0 w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </div>
                )}
                <p className="text-gray-700 text-base flex-1">
                  {resultMessage.message}
                </p>
              </div>

              <button
                onClick={() => setShowResultModal(false)}
                className={`w-full px-5 py-2.5 text-white font-medium rounded-lg transition-all shadow-lg ${
                  resultMessage.type === 'success'
                    ? 'bg-linear-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-green-500/30'
                    : 'bg-linear-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 shadow-red-500/30'
                }`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
