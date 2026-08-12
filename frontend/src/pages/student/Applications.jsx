import React, { useState, useEffect } from "react";
import { Download, UploadCloud, FileText, CheckCircle, Clock } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../api/axios";

const Applications = () => {
  const { user } = useAuth();
  const [uploadedFile, setUploadedFile] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [applications, setApplications] = useState([]);
  const [loadingApplications, setLoadingApplications] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await api.get('/student/applications');
        if (response.data.success) {
          setApplications(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching applications:', error);
      } finally {
        setLoadingApplications(false);
      }
    };

    if (user) {
      fetchApplications();
    }
  }, [user]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadedFile(file);
    setMessage("");
    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("user_id", user?.user_id || user?.id);
    formData.append("name", user?.name);
    formData.append("section", user?.section || "Not Specified");
    formData.append("program", user?.program || "Not Specified");
    formData.append("scholarship", "TDP");

    try {
      const res = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessage("✅ " + res.data.message);
      
      // Refresh applications list after successful upload
      const response = await api.get('/student/applications');
      if (response.data.success) {
        setApplications(response.data.data);
      }
    } catch (err) {
      console.error("Upload failed:", err.response?.data || err.message);

      if (err.response?.data?.errors) {
        const errorMsg = Object.values(err.response.data.errors)
          .flat()
          .join(", ");
        setMessage("❌ " + errorMsg);
      } else {
        setMessage("❌ Upload failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[honeydew] pt-24 pb-10 px-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Upload Form Section */}
        <div className="w-full bg-white rounded-2xl shadow-lg border border-emerald-100 p-8">
          {/* Title */}
          <div className="flex items-center gap-2 mb-4">
            <FileText className="text-emerald-700" size={26} />
            <h2 className="text-2xl font-semibold text-emerald-700">
              Scholarship Application Form
            </h2>
          </div>

          <p className="text-gray-600 mb-6 leading-relaxed">
            Please download the official{" "}
            <span className="font-semibold text-emerald-700">
              Annex 2 - TDP Application Form
            </span>{" "}
            below. Fill it out completely and upload your finished form when ready.
          </p>

          {/* Download Form Section */}
          <div className="flex items-center justify-between flex-wrap gap-4 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
            <div>
              <p className="text-emerald-800 font-medium">
                📄 Annex 2 - TDP Application Form (.docx)
              </p>
              <p className="text-sm text-gray-600">
                Click below to download the official Word file.
              </p>
            </div>

            <a
              href="/forms/Annex2-TDP-Application-form.docx"
              download="Annex2-TDP-Application-form.docx"
              className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-lg hover:bg-emerald-700 transition-all duration-300 shadow-sm"
            >
              <Download size={18} /> Download Form
            </a>
          </div>

          {/* Upload Section */}
          <div className="mt-8 border-t border-gray-200 pt-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-3 flex items-center gap-2">
              <UploadCloud className="text-emerald-700" /> Upload Filled Form
            </h3>

            <input
              type="file"
              accept=".doc,.docx,.pdf"
              onChange={handleFileUpload}
              className="block w-full border border-gray-300 rounded-lg p-2 text-sm text-gray-700 focus:ring-emerald-400 focus:border-emerald-400"
            />

            {loading && (
              <div className="mt-3 flex items-center gap-2">
                <svg className="animate-spin h-4 w-4 text-emerald-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p className="text-sm text-emerald-600 font-medium">Uploading your application...</p>
              </div>
            )}

            {message && (
              <p
                className={`mt-3 text-sm font-medium ${
                  message.includes("✅") ? "text-emerald-700" : "text-red-600"
                }`}
              >
                {message}
              </p>
            )}

            {uploadedFile && (
              <p className="mt-2 text-sm text-gray-600">
                Selected file: <span className="font-medium">{uploadedFile.name}</span>
              </p>
            )}
          </div>
        </div>

        {/* Applications History Section */}
        <div className="w-full bg-white rounded-2xl shadow-lg border border-emerald-100 p-8">
          <h2 className="text-2xl font-semibold text-emerald-700 mb-6">
            My Applications
          </h2>

          {loadingApplications ? (
            <div className="flex items-center justify-center py-8">
              <svg className="animate-spin h-5 w-5 text-emerald-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <p className="ml-2 text-emerald-600">Loading applications...</p>
            </div>
          ) : applications.length > 0 ? (
            <div className="space-y-4">
              {applications.map((app) => (
                <div key={app.id} className={`border rounded-lg p-4 hover:shadow-md transition-shadow ${
                  app.status === 'rejected' ? 'border-red-300 bg-red-50' : 'border-gray-200'
                }`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800">{app.scholarship || 'TDP Scholarship'}</h3>
                      <p className="text-sm text-gray-600 mt-1">
                        Submitted: {new Date(app.created_at).toLocaleDateString('en-US', { 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </p>
                      {app.file_name && (
                        <p className="text-sm text-gray-500 mt-1">
                          File: {app.file_name}
                        </p>
                      )}
                      
                      {/* Staff Comment for Returned Applications */}
                      {app.status === 'rejected' && app.staff_comment && (
                        <div className="mt-3 p-3 bg-white border border-red-200 rounded-lg">
                          <p className="text-xs font-semibold text-red-700 mb-1">
                            📋 Staff Comments:
                          </p>
                          <p className="text-sm text-gray-700">
                            {app.staff_comment}
                          </p>
                          {app.returned_at && (
                            <p className="text-xs text-gray-500 mt-2">
                              Returned on: {new Date(app.returned_at).toLocaleDateString('en-US', { 
                                year: 'numeric', 
                                month: 'long', 
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {app.status === 'approved' ? (
                        <span className="flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
                          <CheckCircle size={16} /> Approved
                        </span>
                      ) : app.status === 'rejected' ? (
                        <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                          Returned
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">
                          <Clock size={16} /> Pending
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No applications yet. Upload your first application above!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Applications;
