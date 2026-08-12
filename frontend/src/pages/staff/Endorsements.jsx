import React, { useState, useEffect } from "react";
import { FileText, Eye, Search, Filter, CheckCircle, Clock, XCircle, User, Calendar } from "lucide-react";
import api from "../../api/axios";

export default function StaffEndorsements() {
  const [endorsements, setEndorsements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedEndorsement, setSelectedEndorsement] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);

  useEffect(() => {
    fetchEndorsements();
  }, []);

  const fetchEndorsements = async () => {
    try {
      setLoading(true);
      const response = await api.get('/endorsements');
      if (response.data.success) {
        setEndorsements(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching endorsements:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewEndorsement = (endorsement) => {
    setSelectedEndorsement(endorsement);
    setShowViewModal(true);
  };

  const closeModal = () => {
    setShowViewModal(false);
    setSelectedEndorsement(null);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Clock },
      approved: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
      rejected: { bg: 'bg-red-100', text: 'text-red-800', icon: XCircle }
    };

    const config = statusConfig[status] || statusConfig.pending;
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        <Icon size={12} />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const filteredEndorsements = endorsements.filter(endorsement => {
    const matchesSearch = 
      endorsement.student_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      endorsement.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      endorsement.given_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || endorsement.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const isFormComplete = (endorsement) => {
    return endorsement.last_name && endorsement.given_name && endorsement.middle_name;
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-emerald-50 to-teal-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Endorsement Forms</h1>
          <p className="text-gray-600">View and manage submitted endorsement forms from students</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search by student ID or name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div className="w-full md:w-48">
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent appearance-none bg-white"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Endorsements List */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 border-3 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
              <p className="text-gray-600 font-medium">Loading endorsements...</p>
            </div>
          </div>
        ) : filteredEndorsements.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <FileText className="mx-auto text-gray-300 mb-4" size={64} />
            <p className="text-gray-500 text-lg">No endorsement forms found</p>
            <p className="text-gray-400 text-sm mt-2">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your filters' 
                : 'Endorsement forms sent to students will appear here once submitted'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEndorsements.map((endorsement) => {
              const complete = isFormComplete(endorsement);
              
              return (
                <div
                  key={endorsement.id}
                  className="bg-white rounded-xl shadow-sm hover:shadow-lg transition-all p-5 border border-gray-200"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-emerald-100 p-2 rounded-lg">
                        <FileText className="text-emerald-600" size={24} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">Form #{endorsement.id}</h3>
                        <p className="text-xs text-gray-500">{endorsement.student_id}</p>
                      </div>
                    </div>
                    {getStatusBadge(endorsement.status)}
                  </div>

                  {complete ? (
                    <div className="space-y-2 text-sm mb-4">
                      <div className="flex items-center gap-2 text-gray-700">
                        <User size={14} className="text-gray-400" />
                        <span className="font-medium">
                          {endorsement.given_name} {endorsement.middle_name} {endorsement.last_name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <span className="text-xs">📚</span>
                        <span>{endorsement.course_program}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-500 text-xs">
                        <Calendar size={12} />
                        <span>Submitted: {new Date(endorsement.updated_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="mb-4 py-3 px-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-xs text-yellow-800 font-medium">⏳ Awaiting student submission</p>
                    </div>
                  )}

                  <button
                    onClick={() => handleViewEndorsement(endorsement)}
                    disabled={!complete}
                    className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-all ${
                      complete
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    <Eye size={16} />
                    <span>{complete ? 'View Details' : 'Not Submitted'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* View Modal */}
      {showViewModal && selectedEndorsement && (
        <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-5xl w-full max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="bg-linear-to-r from-emerald-600 to-teal-600 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <div className="flex items-center gap-3">
                <FileText className="text-white" size={24} />
                <div>
                  <h3 className="text-xl font-bold text-white">Endorsement Form Details</h3>
                  <p className="text-emerald-100 text-sm">Student ID: {selectedEndorsement.student_id}</p>
                </div>
              </div>
              <button
                onClick={closeModal}
                className="text-white hover:bg-white/20 p-2 rounded-lg transition"
              >
                <XCircle size={24} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Personal Information */}
              <div className="bg-gray-50 rounded-xl p-5">
                <h4 className="text-base font-bold text-emerald-700 mb-4">Personal Information</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Last Name</p>
                    <p className="font-medium text-gray-800">{selectedEndorsement.last_name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Given Name</p>
                    <p className="font-medium text-gray-800">{selectedEndorsement.given_name}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Middle Name</p>
                    <p className="font-medium text-gray-800">{selectedEndorsement.middle_name}</p>
                  </div>
                  {selectedEndorsement.ext_name && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Extension</p>
                      <p className="font-medium text-gray-800">{selectedEndorsement.ext_name}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Gender</p>
                    <p className="font-medium text-gray-800">{selectedEndorsement.gender}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Birth Date</p>
                    <p className="font-medium text-gray-800">
                      {new Date(selectedEndorsement.birth_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Course/Program</p>
                    <p className="font-medium text-gray-800">{selectedEndorsement.course_program}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Year Level</p>
                    <p className="font-medium text-gray-800">{selectedEndorsement.year_level}</p>
                  </div>
                </div>
              </div>

              {/* Address */}
              <div className="bg-gray-50 rounded-xl p-5">
                <h4 className="text-base font-bold text-emerald-700 mb-4">Address Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Street/Barangay</p>
                    <p className="font-medium text-gray-800">{selectedEndorsement.street_barangay}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Town/City</p>
                    <p className="font-medium text-gray-800">{selectedEndorsement.town_municipality_city}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Province</p>
                    <p className="font-medium text-gray-800">{selectedEndorsement.province}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Zip Code</p>
                    <p className="font-medium text-gray-800">{selectedEndorsement.zipcode}</p>
                  </div>
                </div>
              </div>

              {/* Contact */}
              <div className="bg-gray-50 rounded-xl p-5">
                <h4 className="text-base font-bold text-emerald-700 mb-4">Contact Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Contact Number</p>
                    <p className="font-medium text-gray-800">{selectedEndorsement.contact_number}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Email Address</p>
                    <p className="font-medium text-gray-800">{selectedEndorsement.email_address}</p>
                  </div>
                </div>
              </div>

              {/* Parents Information */}
              <div className="grid md:grid-cols-2 gap-4">
                {/* Father */}
                <div className="bg-gray-50 rounded-xl p-5">
                  <h4 className="text-base font-bold text-emerald-700 mb-4">Father's Information</h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Given Name</p>
                      <p className="font-medium text-gray-800">{selectedEndorsement.father_given_name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Last Name</p>
                      <p className="font-medium text-gray-800">{selectedEndorsement.father_last_name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Middle Name</p>
                      <p className="font-medium text-gray-800">{selectedEndorsement.father_middle_name}</p>
                    </div>
                  </div>
                </div>

                {/* Mother */}
                <div className="bg-gray-50 rounded-xl p-5">
                  <h4 className="text-base font-bold text-emerald-700 mb-4">Mother's Information</h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Given Name</p>
                      <p className="font-medium text-gray-800">{selectedEndorsement.mother_given_name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Maiden Last Name</p>
                      <p className="font-medium text-gray-800">{selectedEndorsement.mother_maiden_last_name}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Middle Name</p>
                      <p className="font-medium text-gray-800">{selectedEndorsement.mother_middle_name}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Parents Contact */}
              <div className="bg-gray-50 rounded-xl p-5">
                <h4 className="text-base font-bold text-emerald-700 mb-4">Parents Contact Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Contact Number</p>
                    <p className="font-medium text-gray-800">{selectedEndorsement.parents_contact_number}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Email Address</p>
                    <p className="font-medium text-gray-800">{selectedEndorsement.parents_email_address}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 px-6 py-4 flex justify-end">
              <button
                onClick={closeModal}
                className="px-6 py-2.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors font-medium"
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
