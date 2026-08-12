import React, { useState, useEffect } from "react";
import { FileText, Edit, CheckCircle, X, Save } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../api/axios";

export default function Endorsements() {
  const { user } = useAuth();
  const [endorsements, setEndorsements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFormModal, setShowFormModal] = useState(false);
  const [selectedEndorsement, setSelectedEndorsement] = useState(null);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    last_name: '',
    given_name: '',
    ext_name: '',
    middle_name: '',
    gender: 'Male',
    birth_date: '',
    course_program: '',
    year_level: '',
    street_barangay: '',
    town_municipality_city: '',
    province: '',
    zipcode: '',
    contact_number: '',
    email_address: '',
    father_given_name: '',
    father_last_name: '',
    father_middle_name: '',
    mother_maiden_last_name: '',
    mother_given_name: '',
    mother_middle_name: '',
    parents_contact_number: '',
    parents_email_address: ''
  });

  useEffect(() => {
    fetchEndorsements();
  }, []);

  const fetchEndorsements = async () => {
    try {
      setLoading(true);
      const response = await api.get('/student/endorsements');
      if (response.data.success) {
        setEndorsements(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching endorsements:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEditForm = (endorsement) => {
    setSelectedEndorsement(endorsement);
    setFormData({
      last_name: endorsement.last_name || '',
      given_name: endorsement.given_name || '',
      ext_name: endorsement.ext_name || '',
      middle_name: endorsement.middle_name || '',
      gender: endorsement.gender || 'Male',
      birth_date: endorsement.birth_date || '',
      course_program: endorsement.course_program || '',
      year_level: endorsement.year_level || '',
      street_barangay: endorsement.street_barangay || '',
      town_municipality_city: endorsement.town_municipality_city || '',
      province: endorsement.province || '',
      zipcode: endorsement.zipcode || '',
      contact_number: endorsement.contact_number || '',
      email_address: endorsement.email_address || '',
      father_given_name: endorsement.father_given_name || '',
      father_last_name: endorsement.father_last_name || '',
      father_middle_name: endorsement.father_middle_name || '',
      mother_maiden_last_name: endorsement.mother_maiden_last_name || '',
      mother_given_name: endorsement.mother_given_name || '',
      mother_middle_name: endorsement.mother_middle_name || '',
      parents_contact_number: endorsement.parents_contact_number || '',
      parents_email_address: endorsement.parents_email_address || ''
    });
    setShowFormModal(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    
    if (!selectedEndorsement) return;

    setSaving(true);
    try {
      const response = await api.put(`/student/endorsements/${selectedEndorsement.id}`, formData);
      
      if (response.data.success) {
        alert('✓ Endorsement form submitted successfully!');
        setShowFormModal(false);
        fetchEndorsements();
      }
    } catch (err) {
      console.error('Error submitting form:', err);
      const errorMessage = err.response?.data?.message || 'Failed to submit form';
      alert('✗ ' + errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const closeModal = () => {
    setShowFormModal(false);
    setSelectedEndorsement(null);
  };

  return (
    <div className="min-h-screen bg-[#F5FFF7] pt-20 pb-8 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl font-extrabold text-emerald-600">
            Endorsement Forms
          </h1>
          <p className="text-gray-600 mt-2">
            View and complete endorsement forms sent to you by staff
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex items-center gap-3">
              <svg className="animate-spin h-5 w-5 text-emerald-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="text-emerald-800 text-lg font-medium">Loading forms...</p>
            </div>
          </div>
        ) : endorsements.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <FileText className="mx-auto text-gray-300 mb-4" size={64} />
            <p className="text-gray-500 text-lg">No endorsement forms available</p>
            <p className="text-gray-400 text-sm mt-2">Forms sent by staff will appear here</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {endorsements.map((endorsement) => {
              const isComplete = endorsement.last_name && endorsement.given_name && endorsement.middle_name;
              
              return (
                <div
                  key={endorsement.id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <FileText className="text-emerald-600" size={24} />
                      <h3 className="font-semibold text-gray-800">Endorsement Form</h3>
                    </div>
                    {isComplete ? (
                      <CheckCircle className="text-green-500" size={20} />
                    ) : (
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full">
                        Pending
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 text-sm text-gray-600 mb-4">
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className="font-medium capitalize">{endorsement.status}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Received:</span>
                      <span className="font-medium">
                        {new Date(endorsement.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    {isComplete && (
                      <div className="flex justify-between">
                        <span>Submitted:</span>
                        <span className="font-medium">
                          {new Date(endorsement.updated_at).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => handleEditForm(endorsement)}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                  >
                    {isComplete ? (
                      <>
                        <Edit size={16} />
                        <span>View/Edit Form</span>
                      </>
                    ) : (
                      <>
                        <Edit size={16} />
                        <span>Fill Out Form</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Form Modal - Landscape Format */}
      {showFormModal && (
        <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-7xl w-full max-h-[90vh] flex flex-col">
            {/* Fixed Header */}
            <div className="bg-linear-to-r from-emerald-600 to-teal-600 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <div className="flex items-center gap-3">
                <FileText className="text-white" size={24} />
                <h3 className="text-xl font-bold text-white">Endorsement Form</h3>
              </div>
              <button
                onClick={closeModal}
                className="text-white hover:bg-white/20 p-1 rounded-lg transition"
              >
                <X size={24} />
              </button>
            </div>

            {/* Scrollable Form Content */}
            <form onSubmit={handleSubmitForm} className="flex-1 overflow-y-auto">
              <div className="p-6 space-y-6">
                {/* Personal Information */}
                <div className="bg-gray-50 rounded-xl p-5">
                  <h4 className="text-base font-bold text-emerald-700 mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 text-sm font-bold">1</span>
                    Personal Information (capitalize names)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Last Name *</label>
                      <input
                        type="text"
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Given Name *</label>
                      <input
                        type="text"
                        name="given_name"
                        value={formData.given_name}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Middle Name *</label>
                      <input
                        type="text"
                        name="middle_name"
                        value={formData.middle_name}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Extension Name</label>
                      <input
                        type="text"
                        name="ext_name"
                        value={formData.ext_name}
                        onChange={handleInputChange}
                        placeholder="Jr., Sr., III"
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Gender *</label>
                      <select
                        name="gender"
                        value={formData.gender}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Birth Date *</label>
                      <input
                        type="date"
                        name="birth_date"
                        value={formData.birth_date}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Course/Program *</label>
                      <input
                        type="text"
                        name="course_program"
                        value={formData.course_program}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Year Level *</label>
                      <input
                        type="text"
                        name="year_level"
                        value={formData.year_level}
                        onChange={handleInputChange}
                        required
                        placeholder="1st Year, 2nd Year"
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>

                {/* Address Information */}
                <div className="bg-gray-50 rounded-xl p-5">
                  <h4 className="text-base font-bold text-emerald-700 mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 text-sm font-bold">2</span>
                    Address Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-gray-600 mb-1">Street/Barangay *</label>
                      <input
                        type="text"
                        name="street_barangay"
                        value={formData.street_barangay}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Town/City *</label>
                      <input
                        type="text"
                        name="town_municipality_city"
                        value={formData.town_municipality_city}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Province *</label>
                      <input
                        type="text"
                        name="province"
                        value={formData.province}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Zip Code *</label>
                      <input
                        type="text"
                        name="zipcode"
                        value={formData.zipcode}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="bg-gray-50 rounded-xl p-5">
                  <h4 className="text-base font-bold text-emerald-700 mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 text-sm font-bold">3</span>
                    Contact Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Contact Number *</label>
                      <input
                        type="text"
                        name="contact_number"
                        value={formData.contact_number}
                        onChange={handleInputChange}
                        required
                        placeholder="+639XXXXXXXXX"
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Email Address *</label>
                      <input
                        type="email"
                        name="email_address"
                        value={formData.email_address}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>

                {/* Parents Information - Side by Side */}
                <div className="grid md:grid-cols-2 gap-4">
                  {/* Father Information */}
                  <div className="bg-gray-50 rounded-xl p-5">
                    <h4 className="text-base font-bold text-emerald-700 mb-4 flex items-center gap-2">
                      <span className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 text-sm font-bold">4</span>
                      Father's Information
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Given Name *</label>
                        <input
                          type="text"
                          name="father_given_name"
                          value={formData.father_given_name}
                          onChange={handleInputChange}
                          required
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Last Name *</label>
                        <input
                          type="text"
                          name="father_last_name"
                          value={formData.father_last_name}
                          onChange={handleInputChange}
                          required
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Middle Name *</label>
                        <input
                          type="text"
                          name="father_middle_name"
                          value={formData.father_middle_name}
                          onChange={handleInputChange}
                          required
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Mother Information */}
                  <div className="bg-gray-50 rounded-xl p-5">
                    <h4 className="text-base font-bold text-emerald-700 mb-4 flex items-center gap-2">
                      <span className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 text-sm font-bold">5</span>
                      Mother's Information
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Given Name *</label>
                        <input
                          type="text"
                          name="mother_given_name"
                          value={formData.mother_given_name}
                          onChange={handleInputChange}
                          required
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Maiden Last Name *</label>
                        <input
                          type="text"
                          name="mother_maiden_last_name"
                          value={formData.mother_maiden_last_name}
                          onChange={handleInputChange}
                          required
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">Middle Name *</label>
                        <input
                          type="text"
                          name="mother_middle_name"
                          value={formData.mother_middle_name}
                          onChange={handleInputChange}
                          required
                          className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Parents Contact Information */}
                <div className="bg-gray-50 rounded-xl p-5">
                  <h4 className="text-base font-bold text-emerald-700 mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 text-sm font-bold">6</span>
                    Parents Contact Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Contact Number *</label>
                      <input
                        type="text"
                        name="parents_contact_number"
                        value={formData.parents_contact_number}
                        onChange={handleInputChange}
                        required
                        placeholder="+639XXXXXXXXX"
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">Email Address *</label>
                      <input
                        type="email"
                        name="parents_email_address"
                        value={formData.parents_email_address}
                        onChange={handleInputChange}
                        required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Fixed Footer with Buttons */}
              <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 flex gap-3 rounded-b-2xl">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 px-4 py-2.5 bg-linear-to-r from-emerald-600 to-teal-600 text-white rounded-lg hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 font-medium"
                >
                  {saving ? (
                    <>
                      <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      <span>Submit Form</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
